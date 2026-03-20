import React, { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../api/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [token, setToken] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const savedToken = localStorage.getItem('rs_token')
        if (savedToken) {
            setToken(savedToken)
            authAPI.me()
                .then(res => setUser(res.data))
                .catch(() => {
                    localStorage.removeItem('rs_token')
                    localStorage.removeItem('rs_current_user')
                })
                .finally(() => setLoading(false))
        } else {
            setLoading(false)
        }
    }, [])

    const login = async (email, password) => {
        const res = await authAPI.login({ email, password })
        const { token: t, user: u } = res.data
        setToken(t)
        setUser(u)
        return u
    }

    const register = async (name, email, password, location) => {
        const res = await authAPI.register({ name, email, password, location })
        const { token: t, user: u } = res.data
        setToken(t)
        setUser(u)
        return u
    }

    const logout = () => {
        localStorage.removeItem('rs_token')
        localStorage.removeItem('rs_current_user')
        setToken(null)
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)
