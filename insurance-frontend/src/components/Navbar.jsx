import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const NAV_LINKS = [
    { to: '/dashboard', label: 'Dashboard', icon: '⚡' },
    { to: '/subscribe', label: 'Plans', icon: '🛡️' },
    { to: '/claims', label: 'Claims', icon: '📋' },
]

export default function Navbar() {
    const { user, logout } = useAuth()
    const location = useLocation()
    const navigate = useNavigate()

    const handleLogout = () => { logout(); navigate('/login') }

    return (
        <nav style={{
            position: 'sticky', top: 0, zIndex: 100,
            background: 'rgba(10, 14, 26, 0.85)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            padding: '0 24px',
        }}>
            <div style={{
                maxWidth: 1200, margin: '0 auto',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                height: 64,
            }}>
                {/* Logo */}
                <Link to="/dashboard" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 28 }}>🌧️</span>
                    <span style={{ fontWeight: 800, fontSize: 18, letterSpacing: '-0.5px' }}>
                        <span className="grad-text">Rain</span>
                        <span style={{ color: '#f0f4ff' }}>Shield</span>
                    </span>
                </Link>

                {/* Nav links */}
                <div style={{ display: 'flex', gap: 4 }}>
                    {NAV_LINKS.map(link => {
                        const active = location.pathname === link.to
                        return (
                            <Link key={link.to} to={link.to} style={{
                                textDecoration: 'none',
                                display: 'flex', alignItems: 'center', gap: 6,
                                padding: '8px 16px',
                                borderRadius: 10,
                                fontSize: 14, fontWeight: 500,
                                color: active ? '#f0f4ff' : '#8899bb',
                                background: active ? 'rgba(79,158,255,0.12)' : 'transparent',
                                border: active ? '1px solid rgba(79,158,255,0.2)' : '1px solid transparent',
                                transition: 'all 0.2s ease',
                            }}>
                                <span>{link.icon}</span>
                                <span>{link.label}</span>
                            </Link>
                        )
                    })}
                </div>

                {/* User + logout */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        padding: '6px 14px',
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.06)',
                        borderRadius: 10,
                    }}>
                        <div style={{
                            width: 28, height: 28, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #4f9eff, #00d4ff)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 12, fontWeight: 700, color: '#fff',
                        }}>
                            {user?.name?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 500, color: '#f0f4ff' }}>{user?.name}</span>
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                        Sign out
                    </button>
                </div>
            </div>
        </nav>
    )
}
