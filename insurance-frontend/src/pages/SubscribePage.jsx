import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { policyAPI } from '../api/api'

const PLANS = [
    {
        key: 'BASIC',
        icon: '🌂',
        name: 'Basic Shield',
        price: 99,
        payout: 500,
        color: 'var(--accent-blue)',
        gradient: 'linear-gradient(135deg, rgba(79,158,255,0.1), rgba(0,212,255,0.05))',
        border: 'rgba(79,158,255,0.2)',
        features: ['Moderate rain triggers (50mm+)', 'Up to ₹500 payout', 'Monthly subscription', '24h claim processing'],
        tag: null
    },
    {
        key: 'STANDARD',
        icon: '⛈️',
        name: 'Standard Guard',
        price: 199,
        payout: 1500,
        color: 'var(--accent-cyan)',
        gradient: 'linear-gradient(135deg, rgba(0,212,255,0.1), rgba(79,158,255,0.05))',
        border: 'rgba(0,212,255,0.25)',
        features: ['Heavy rain + poor AQI triggers', 'Up to ₹1,500 payout', 'Severity-based payouts', '1h instant processing'],
        tag: 'MOST POPULAR'
    },
    {
        key: 'PREMIUM',
        icon: '🌩️',
        name: 'Premium Elite',
        price: 399,
        payout: 5000,
        color: 'var(--accent-purple)',
        gradient: 'linear-gradient(135deg, rgba(167,139,250,0.1), rgba(79,158,255,0.05))',
        border: 'rgba(167,139,250,0.3)',
        features: ['All weather triggers covered', 'Up to ₹5,000 payout', 'AI risk multiplier bonus', 'Instant 15min processing', 'Fraud protection included'],
        tag: 'BEST VALUE'
    }
]

