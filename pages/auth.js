import { useEffect, useState } from 'react'
import { useAuth } from '../lib/useAuth'
import { useRouter } from 'next/router'
import AuthUI from '../components/AuthUI'

export default function Auth() {
  const { user, loading, signUp, signIn } = useAuth()
  const router = useRouter()
  const [localError, setLocalError] = useState('')

  useEffect(() => {
    if (!loading && user) {
      router.push('/home')
    }
  }, [user, loading, router])

  const handleSignUp = async (email, password) => {
    setLocalError('')
    const error = await signUp(email, password)
    if (error) {
      setLocalError(error.message || 'Sign up failed')
      return error
    }
    return null
  }

  const handleSignIn = async (email, password) => {
    setLocalError('')
    const error = await signIn(email, password)
    if (error) {
      setLocalError(error.message || 'Sign in failed')
      return error
    }
    return null
  }

  if (loading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
          color: 'white'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid rgba(255,255,255,0.3)',
            borderTop: '3px solid white',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite'
          }} />
          <p style={{ margin: 0 }}>Loading...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  return (
    <AuthUI
      onSignUp={handleSignUp}
      onSignIn={handleSignIn}
      error={localError}
    />
  )
}
