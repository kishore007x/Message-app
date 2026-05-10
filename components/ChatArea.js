import { useEffect, useState, useRef } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function ChatArea({ conversation, userId, userEmail }) {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    if (!conversation) {
      setMessages([])
      setLoading(false)
      return
    }

    const loadMessages = async () => {
      try {
        setLoading(true)
        const { data, error: queryError } = await supabase
          .from('messages')
          .select('*')
          .eq('conversation_type', conversation.type)
          .eq('conversation_id', conversation.id)
          .order('created_at', { ascending: true })
          .limit(100)

        if (queryError) throw queryError
        setMessages(data || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadMessages()

    // Real-time subscription
    const channelName = `chat:${conversation.type}:${conversation.id}:${Math.random().toString(36).substring(7)}`
    const channel = supabase
      .channel(channelName)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_type=eq.${conversation.type},conversation_id=eq.${conversation.id}`
      }, (payload) => {
        setMessages(prev => [...prev, payload.new])
      })
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [conversation])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!text.trim() || !conversation) return

    try {
      setIsSending(true)
      const { error: insertError } = await supabase
        .from('messages')
        .insert([{
          content: text.trim(),
          sender_id: userId,
          sender_name: userEmail,
          conversation_type: conversation.type,
          conversation_id: conversation.id
        }])

      if (insertError) throw insertError
      setText('')
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSending(false)
    }
  }

  if (!conversation) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        color: 'var(--secondary)'
      }}>
        <p style={{ fontSize: '40px', margin: '0 0 12px' }}>💬</p>
        <p style={{ margin: 0, fontWeight: '500' }}>Select a conversation to start chatting</p>
      </div>
    )
  }

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      background: 'white'
    }}>
      {/* Chat Header */}
      <div style={{
        padding: '16px 24px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--lighter)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>{conversation.name}</h3>
        <span style={{ fontSize: '12px', color: 'var(--secondary)' }}>
          {conversation.type === 'direct' ? '💬 Direct Message' : '👥 Group'}
        </span>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '20px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        {loading ? (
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
            <p style={{ fontSize: '40px', margin: '0 0 12px' }}>👋</p>
            <p style={{ margin: 0, fontWeight: '500' }}>No messages yet</p>
            <p style={{ margin: '4px 0 0 0', fontSize: '13px' }}>Start the conversation!</p>
          </div>
        ) : (
          messages.map((m, idx) => {
            const prevSender = idx > 0 ? messages[idx - 1].sender_name : null
            const isSameAsPrev = prevSender === m.sender_name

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
                    flexShrink: 0
                  }}>
                    {m.sender_name?.charAt(0).toUpperCase()}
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
                      {m.sender_name}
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
                    {new Date(m.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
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
        {error && (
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
            {error}
          </div>
        )}

        <div style={{
          display: 'flex',
          gap: '8px'
        }}>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
            placeholder="Type a message..."
            disabled={isSending}
            style={{
              flex: 1,
              padding: '12px 14px',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              fontSize: '14px',
              outline: 'none',
              transition: 'var(--transition)'
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
          />
          <button
            onClick={sendMessage}
            disabled={isSending || !text.trim()}
            style={{
              padding: '12px 20px',
              background: isSending || !text.trim() ? 'var(--border)' : 'linear-gradient(135deg, #0066cc 0%, #0052a3 100%)',
              color: isSending || !text.trim() ? 'var(--secondary)' : 'white',
              border: 'none',
              borderRadius: 'var(--radius)',
              fontSize: '13px',
              fontWeight: '600',
              cursor: isSending || !text.trim() ? 'not-allowed' : 'pointer',
              transition: 'var(--transition)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
            onMouseOver={(e) => {
              if (!isSending && text.trim()) {
                e.target.style.transform = 'translateY(-2px)'
              }
            }}
            onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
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
