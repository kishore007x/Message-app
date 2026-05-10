import { useState } from 'react'

export default function AuthUI({ onSignUp, onSignIn, error: externalError }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const err = isSignUp ? await onSignUp(email, password) : await onSignIn(email, password)

    if (err) {
      setError(err.message || 'Authentication failed')
    } else {
      setEmail('')
      setPassword('')
    }
    setLoading(false)
  }

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '420px',
        background: 'white',
        borderRadius: 'var(--radius)',
        boxShadow: 'var(--shadow-lg)',
        padding: '40px',
        animation: 'slideUp 0.4s ease-out'
      }}>
        <style>{`
          @keyframes slideUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>

        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '60px',
            height: '60px',
            background: 'linear-gradient(135deg, #0066cc 0%, #0052a3 100%)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '28px',
            margin: '0 auto 16px'
          }}>💬</div>
          <h2 style={{
            fontSize: '28px',
            fontWeight: '700',
            marginBottom: '8px'
          }}>{isSignUp ? 'Create Account' : 'Welcome Back'}</h2>
          <p style={{
            color: 'var(--secondary)',
            fontSize: '14px',
            margin: 0
          }}>
            {isSignUp ? 'Join our community and start chatting' : 'Sign in to continue'}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              marginBottom: '6px',
              color: 'var(--dark)'
            }}>Email Address</label>
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px 14px',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                fontSize: '14px',
                transition: 'var(--transition)',
                outline: 'none',
                backgroundColor: email ? 'var(--lighter)' : 'white'
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--border)'}            />
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              marginBottom: '6px',
              color: 'var(--dark)'
            }}>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px 14px',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                fontSize: '14px',
                transition: 'var(--transition)',
                outline: 'none',
                backgroundColor: password ? 'var(--lighter)' : 'white'
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--border)'}            />
          </div>

          {(error || externalError) && (
            <div style={{
              background: '#fee',
              border: '1px solid #fcc',
              color: 'var(--danger)',
              padding: '12px 14px',
              borderRadius: 'var(--radius)',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span>⚠️</span>
              {error || externalError}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !email || !password}
            style={{
              padding: '12px 16px',
              background: loading || !email || !password ? 'var(--border)' : 'linear-gradient(135deg, #0066cc 0%, #0052a3 100%)',
              color: loading || !email || !password ? 'var(--secondary)' : 'white',
              border: 'none',
              borderRadius: 'var(--radius)',
              fontSize: '14px',
              fontWeight: '600',
              cursor: loading || !email || !password ? 'not-allowed' : 'pointer',
              transition: 'var(--transition)'
            }}
            onMouseOver={(e) => {
              if (!loading && email && password) e.target.style.transform = 'translateY(-2px)'
            }}
            onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
                {isSignUp ? 'Creating Account...' : 'Signing In...'}
              </span>
            ) : (
              isSignUp ? 'Create Account' : 'Sign In'
            )}
          </button>
        </form>

        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>

        <div style={{
          marginTop: '20px',
          paddingTop: '20px',
          borderTop: '1px solid var(--border)',
          textAlign: 'center'
        }}>
          <p style={{
            fontSize: '14px',
            color: 'var(--secondary)',
            margin: '0 0 12px 0'
          }}>
            {isSignUp ? 'Already have an account?' : 'Don\'t have an account?'}
          </p>
          <button
            type="button"
            onClick={() => { setIsSignUp(!isSignUp); setError('') }}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--primary)',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'var(--transition)',
              padding: '8px 0'
            }}
            onMouseOver={(e) => e.target.style.textDecoration = 'underline'}
            onMouseOut={(e) => e.target.style.textDecoration = 'none'}
          >
            {isSignUp ? 'Sign In Instead' : 'Create Account'}
          </button>
        </div>
      </div>
    </div>
  )
}