export default function SubscribePage() {
    const navigate = useNavigate()
    const [activePolicy, setActivePolicy] = useState(null)
    const [subscribing, setSubscribing] = useState(null)
    const [success, setSuccess] = useState(null)
    const [error, setError] = useState('')

    useEffect(() => {
        policyAPI.getMyPolicy().then(r => {
            if (!r.data.message) setActivePolicy(r.data)
        }).catch(() => { })
    }, [])

    const handleSubscribe = async (planKey) => {
        setSubscribing(planKey)
        setError('')
        try {
            const res = await policyAPI.subscribe(planKey)
            setSuccess(res.data)
            setActivePolicy(res.data)
            setTimeout(() => navigate('/dashboard'), 3000)
        } catch (err) {
            setError(err.response?.data?.error || 'Subscription failed.')
        } finally { setSubscribing(null) }
    }

    return (
        <div className="page" style={{ paddingTop: 32 }}>
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: 48 }}>
                <h1 className="text-h2" style={{ marginBottom: 8 }}>
                    Choose Your <span className="grad-text">Protection Plan</span>
                </h1>
                <p className="text-body">Pick the coverage that fits your delivery zone and income needs</p>
            </div>

            {error && <div className="alert alert-error mb-6">{error}</div>}

            {success && (
                <div className="alert alert-success mb-6">
                    ✅ Subscribed to <strong>{success.planType}</strong> plan! Max payout: ₹{success.maxPayout?.toLocaleString('en-IN')}.
                    Redirecting to dashboard…
                </div>
            )}

            {activePolicy && !success && (
                <div className="alert alert-info mb-6">
                    ℹ️ You have an active <strong>{activePolicy.planType}</strong> plan.
                    To change, you'll need to cancel your current plan first.
                </div>
            )}

            {/* Plan cards */}
            <div className="grid-3" style={{ gap: 24, marginBottom: 48 }}>
                {PLANS.map(plan => {
                    const isActive = activePolicy?.planType === plan.key
                    return (
                        <div
                            key={plan.key}
                            className="card"
                            style={{
                                background: plan.gradient,
                                borderColor: isActive ? plan.color : plan.border,
                                position: 'relative',
                                padding: 32,
                                display: 'flex',
                                flexDirection: 'column',
                                transform: plan.tag === 'MOST POPULAR' ? 'scale(1.03)' : 'scale(1)',
                            }}
                        >
                            {/* Tag */}
                            {plan.tag && (
                                <div style={{
                                    position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)',
                                    background: plan.color === 'var(--accent-cyan)' ? 'var(--grad-blue)' : 'linear-gradient(135deg, var(--accent-purple), var(--accent-blue))',
                                    color: '#fff', fontSize: 11, fontWeight: 800,
                                    padding: '4px 14px', borderRadius: 20, letterSpacing: 1,
                                    whiteSpace: 'nowrap'
                                }}>
                                    {plan.tag}
                                </div>
                            )}

                            {isActive && (
                                <div style={{
                                    position: 'absolute', top: 16, right: 16,
                                    background: 'rgba(0,229,160,0.15)', border: '1px solid rgba(0,229,160,0.3)',
                                    color: 'var(--accent-green)', fontSize: 11, fontWeight: 700,
                                    padding: '3px 10px', borderRadius: 20
                                }}>✓ ACTIVE</div>
                            )}

                            <div style={{ fontSize: 48, marginBottom: 16 }}>{plan.icon}</div>
                            <div style={{ fontSize: 13, fontWeight: 600, color: plan.color, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>
                                {plan.name}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 4 }}>
                                <span style={{ fontSize: 36, fontWeight: 900 }}>₹{plan.price}</span>
                                <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>/month</span>
                            </div>
                            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 24 }}>
                                Up to <strong style={{ color: plan.color }}>₹{plan.payout.toLocaleString('en-IN')}</strong> payout per event
                            </div>

                            <div style={{ flex: 1, marginBottom: 24 }}>
                                {plan.features.map((f, i) => (
                                    <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 10, fontSize: 14 }}>
                                        <span style={{ color: plan.color, flexShrink: 0 }}>✓</span>
                                        <span style={{ color: 'var(--text-secondary)' }}>{f}</span>
                                    </div>
                                ))}
                            </div>

                            <button
                                className={`btn btn-full ${isActive ? 'btn-ghost' : 'btn-primary'}`}
                                style={!isActive ? { background: plan.gradient.replace('0.1', '0.9').replace('0.05', '0.6'), boxShadow: `0 4px 20px ${plan.color}44` } : {}}
                                disabled={isActive || !!activePolicy || subscribing === plan.key}
                                onClick={() => handleSubscribe(plan.key)}
                                id={`subscribe-${plan.key.toLowerCase()}`}
                            >
                                {subscribing === plan.key
                                    ? <><span className="spinner" /> Processing…</>
                                    : isActive ? '✓ Current Plan'
                                        : activePolicy ? 'Cannot subscribe (active plan exists)'
                                            : `Subscribe to ${plan.name} →`}
                            </button>
                        </div>
                    )
                })}
            </div>

            {/* How it works */}
            <div className="card" style={{ textAlign: 'center' }}>
                <h3 className="text-h3" style={{ marginBottom: 24 }}>How Payouts Work</h3>
                <div className="grid-3" style={{ gap: 0 }}>
                    {[
                        { step: '01', icon: '🛡️', title: 'Subscribe', desc: 'Choose a plan and pay monthly subscription' },
                        { step: '02', icon: '🌧️', title: 'Weather Events', desc: 'AI monitors rainfall and AQI in your area' },
                        { step: '03', icon: '💸', title: 'Auto Payout', desc: 'Claim triggered automatically, UPI payment sent' },
                    ].map(s => (
                        <div key={s.step} style={{ padding: '16px 24px', borderRight: '1px solid var(--border)' }}>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, marginBottom: 8 }}>STEP {s.step}</div>
                            <div style={{ fontSize: 32, marginBottom: 8 }}>{s.icon}</div>
                            <div style={{ fontWeight: 700, marginBottom: 4 }}>{s.title}</div>
                            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.desc}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
