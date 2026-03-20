import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { claimAPI } from '../api/api'

const STATUS_CONFIG = {
    PAID: { label: '✅ Paid', class: 'badge-paid', icon: '💸', color: 'var(--accent-green)' },
    APPROVED: { label: '⏳ Approved', class: 'badge-moderate', icon: '✓', color: 'var(--accent-yellow)' },
    PENDING: { label: '⏳ Pending', class: 'badge-pending', icon: '⏱', color: 'var(--accent-yellow)' },
    FRAUD_SUSPECTED: { label: '🚩 Fraud Review', class: 'badge-fraud', icon: '⚠️', color: 'var(--accent-red)' },
    REJECTED: { label: '❌ Rejected', class: 'badge-fraud', icon: '✗', color: 'var(--accent-red)' },
}

function ClaimCard({ claim, index }) {
    const config = STATUS_CONFIG[claim.status] || STATUS_CONFIG.PENDING
    const date = new Date(claim.claimedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    const time = new Date(claim.claimedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })

    return (
        <div
            className="card"
            style={{
                animation: `fadeUp 0.4s ease ${index * 0.08}s forwards`,
                opacity: 0,
                borderLeft: `3px solid ${config.color}`,
                padding: 24,
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: 12 }}>
                {/* Left */}
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                        <span className={`badge ${config.class}`}>{config.label}</span>
                        {claim.fraudFlag && <span className="badge badge-fraud">⚠️ Fraud Flag</span>}
                    </div>
                    <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                        <div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 2 }}>Claim ID</div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>#{String(claim.id).padStart(4, '0')}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 2 }}>Weather</div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>{claim.weatherCondition || '—'}</div>
                        </div>
                        <div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 2 }}>Risk Score</div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>
                                {claim.riskScore != null ? `${Math.round(claim.riskScore * 100)}%` : '—'}
                            </div>
                        </div>
                        <div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 2 }}>Date</div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>{date} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>at {time}</span></div>
                        </div>
                    </div>
                    {claim.transactionId && (
                        <div style={{ marginTop: 10, padding: '6px 10px', background: 'rgba(255,255,255,0.03)', borderRadius: 6, fontSize: 12 }}>
                            🔑 Txn: <code style={{ color: 'var(--accent-cyan)' }}>{claim.transactionId}</code>
                        </div>
                    )}
                </div>

                {/* Right: payout amount */}
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    {claim.payoutAmount != null && claim.payoutAmount > 0 ? (
                        <>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 2 }}>Payout</div>
                            <div style={{ fontSize: 24, fontWeight: 900, color: config.color }}>
                                ₹{claim.payoutAmount?.toLocaleString('en-IN')}
                            </div>
                        </>
                    ) : (
                        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>No payout</div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default function ClaimStatusPage() {
    const [claims, setClaims] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        claimAPI.getMyClaims()
            .then(res => setClaims(res.data))
            .catch(() => setError('Could not load claims.'))
            .finally(() => setLoading(false))
    }, [])

    const totalPaid = claims.filter(c => c.status === 'PAID').reduce((s, c) => s + (c.payoutAmount || 0), 0)
    const paidCount = claims.filter(c => c.status === 'PAID').length
    const pendingCount = claims.filter(c => ['PENDING', 'APPROVED'].includes(c.status)).length

    return (
        <div className="page" style={{ paddingTop: 32 }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                <div>
                    <h1 className="text-h2" style={{ marginBottom: 4 }}>
                        Claim <span className="grad-text">History</span>
                    </h1>
                    <p className="text-body">All your weather-triggered insurance claims</p>
                </div>
                <Link to="/dashboard" className="btn btn-ghost">⚡ Go to Dashboard</Link>
            </div>

            {/* Summary stats */}
            {claims.length > 0 && (
                <div className="grid-3 mb-6">
                    <div className="card" style={{ textAlign: 'center', padding: 20 }}>
                        <div style={{ fontSize: 28, fontWeight: 900 }} className="grad-text-green">
                            ₹{totalPaid.toLocaleString('en-IN')}
                        </div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Total Paid Out</div>
                    </div>
                    <div className="card" style={{ textAlign: 'center', padding: 20 }}>
                        <div style={{ fontSize: 28, fontWeight: 900 }}>{paidCount}</div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Successful Claims</div>
                    </div>
                    <div className="card" style={{ textAlign: 'center', padding: 20 }}>
                        <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--accent-yellow)' }}>{pendingCount}</div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Pending / In Review</div>
                    </div>
                </div>
            )}

            {/* Error */}
            {error && <div className="alert alert-error">{error}</div>}

            {/* Loading */}
            {loading && (
                <div style={{ textAlign: 'center', padding: 80 }}>
                    <div className="spinner" style={{ width: 40, height: 40, margin: '0 auto 16px' }} />
                    <p className="text-body">Loading claims…</p>
                </div>
            )}

            {/* Empty state */}
            {!loading && !error && claims.length === 0 && (
                <div className="card" style={{ textAlign: 'center', padding: 64 }}>
                    <div style={{ fontSize: 64, marginBottom: 16 }}>📋</div>
                    <h3 className="text-h3" style={{ marginBottom: 8 }}>No claims yet</h3>
                    <p className="text-body mb-4">When a weather event triggers your policy, it will appear here automatically.</p>
                    <Link to="/dashboard" className="btn btn-primary">Simulate a Trigger →</Link>
                </div>
            )}

            {/* Claims list */}
            {!loading && claims.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {claims.map((claim, i) => <ClaimCard key={claim.id} claim={claim} index={i} />)}
                </div>
            )}

            {/* Fraud info */}
            {claims.some(c => c.fraudFlag) && (
                <div className="alert alert-warn" style={{ marginTop: 24 }}>
                    ⚠️ One or more claims have been flagged for review. Our team will contact you within 24 hours.
                </div>
            )}
        </div>
    )
}
