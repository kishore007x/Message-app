import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from '../lib/useAuth'
import { useContacts } from '../lib/useContacts'
import { useGroups } from '../lib/useGroups'
import Sidebar from '../components/Sidebar'
import ChatArea from '../components/ChatArea'

export default function Home() {
  const router = useRouter()
  const { user, loading, signOut } = useAuth()
  const { addContact } = useContacts(user?.id)
  const { createGroup } = useGroups(user?.id)
  const [selectedConversation, setSelectedConversation] = useState(null)
  const [showMenu, setShowMenu] = useState(false)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth')
    }
  }, [user, loading, router])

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

  if (!user) return null

  const handleAddContact = async (email) => {
    const error = await addContact(email)
    if (error) {
      alert(`Error adding contact: ${error.message}`)
    } else {
      alert('Contact added successfully!')
    }
  }

  const handleAddGroup = async (name) => {
    const { error } = await createGroup(name)
    if (error) {
      alert(`Error creating group: ${error.message}`)
    } else {
      alert('Group created successfully!')
    }
  }

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      background: 'white'
    }}>
      <Sidebar
        userId={user.id}
        selectedConversation={selectedConversation}
        onSelectConversation={setSelectedConversation}
        user={user}
        onAddContact={handleAddContact}
        onAddGroup={handleAddGroup}
      />
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Top Bar with Sign Out */}
        <div style={{
          padding: '12px 24px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'var(--lighter)',
          fontSize: '12px',
          color: 'var(--secondary)'
        }}>
          <span>💬 Chat Hub</span>
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                fontSize: '18px',
                padding: '4px 8px'
              }}
            >
              ⋮
            </button>
            {showMenu && (
              <div style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                background: 'white',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                minWidth: '150px',
                boxShadow: 'var(--shadow)',
                zIndex: 100
              }}>
                <button
                  onClick={() => {
                    signOut()
                    setShowMenu(false)
                  }}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: 'transparent',
                    border: 'none',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontSize: '13px',
                    color: 'var(--danger)',
                    fontWeight: '500',
                    transition: 'var(--transition)'
                  }}
                  onMouseOver={(e) => e.target.style.background = '#fee'}
                  onMouseOut={(e) => e.target.style.background = 'transparent'}
                >
                  🚪 Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
        <ChatArea
          conversation={selectedConversation}
          userId={user.id}
          userEmail={user.email}
        />
      </div>
    </div>
  )
}
