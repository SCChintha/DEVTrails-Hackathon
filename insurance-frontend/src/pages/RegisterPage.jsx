import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad']

export default function RegisterPage() {
    const { register } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ name: '', email: '', password: '', location: '' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
        setLoading(true)
        try {
            await register(form.name, form.email, form.password, form.location)
            navigate('/dashboard')
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="page-centered" style={{ background: 'var(--grad-bg)', minHeight: '100vh' }}>
            <div style={{
                position: 'fixed', top: '5%', right: '10%',
                width: 500, height: 500,
                background: 'radial-gradient(circle, rgba(167,139,250,0.06), transparent 70%)',
                borderRadius: '50%', pointerEvents: 'none'
            }} />

            <div style={{ width: '100%', maxWidth: 460 }} className="animate-fadeUp">
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{ fontSize: 56, marginBottom: 12 }} className="float">⚡</div>
                    <h1 className="text-h2" style={{ marginBottom: 4 }}>
                        Join <span className="grad-text">RainShield</span>
                    </h1>
                    <p className="text-body">Register as a delivery partner and get instant weather protection</p>
                </div>

                <div className="card">
                    <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Create Account</h2>

                    {error && <div className="alert alert-error">{error}</div>}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div className="form-group">
                            <label className="form-label">Full Name</label>
                            <input
                                type="text"
                                className="form-input"
                                placeholder="Ravi Kumar"
                                value={form.name}
                                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                required
                                id="reg-name"
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <input
                                type="email"
                                className="form-input"
                                placeholder="ravi@example.com"
                                value={form.email}
                                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                required
                                id="reg-email"
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <input
                                type="password"
                                className="form-input"
                                placeholder="Min. 6 characters"
                                value={form.password}
                                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                                required
                                id="reg-password"
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">City / Location</label>
                            <select
                                className="form-input"
                                value={form.location}
                                onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                                required
                                id="reg-location"
                            >
                                <option value="">Select your city</option>
                                {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-success btn-lg btn-full"
                            disabled={loading}
                            id="reg-submit"
                            style={{ marginTop: 8 }}
                        >
                            {loading ? <><span className="spinner" />Creating account…</> : '🚀 Get Protected Now'}
                        </button>
                    </form>

                    <div className="divider" />

                    {/* Features */}
                    <div style={{ display: 'flex', justifyContent: 'space-around', gap: 8 }}>
                        {['⚡ Instant payouts', '🌧️ Weather triggers', '🧠 AI risk scoring'].map(f => (
                            <div key={f} style={{ fontSize: 12, color: 'var(--text-secondary)', textAlign: 'center' }}>{f}</div>
                        ))}
                    </div>

                    <div className="divider" />
                    <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--text-secondary)' }}>
                        Already registered?{' '}
                        <Link to="/login" style={{ color: 'var(--accent-blue)', fontWeight: 600, textDecoration: 'none' }}>
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}
