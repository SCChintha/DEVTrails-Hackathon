// ================================================================
// RainShield Mock API — fully localStorage-powered
// Works without the Spring Boot backend running.
// ================================================================

const genId = () => Math.floor(Math.random() * 90000 + 10000)
const genTxn = () => 'TXN-' + Math.random().toString(36).substring(2, 10).toUpperCase()
const now = () => new Date().toISOString()

// ---------- Local storage helpers ----------
const store = {
    get: (key, fallback = null) => {
        try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
    },
    set: (key, val) => localStorage.setItem(key, JSON.stringify(val)),
}

const delay = (ms = 600) => new Promise(r => setTimeout(r, ms))

// ---------- Auth ----------
export const authAPI = {
    register: async ({ name, email, password, location }) => {
        await delay()
        const users = store.get('rs_users', {})
        if (users[email]) throw { response: { data: { error: 'Email already registered.' } } }
        const user = { id: genId(), name, email, password, location, role: 'DELIVERY_PARTNER' }
        users[email] = user
        store.set('rs_users', users)
        const token = btoa(JSON.stringify({ email, exp: Date.now() + 86400000 }))
        store.set('rs_token', token)
        store.set('rs_current_user', user)
        return { data: { message: 'Registered successfully', token, user } }
    },

    login: async ({ email, password }) => {
        await delay()
        const users = store.get('rs_users', {})
        const user = users[email]
        if (!user || user.password !== password) throw { response: { data: { error: 'Invalid email or password.' } } }
        const token = btoa(JSON.stringify({ email, exp: Date.now() + 86400000 }))
        store.set('rs_token', token)
        store.set('rs_current_user', user)
        return { data: { message: 'Login successful', token, user } }
    },

    me: async () => {
        await delay(200)
        const token = store.get('rs_token')
        if (!token) throw new Error('No token')
        const user = store.get('rs_current_user')
        if (!user) throw new Error('No user')
        return { data: user }
    }
}

// ---------- Plans ----------
const PLANS = {
    BASIC: { subscriptionAmount: 99, maxPayoutAmount: 500, description: 'Coverage for moderate rain events' },
    STANDARD: { subscriptionAmount: 199, maxPayoutAmount: 1500, description: 'Coverage for heavy rain + poor AQI' },
    PREMIUM: { subscriptionAmount: 399, maxPayoutAmount: 5000, description: 'Full coverage: extreme weather + alerts' },
}

export const policyAPI = {
    getPlans: async () => {
        await delay(300)
        return { data: Object.entries(PLANS).map(([planType, v]) => ({ planType, ...v })) }
    },

    subscribe: async (planType) => {
        await delay(700)
        const user = store.get('rs_current_user')
        if (!user) throw new Error('Not logged in')
        const existing = store.get(`rs_policy_${user.id}`)
        if (existing && existing.status === 'ACTIVE') throw { response: { data: { error: 'User already has an active policy.' } } }
        const plan = PLANS[planType]
        const policy = {
            id: genId(), planType, status: 'ACTIVE',
            subscriptionAmount: plan.subscriptionAmount,
            maxPayoutAmount: plan.maxPayoutAmount,
            startDate: now(),
            endDate: new Date(Date.now() + 30 * 86400000).toISOString(),
        }
        store.set(`rs_policy_${user.id}`, policy)
        return { data: { message: `Subscribed to ${planType}`, policyId: policy.id, ...policy } }
    },

    getMyPolicy: async () => {
        await delay(300)
        const user = store.get('rs_current_user')
        if (!user) return { data: { message: 'No active policy found' } }
        const policy = store.get(`rs_policy_${user.id}`)
        if (!policy || policy.status !== 'ACTIVE') return { data: { message: 'No active policy found' } }
        return { data: policy }
    }
}

// ---------- Weather / Trigger ----------
const RAIN_HIGH = 50, RAIN_EXTREME = 100, AQI_HIGH = 200, AQI_EXTREME = 300

function computeSeverity(rainfall, aqi) {
    if (rainfall >= RAIN_EXTREME || aqi >= AQI_EXTREME) return 'EXTREME'
    if (rainfall >= RAIN_HIGH || aqi >= AQI_HIGH) return 'HIGH'
    if (rainfall >= 25) return 'MODERATE'
    return 'LOW'
}

