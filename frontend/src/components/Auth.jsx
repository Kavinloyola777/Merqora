
import { useState } from 'react'
import './Auth.css'

function Auth({ onLogin }) {
    const [isRegister, setIsRegister] = useState(false)
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()
        setError('')
        setLoading(true)

        try {
            const endpoint = isRegister ? 'register' : 'login'

            const response = await fetch(
                `/api/auth/${endpoint}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(
                        isRegister
                            ? { username, email, password }
                            : { username, password }
                    )
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Authentication failed')
            }

            onLogin(data)

        } catch (error) {
            setError(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-page">

            <div className="auth-brand-panel">
                <div className="auth-brand">

                    <div className="auth-logo">M</div>

                    <div>
                        <h1>MERQORA</h1>
                        <span>ENTERPRISE INTELLIGENCE</span>
                    </div>

                </div>

                <div className="auth-brand-content">
                    <span className="auth-eyebrow">
                        INTELLIGENCE. INSIGHTS. GROWTH.
                    </span>

                    <h2>
                        Turn your business data into
                        <span> smarter decisions.</span>
                    </h2>

                    <p>
                        Explore your business performance, understand
                        your data and discover insights with MERQORA.
                    </p>

                    <div className="auth-feature-list">
                        <div>
                            <span>01</span>
                            <p>Business Intelligence & Analytics</p>
                        </div>

                        <div>
                            <span>02</span>
                            <p>Dataset Insights & Visualization</p>
                        </div>

                        <div>
                            <span>03</span>
                            <p>AI-Powered Sales Forecasting</p>
                        </div>
                    </div>
                </div>

                <div className="auth-brand-footer">
                    © 2026 MERQORA · Enterprise Intelligence Platform
                </div>
            </div>

            <div className="auth-form-panel">

                <form className="auth-form" onSubmit={handleSubmit}>

                    <div className="auth-form-heading">
                        <span className="auth-mobile-logo">M</span>

                        <span className="auth-welcome">
                            {isRegister ? 'GET STARTED' : 'WELCOME BACK'}
                        </span>

                        <h2>
                            {isRegister ? 'Create your account' : 'Sign in'}
                        </h2>

                        <p>
                            {isRegister
                                ? 'Create an account to access MERQORA.'
                                : 'Enter your credentials to access your workspace.'}
                        </p>
                    </div>

                    <div className="auth-field">
                        <label>Username</label>

                        <input
                            type="text"
                            placeholder="Enter your username"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            required
                            autoComplete="username"
                        />
                    </div>

                    {isRegister && (
                        <div className="auth-field">
                            <label>Email address</label>

                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                                autoComplete="email"
                            />
                        </div>
                    )}

                    <div className="auth-field">
                        <label>Password</label>

                        <div className="auth-password-wrapper">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Enter your password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                                autoComplete={
                                    isRegister ? 'new-password' : 'current-password'
                                }
                                minLength={isRegister ? 8 : undefined}
                            />

                            <button
                                type="button"
                                className="auth-password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="auth-error">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading
                            ? 'Please wait...'
                            : isRegister
                                ? 'Create Account →'
                                : 'Sign In →'}
                    </button>

                    <div className="auth-switch">
                        {isRegister
                            ? 'Already have an account?'
                            : "Don't have an account?"}

                        <button
                            type="button"
                            onClick={() => {
                                setIsRegister(!isRegister)
                                setError('')
                                setPassword('')
                            }}
                        >
                            {isRegister ? 'Sign in' : 'Create account'}
                        </button>
                    </div>

                    <div className="auth-security">
                        <span>●</span>
                        Secure authentication · MERQORA
                    </div>

                </form>

            </div>

        </div>
    )
}

export default Auth
