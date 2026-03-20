import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ email: '', password: '' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)
        try {
            await login(form.email, form.password)
            navigate('/dashboard')
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="page-centered" style={{ background: 'var(--grad-bg)', minHeight: '100vh' }}>
            {/* Background blobs */}
            <div style={{
                position: 'fixed', top: '10%', left: '15%',
                width: 400, height: 400,
                background: 'radial-gradient(circle, rgba(79,158,255,0.08), transparent 70%)',
                borderRadius: '50%', pointerEvents: 'none'
            }} />
            <div style={{
                position: 'fixed', bottom: '10%', right: '10%',
                width: 350, height: 350,
                background: 'radial-gradient(circle, rgba(0,229,160,0.06), transparent 70%)',
                borderRadius: '50%', pointerEvents: 'none'
            }} />

            <div style={{ width: '100%', maxWidth: 440 }} className="animate-fadeUp">
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{ fontSize: 56, marginBottom: 12 }} className="float">🌧️</div>
                    <h1 className="text-h2" style={{ marginBottom: 4 }}>
                        Welcome to <span className="grad-text">RainShield</span>
                    </h1>
                    <p className="text-body">AI-powered insurance for delivery partners</p>
                </div>

                <div className="card">
                    <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 24 }}>Sign In</h2>

                    {error && <div className="alert alert-error">{error}</div>}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <input
                                type="email"
                                className="form-input"
                                placeholder="ravi@example.com"
                                value={form.email}
                                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                required
                                id="login-email"
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <input
                                type="password"
                                className="form-input"
                                placeholder="••••••••"
                                value={form.password}
                                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                                required
                                id="login-password"
                            />
                        </div>
                        <button
                            type="submit"
                            className="btn btn-primary btn-lg btn-full"
                            disabled={loading}
                            id="login-submit"
                            style={{ marginTop: 8 }}
                        >
                            {loading ? <><span className="spinner" />Signing in…</> : '→ Sign In'}
                        </button>
                    </form>

                    <div className="divider" />
                    <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--text-secondary)' }}>
                        Don't have an account?{' '}
                        <Link to="/register" style={{ color: 'var(--accent-blue)', fontWeight: 600, textDecoration: 'none' }}>
                            Register free
                        </Link>
                    </p>
                </div>

                <p style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: 'var(--text-muted)' }}>
                    🔒 Secured with JWT authentication
                </p>
            </div>
        </div>
    )
}
