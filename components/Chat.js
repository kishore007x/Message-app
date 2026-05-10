import { useEffect, useState, useRef } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../lib/useAuth'
import AuthUI from './AuthUI'

export default function Chat() {
  const { user, loading, signUp, signIn, signOut } = useAuth()
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [userName, setUserName] = useState('Guest')
  const [authError, setAuthError] = useState('')
  const [demoMode, setDemoMode] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [isLoadingMessages, setIsLoadingMessages] = useState(true)
  const bottomRef = useRef(null)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      setIsLoadingMessages(true)
      const { data, error } = await supabase
        .from('messages')
        .select('id, content, sender, user_id, created_at')
        .order('created_at', { ascending: true })
        .limit(50)
      
      if (!mounted) return
      if (error) {
        setAuthError('Failed to load messages')
      } else {
        setMessages(data || [])
      }
      setIsLoadingMessages(false)
    }
    
    load()

    const sub = supabase
      .channel('public:messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, payload => {
        if (mounted) setMessages(prev => [...prev, payload.new])
      })
      .subscribe()

    return () => {
      mounted = false
      supabase.removeChannel(sub)
    }
  }, [user, demoMode])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    if (!text.trim()) return
    
    setIsSending(true)
    const sender = user?.email || userName
    const payload = { content: text.trim(), sender }
    if (user) payload.user_id = user.id
    
    const { error } = await supabase.from('messages').insert([payload])
    if (error) {
      setAuthError(error.message || 'Failed to send message')
    } else {
      setText('')
      setAuthError('')
    }
    setIsSending(false)
  }

  const getInitials = (email) => {
    return email.split('@')[0].substring(0, 2).toUpperCase()
  }

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  if (loading) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--secondary)'
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid var(--border)',
            borderTop: '3px solid var(--primary)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite'
          }} />
          <p style={{ margin: 0 }}>Loading...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  if (!user && !demoMode) {
    return (
      <>
        <AuthUI
          onSignUp={async (email, password) => {
            const err = await signUp(email, password)
            if (!err) setAuthError('')
            return err
          }}
          onSignIn={async (email, password) => {
            const err = await signIn(email, password)
            if (!err) setAuthError('')
            return err
          }}
          error={authError}
        />
        <div style={{
          position: 'fixed',
          bottom: '40px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: '12px'
        }}>
          <button 
            onClick={() => setDemoMode(true)} 
            style={{
              padding: '12px 24px',
              background: 'white',
              color: 'var(--primary)',
              border: '2px solid var(--primary)',
              borderRadius: 'var(--radius)',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'var(--transition)',
              boxShadow: 'var(--shadow)'
            }}
            onMouseOver={(e) => {
              e.target.style.background = 'var(--lighter)'
              e.target.style.transform = 'translateY(-2px)'
              e.target.style.boxShadow = 'var(--shadow-lg)'
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'white'
              e.target.style.transform = 'translateY(0)'
              e.target.style.boxShadow = 'var(--shadow)'
            }}
          >
            👤 Continue as Guest
          </button>
        </div>
      </>
    )
  }

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      background: 'white'
    }}>
      {/* User Header */}
      <div style={{
        padding: '16px 24px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--lighter)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'linear-gradient(135deg, #0066cc 0%, #0052a3 100%)',
            color: 'white',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '600',
            fontSize: '14px'
          }}>
            {user ? getInitials(user.email) : userName.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <p style={{
              margin: 0,
              fontSize: '14px',
              fontWeight: '600',
              color: 'var(--dark)'
            }}>
              {user ? user.email : userName}
            </p>
            <p style={{
              margin: '4px 0 0 0',
              fontSize: '12px',
              color: 'var(--secondary)'
            }}>
              {user ? '✓ Signed In' : '◉ Guest Mode'}
            </p>
          </div>
        </div>
        {user && (
          <button 
            onClick={signOut} 
            style={{
              padding: '8px 16px',
              background: 'white',
              color: 'var(--danger)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'var(--transition)'
            }}
            onMouseOver={(e) => {
              e.target.style.background = '#fee'
              e.target.style.borderColor = 'var(--danger)'
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'white'
              e.target.style.borderColor = 'var(--border)'
            }}
          >
            Sign Out
          </button>
        )}
      </div>

      {/* Messages Area */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '20px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        background: 'white'
      }}>
        {isLoadingMessages ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            color: 'var(--secondary)'
          }}>
            Loading messages...
          </div>
        ) : messages.length === 0 ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            flexDirection: 'column',
            color: 'var(--secondary)'
          }}>
            <p style={{ fontSize: '40px', margin: '0 0 12px 0' }}>💬</p>
            <p style={{ margin: 0, fontWeight: '500' }}>No messages yet</p>
            <p style={{ margin: '4px 0 0 0', fontSize: '13px' }}>Start the conversation!</p>
          </div>
        ) : (
          messages.map((m, idx) => {
            const prevSender = idx > 0 ? messages[idx - 1].sender : null
            const isSameAsPrev = prevSender === m.sender
            
            return (
              <div key={m.id} style={{
                display: 'flex',
                gap: '10px',
                marginTop: isSameAsPrev ? '4px' : '12px',
                animation: 'messageSlideIn 0.3s ease-out'
              }}>
                <style>{`
                  @keyframes messageSlideIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                  }
                `}</style>
                
                {!isSameAsPrev && (
                  <div style={{
                    width: '32px',
                    height: '32px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: '600',
                    flexShrink: 0,
                    marginTop: '2px'
                  }}>
                    {m.sender.substring(0, 1).toUpperCase()}
                  </div>
                )}
                
                {isSameAsPrev && <div style={{ width: '32px' }} />}
                
                <div style={{ flex: 1, minWidth: 0 }}>
                  {!isSameAsPrev && (
                    <p style={{
                      margin: '0 0 4px 0',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: 'var(--dark)'
                    }}>
                      {m.sender}
                    </p>
                  )}
                  <div style={{
                    background: 'var(--lighter)',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius)',
                    wordBreak: 'break-word',
                    lineHeight: '1.5',
                    fontSize: '14px',
                    color: 'var(--dark)'
                  }}>
                    {m.content}
                  </div>
                  <p style={{
                    margin: '4px 0 0 0',
                    fontSize: '11px',
                    color: 'var(--secondary)'
                  }}>
                    {formatTime(m.created_at)}
                  </p>
                </div>
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div style={{
        padding: '16px 24px',
        borderTop: '1px solid var(--border)',
        background: 'var(--lighter)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        {authError && (
          <div style={{
            background: '#fee',
            border: '1px solid #fcc',
            color: 'var(--danger)',
            padding: '10px 12px',
            borderRadius: 'var(--radius)',
            fontSize: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>⚠️</span>
            {authError}
          </div>
        )}

        {!user && demoMode && (
          <input 
            value={userName} 
            onChange={e => setUserName(e.target.value)} 
            placeholder="Your name (required for guest mode)"
            style={{
              padding: '10px 14px',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              fontSize: '13px',
              outline: 'none',
              transition: 'var(--transition)'
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--border)'}          />
        )}

        <div style={{
          display: 'flex',
          gap: '8px'
        }}>
          <input 
            style={{
              flex: 1,
              padding: '12px 14px',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              fontSize: '14px',
              outline: 'none',
              transition: 'var(--transition)'
            }} 
            value={text} 
            onChange={e => setText(e.target.value)} 
            placeholder="Type a message..." 
            onKeyPress={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
            disabled={isSending || (demoMode && !userName.trim())}
            onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
          />
          <button 
            onClick={send} 
            disabled={isSending || !text.trim() || (demoMode && !userName.trim())}
            style={{
              padding: '12px 20px',
              background: isSending || !text.trim() || (demoMode && !userName.trim()) ? 'var(--border)' : 'linear-gradient(135deg, #0066cc 0%, #0052a3 100%)',
              color: isSending || !text.trim() || (demoMode && !userName.trim()) ? 'var(--secondary)' : 'white',
              border: 'none',
              borderRadius: 'var(--radius)',
              fontSize: '13px',
              fontWeight: '600',
              cursor: isSending || !text.trim() || (demoMode && !userName.trim()) ? 'not-allowed' : 'pointer',
              transition: 'var(--transition)',
              minWidth: '60px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
            onMouseOver={(e) => {
              if (!isSending && text.trim() && (!demoMode || userName.trim())) {
                e.target.style.transform = 'translateY(-2px)'
                e.target.style.boxShadow = 'var(--shadow)'
              }
            }}
            onMouseOut={(e) => {
              e.target.style.transform = 'translateY(0)'
              e.target.style.boxShadow = 'none'
            }}
          >
            {isSending ? (
              <>
                <span style={{ width: '12px', height: '12px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
                Sending...
              </>
            ) : (
              <>Send 📤</>
            )}
          </button>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