function payoutMultiplier(severity) {
    return { LOW: 0, MODERATE: 0.3, HIGH: 0.6, EXTREME: 1.0 }[severity]
}

function riskScore(user, rainfall, aqi) {
    const cityRisk = { Mumbai: 0.8, Chennai: 0.75, Kolkata: 0.7, Delhi: 0.6, Hyderabad: 0.5, Pune: 0.55, Bangalore: 0.4, Ahmedabad: 0.45 }
    const loc = cityRisk[user?.location] ?? 0.5
    const wr = Math.min(rainfall / 150, 1) * 0.4 + Math.min(aqi / 400, 1) * 0.3
    return Math.min(Math.round((loc * 0.4 + wr * 0.45) * 100) / 100, 1)
}

export const weatherAPI = {
    simulateTrigger: async ({ rainfall = 0, aqi = 0, temperature = 25, condition = 'Custom', location }) => {
        await delay(800)
        const user = store.get('rs_current_user')
        const policy = store.get(`rs_policy_${user?.id}`)
        const severity = computeSeverity(rainfall, aqi)
        const triggered = severity !== 'LOW'
        const score = riskScore(user, rainfall, aqi)
        const riskLevel = score < 0.3 ? 'LOW' : score < 0.6 ? 'MODERATE' : score < 0.8 ? 'HIGH' : 'EXTREME'

        const reason = rainfall >= RAIN_EXTREME ? `Extreme rainfall: ${rainfall}mm`
            : aqi >= AQI_EXTREME ? `Hazardous AQI: ${aqi}`
                : rainfall >= RAIN_HIGH ? `Heavy rainfall: ${rainfall}mm`
                    : aqi >= AQI_HIGH ? `Very unhealthy AQI: ${aqi}`
                        : 'Conditions below trigger threshold'

        let claim = null
        if (triggered && policy && policy.status === 'ACTIVE') {
            const payout = Math.min(
                Math.round(policy.maxPayoutAmount * payoutMultiplier(severity) * (1 + score * 0.2) * 100) / 100,
                policy.maxPayoutAmount
            )
            const txnId = genTxn()
            const paySuccess = Math.random() > 0.05
            claim = {
                id: genId(),
                status: paySuccess ? 'PAID' : 'APPROVED',
                payoutAmount: payout,
                transactionId: txnId,
                riskScore: score,
                weatherCondition: condition,
                claimedAt: now(),
                processedAt: now(),
                fraudFlag: false,
                message: paySuccess
                    ? `â‚¹${payout.toLocaleString('en-IN')} credited to your registered UPI account`
                    : 'Payment gateway timeout. Will retry in 24 hours.'
            }
            const claims = store.get(`rs_claims_${user.id}`, [])
            claims.unshift(claim)
            store.set(`rs_claims_${user.id}`, claims)
        }

        return {
            data: {
                triggered, severity, reason,
                riskScore: score, riskLevel,
                claimAutoProcessed: !!claim,
                message: triggered ? reason : 'Weather conditions below trigger threshold. No claim processed.',
                claim
            }
        }
    },

    getStatus: async () => {
        await delay(300)
        return { data: { recentEvents: [] } }
    },

    getRiskScore: async () => {
        await delay(400)
        const user = store.get('rs_current_user')
        const score = riskScore(user, 0, 0)
        const riskLevel = score < 0.3 ? 'LOW' : score < 0.6 ? 'MODERATE' : score < 0.8 ? 'HIGH' : 'EXTREME'
        return { data: { score, riskLevel, breakdown: { locationRisk: score, weatherRisk: 0, claimHistory: 0 } } }
    }
}

// ---------- Claims ----------
export const claimAPI = {
    getMyClaims: async () => {
        await delay(400)
        const user = store.get('rs_current_user')
        if (!user) return { data: [] }
        return { data: store.get(`rs_claims_${user.id}`, []) }
    }
}

export default { authAPI, policyAPI, weatherAPI, claimAPI }
