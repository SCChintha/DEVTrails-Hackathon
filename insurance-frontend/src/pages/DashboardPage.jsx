import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { policyAPI, weatherAPI } from '../api/api'

const WEATHER_PRESETS = [
    { label: '🌧️ Heavy Rain', rainfall: 75, aqi: 80, temp: 22, condition: 'Heavy Rain' },
    { label: '⛈️ Extreme Storm', rainfall: 120, aqi: 150, temp: 18, condition: 'Extreme Storm' },
    { label: '😷 Hazardous AQI', rainfall: 10, aqi: 320, temp: 35, condition: 'Dust Storm' },
    { label: '☀️ Clear Day', rainfall: 0, aqi: 40, temp: 28, condition: 'Clear' },
]

function StatCard({ icon, label, value, sub, color }) {
    return (
        <div className="card" style={{ textAlign: 'center', padding: 24 }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>{icon}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: color || 'var(--text-primary)', marginBottom: 4 }}>{value}</div>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{label}</div>
            {sub && <div className="text-xs text-muted">{sub}</div>}
        </div>
    )
}

function RiskMeter({ score }) {
    const pct = Math.round(score * 100)
    const color = pct < 30 ? 'var(--accent-green)' : pct < 60 ? 'var(--accent-yellow)' : pct < 80 ? 'var(--accent-red)' : 'var(--accent-purple)'
    const label = pct < 30 ? 'LOW' : pct < 60 ? 'MODERATE' : pct < 80 ? 'HIGH' : 'EXTREME'
    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Risk Score</span>
                <span style={{ fontSize: 13, fontWeight: 700, color }}>{pct}% — {label}</span>
            </div>
            <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color} 0%, ${color}88 100%)` }} />
            </div>
        </div>
    )
}

export default function DashboardPage() {
    const { user } = useAuth()
    const [policy, setPolicy] = useState(null)
    const [riskData, setRiskData] = useState(null)
    const [triggerResult, setTriggerResult] = useState(null)
    const [triggering, setTriggering] = useState(false)
    const [selectedPreset, setSelectedPreset] = useState(null)
    const [customRainfall, setCustomRainfall] = useState(60)
    const [customAqi, setCustomAqi] = useState(150)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchData = useCallback(async () => {
        try {
            const [pRes, rRes] = await Promise.allSettled([policyAPI.getMyPolicy(), weatherAPI.getRiskScore()])
            if (pRes.status === 'fulfilled') setPolicy(pRes.value.data)
            if (rRes.status === 'fulfilled') setRiskData(rRes.value.data)
        } catch {/* silent */ } finally { setLoading(false) }
    }, [])

    useEffect(() => { fetchData() }, [fetchData])

    const handleSimulate = async (preset) => {
        const data = preset || { rainfall: customRainfall, aqi: customAqi, temperature: 25, condition: 'Custom Event' }
        setSelectedPreset(preset?.label || 'Custom')
        setTriggering(true)
        setTriggerResult(null)
        setError('')
        try {
            const res = await weatherAPI.simulateTrigger({ ...data, location: user?.location })
            setTriggerResult(res.data)
            fetchData()
        } catch (err) {
            setError(err.response?.data?.error || 'Simulation failed.')
        } finally { setTriggering(false) }
    }

    const hasActivePolicy = policy && !policy.message

    return (
        <div className="page" style={{ paddingTop: 32 }}>
            {/* Hero greeting */}
            <div style={{ marginBottom: 32 }}>
                <h1 className="text-h2" style={{ marginBottom: 6 }}>
                    Hey, <span className="grad-text">{user?.name?.split(' ')[0]}</span> 👋
                </h1>
                <p className="text-body">Your delivery protection dashboard — {user?.location || 'Unknown city'}</p>
            </div>

            {/* Stat cards */}
            <div className="grid-3 mb-6">
                <StatCard
                    icon={hasActivePolicy ? '🛡️' : '⚠️'}
                    label="Policy Status"
                    value={hasActivePolicy ? policy.planType : 'No Plan'}
                    sub={hasActivePolicy ? `₹${policy.maxPayoutAmount} max payout` : 'Subscribe to get covered'}
                    color={hasActivePolicy ? 'var(--accent-green)' : 'var(--accent-yellow)'}
                />
                <StatCard
                    icon="📍"
                    label="Coverage Zone"
                    value={user?.location || '—'}
                    sub="Location-based triggers"
                    color="var(--accent-blue)"
                />
                <StatCard
                    icon="🧠"
                    label="AI Risk Level"
                    value={riskData ? `${Math.round(riskData.score * 100)}%` : '—'}
                    sub={riskData?.riskLevel || 'Loading…'}
                    color={riskData?.riskLevel === 'LOW' ? 'var(--accent-green)' : riskData?.riskLevel === 'HIGH' || riskData?.riskLevel === 'EXTREME' ? 'var(--accent-red)' : 'var(--accent-yellow)'}
                />
            </div>

            {/* Risk meter */}
            {riskData && (
                <div className="card mb-6">
                    <h3 className="text-h3" style={{ marginBottom: 16 }}>🧠 AI Risk Profile</h3>
                    <RiskMeter score={riskData.score} />
                    {riskData.breakdown && (
                        <div className="grid-3 mt-4">
                            {[
                                ['📍 Location Risk', riskData.breakdown.locationRisk, 1],
                                ['🌧️ Weather Risk', riskData.breakdown.weatherRisk, 1],
                                ['📋 Claims (30d)', riskData.breakdown.claimHistory, false]
                            ].map(([label, val, isScore]) => (
                                <div key={label} style={{ textAlign: 'center', padding: '12px 0', borderRight: '1px solid var(--border)' }}>
                                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</div>
                                    <div style={{ fontWeight: 700, fontSize: 16 }}>
                                        {isScore ? `${Math.round(val * 100)}%` : val}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Weather Simulator */}
            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <div>
                        <h3 className="text-h3">⛈️ Weather Trigger Simulator</h3>
                        <p className="text-sm text-secondary mt-1">Simulate a weather event to test parametric trigger and payout</p>
                    </div>
                    {!hasActivePolicy && (
                        <Link to="/subscribe" className="btn btn-primary btn-sm">Get a Plan First →</Link>
                    )}
                </div>

                {/* Quick presets */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 20 }}>
                    {WEATHER_PRESETS.map(p => (
                        <button
                            key={p.label}
                            className={`btn ${selectedPreset === p.label ? 'btn-primary' : 'btn-ghost'}`}
                            onClick={() => handleSimulate(p)}
                            disabled={triggering || !hasActivePolicy}
                            style={{ flexDirection: 'column', gap: 4, padding: '12px 8px', fontSize: 12 }}
                        >
                            <span style={{ fontSize: 16 }}>{p.label.split(' ')[0]}</span>
                            <span>{p.label.split(' ').slice(1).join(' ')}</span>
                        </button>
                    ))}
                </div>

                {/* Custom sliders */}
                <div className="grid-2" style={{ gap: 20, marginBottom: 20 }}>
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <label className="form-label">Rainfall (mm)</label>
                            <span style={{ fontSize: 13, fontWeight: 600, color: customRainfall >= 100 ? 'var(--accent-red)' : customRainfall >= 50 ? 'var(--accent-yellow)' : 'var(--accent-green)' }}>
                                {customRainfall} mm
                            </span>
                        </div>
                        <input type="range" min={0} max={150} value={customRainfall}
                            onChange={e => setCustomRainfall(+e.target.value)}
                            style={{ width: '100%', accentColor: 'var(--accent-blue)', cursor: 'pointer' }}
                        />
                    </div>
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <label className="form-label">AQI Level</label>
                            <span style={{ fontSize: 13, fontWeight: 600, color: customAqi >= 300 ? 'var(--accent-purple)' : customAqi >= 200 ? 'var(--accent-red)' : customAqi >= 100 ? 'var(--accent-yellow)' : 'var(--accent-green)' }}>
                                {customAqi}
                            </span>
                        </div>
                        <input type="range" min={0} max={500} value={customAqi}
                            onChange={e => setCustomAqi(+e.target.value)}
                            style={{ width: '100%', accentColor: 'var(--accent-blue)', cursor: 'pointer' }}
                        />
                    </div>
                </div>

                <button
                    className="btn btn-primary btn-lg btn-full pulse-glow"
                    onClick={() => handleSimulate(null)}
                    disabled={triggering || !hasActivePolicy}
                    id="simulate-trigger-btn"
                >
                    {triggering ? <><span className="spinner" /> Processing trigger…</> : '⚡ Simulate Weather Trigger & Auto-Payout'}
                </button>

                {error && <div className="alert alert-error mt-4">{error}</div>}

                {/* Trigger Result */}
                {triggerResult && (
                    <div style={{ marginTop: 20, animation: 'fadeUp 0.4s ease' }}>
                        <div className={`alert ${triggerResult.triggered ? 'alert-success' : 'alert-info'}`}>
                            {triggerResult.triggered
                                ? `✅ Trigger ACTIVATED — Severity: ${triggerResult.severity} | ${triggerResult.reason}`
                                : `ℹ️ No trigger — ${triggerResult.reason || triggerResult.message}`}
                        </div>

                        {triggerResult.claim && (
                            <div className="card" style={{
                                background: triggerResult.claim.status === 'PAID'
                                    ? 'rgba(0, 229, 160, 0.06)' : 'rgba(255, 92, 122, 0.06)',
                                border: triggerResult.claim.status === 'PAID'
                                    ? '1px solid rgba(0,229,160,0.2)' : '1px solid rgba(255,92,122,0.2)',
                                marginTop: 0
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: 12 }}>
                                    <div>
                                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>CLAIM STATUS</div>
                                        <div style={{ fontSize: 20, fontWeight: 800 }}>{triggerResult.claim.status}</div>
                                        {triggerResult.claim.message && (
                                            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>{triggerResult.claim.message}</div>
                                        )}
                                    </div>
                                    {triggerResult.claim.payoutAmount && (
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>PAYOUT AMOUNT</div>
                                            <div style={{ fontSize: 24, fontWeight: 900 }} className="grad-text-green">
                                                ₹{triggerResult.claim.payoutAmount?.toLocaleString('en-IN')}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                {triggerResult.claim.transactionId && (
                                    <div style={{ marginTop: 12, padding: '8px 12px', background: 'rgba(255,255,255,0.04)', borderRadius: 8, fontSize: 12 }}>
                                        🔑 Transaction ID: <code style={{ color: 'var(--accent-cyan)' }}>{triggerResult.claim.transactionId}</code>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* CTA if no policy */}
            {!hasActivePolicy && !loading && (
                <div className="card mt-6" style={{ textAlign: 'center', background: 'rgba(79,158,255,0.04)', borderColor: 'rgba(79,158,255,0.15)' }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>🛡️</div>
                    <h3 className="text-h3" style={{ marginBottom: 8 }}>You're not covered yet</h3>
                    <p className="text-body mb-4">Subscribe to a plan to enable weather trigger payouts</p>
                    <Link to="/subscribe" className="btn btn-primary btn-lg">Browse Coverage Plans →</Link>
                </div>
            )}
        </div>
    )
}
