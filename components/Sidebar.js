import { useState } from 'react'
import { useContacts } from '../lib/useContacts'
import { useGroups } from '../lib/useGroups'

export default function Sidebar({ userId, selectedConversation, onSelectConversation, user, onAddContact, onAddGroup }) {
  const { contacts, loading: contactsLoading } = useContacts(userId)
  const { groups, loading: groupsLoading } = useGroups(userId)
  const [showAddContact, setShowAddContact] = useState(false)
  const [showAddGroup, setShowAddGroup] = useState(false)
  const [newContactEmail, setNewContactEmail] = useState('')
  const [newGroupName, setNewGroupName] = useState('')

  const handleAddContact = async () => {
    if (newContactEmail.trim()) {
      await onAddContact(newContactEmail)
      setNewContactEmail('')
      setShowAddContact(false)
    }
  }

  const handleAddGroup = async () => {
    if (newGroupName.trim()) {
      await onAddGroup(newGroupName)
      setNewGroupName('')
      setShowAddGroup(false)
    }
  }

  return (
    <div style={{
      width: '320px',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      background: 'white',
      height: '100%'
    }}>
      {/* Header */}
      <div style={{
        padding: '16px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            background: 'linear-gradient(135deg, #0066cc 0%, #0052a3 100%)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '14px',
            fontWeight: '600'
          }}>
            {user?.email?.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: 'var(--dark)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.email?.split('@')[0]}
            </p>
            <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: 'var(--secondary)' }}>◉ Online</p>
          </div>
        </div>
      </div>

      {/* Search bar */}
      <div style={{ padding: '12px 16px' }}>
        <input
          type="text"
          placeholder="Search conversations..."
          style={{
            width: '100%',
            padding: '10px 12px',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            fontSize: '13px',
            outline: 'none',
            transition: 'var(--transition)'
          }}
          onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
          onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
        />
      </div>

      {/* Conversations List */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Contacts Section */}
        <div>
          <div style={{
            padding: '12px 16px 8px',
            fontSize: '12px',
            fontWeight: '600',
            color: 'var(--secondary)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            Direct Messages
          </div>
          <div>
            {contactsLoading ? (
              <div style={{ padding: '16px', textAlign: 'center', color: 'var(--secondary)', fontSize: '12px' }}>
                Loading contacts...
              </div>
            ) : contacts.length === 0 ? (
              <div style={{ padding: '12px 16px', fontSize: '12px', color: 'var(--secondary)' }}>
                No contacts yet
              </div>
            ) : (
              contacts.map(contact => (
                <div
                  key={contact.contact_id}
                  onClick={() => onSelectConversation({ type: 'direct', id: contact.contact_id, name: contact.contact.username })}
                  style={{
                    padding: '12px 16px',
                    cursor: 'pointer',
                    background: selectedConversation?.type === 'direct' && selectedConversation?.id === contact.contact_id ? 'var(--lighter)' : 'transparent',
                    borderLeft: selectedConversation?.type === 'direct' && selectedConversation?.id === contact.contact_id ? '3px solid var(--primary)' : 'none',
                    paddingLeft: selectedConversation?.type === 'direct' && selectedConversation?.id === contact.contact_id ? '13px' : '16px',
                    transition: 'var(--transition)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'var(--lighter)'}
                  onMouseOut={(e) => {
                    if (selectedConversation?.type !== 'direct' || selectedConversation?.id !== contact.contact_id) {
                      e.currentTarget.style.background = 'transparent'
                    }
                  }}
                >
                  <div style={{
                    width: '28px',
                    height: '28px',
                    background: contact.contact.avatar_color,
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '12px',
                    fontWeight: '600',
                    flexShrink: 0
                  }}>
                    {contact.contact.username?.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: '13px', fontWeight: '500', color: 'var(--dark)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {contact.contact.username}
                    </p>
                    <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: 'var(--secondary)' }}>◉ Online</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Groups Section */}
        <div style={{ borderTop: '1px solid var(--border)', marginTop: '8px' }}>
          <div style={{
            padding: '12px 16px 8px',
            fontSize: '12px',
            fontWeight: '600',
            color: 'var(--secondary)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            Groups
          </div>
          <div>
            {groupsLoading ? (
              <div style={{ padding: '16px', textAlign: 'center', color: 'var(--secondary)', fontSize: '12px' }}>
                Loading groups...
              </div>
            ) : groups.length === 0 ? (
              <div style={{ padding: '12px 16px', fontSize: '12px', color: 'var(--secondary)' }}>
                No groups yet
              </div>
            ) : (
              groups.map(grp => (
                <div
                  key={grp.group_id}
                  onClick={() => onSelectConversation({ type: 'group', id: grp.group_id, name: grp.group.name })}
                  style={{
                    padding: '12px 16px',
                    cursor: 'pointer',
                    background: selectedConversation?.type === 'group' && selectedConversation?.id === grp.group_id ? 'var(--lighter)' : 'transparent',
                    borderLeft: selectedConversation?.type === 'group' && selectedConversation?.id === grp.group_id ? '3px solid var(--primary)' : 'none',
                    paddingLeft: selectedConversation?.type === 'group' && selectedConversation?.id === grp.group_id ? '13px' : '16px',
                    transition: 'var(--transition)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'var(--lighter)'}
                  onMouseOut={(e) => {
                    if (selectedConversation?.type !== 'group' || selectedConversation?.id !== grp.group_id) {
                      e.currentTarget.style.background = 'transparent'
                    }
                  }}
                >
                  <div style={{
                    width: '28px',
                    height: '28px',
                    background: grp.group.avatar_color,
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '12px',
                    fontWeight: '600',
                    flexShrink: 0
                  }}>
                    {grp.group.name?.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: '13px', fontWeight: '500', color: 'var(--dark)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {grp.group.name}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{
        padding: '12px 16px',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        gap: '8px'
      }}>
        <button
          onClick={() => setShowAddContact(true)}
          style={{
            flex: 1,
            padding: '10px 12px',
            background: 'linear-gradient(135deg, #0066cc 0%, #0052a3 100%)',
            color: 'white',
            border: 'none',
            borderRadius: 'var(--radius)',
            fontSize: '12px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'var(--transition)'
          }}
          onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
          onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
        >
          + Contact
        </button>
        <button
          onClick={() => setShowAddGroup(true)}
          style={{
            flex: 1,
            padding: '10px 12px',
            background: 'white',
            color: 'var(--primary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            fontSize: '12px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'var(--transition)'
          }}
          onMouseOver={(e) => {
            e.target.style.background = 'var(--lighter)'
            e.target.style.transform = 'translateY(-2px)'
          }}
          onMouseOut={(e) => {
            e.target.style.background = 'white'
            e.target.style.transform = 'translateY(0)'
          }}
        >
          + Group
        </button>
      </div>

      {/* Add Contact Modal */}
      {showAddContact && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: 'var(--radius)',
            padding: '24px',
            minWidth: '320px',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '18px', fontWeight: '600' }}>Add Contact</h3>
            <input
              type="email"
              placeholder="Enter email address"
              value={newContactEmail}
              onChange={(e) => setNewContactEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                fontSize: '14px',
                marginBottom: '16px',
                outline: 'none'
              }}
              onKeyPress={(e) => e.key === 'Enter' && handleAddContact()}
            />
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setShowAddContact(false)}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: 'var(--lighter)',
                  border: 'none',
                  borderRadius: 'var(--radius)',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleAddContact}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: 'var(--primary)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 'var(--radius)',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Group Modal */}
      {showAddGroup && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: 'var(--radius)',
            padding: '24px',
            minWidth: '320px',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '18px', fontWeight: '600' }}>Create Group</h3>
            <input
              type="text"
              placeholder="Group name"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                fontSize: '14px',
                marginBottom: '16px',
                outline: 'none'
              }}
              onKeyPress={(e) => e.key === 'Enter' && handleAddGroup()}
            />
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setShowAddGroup(false)}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: 'var(--lighter)',
                  border: 'none',
                  borderRadius: 'var(--radius)',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleAddGroup}
                style={{
                  flex: 1,
                  padding: '10px',
                  background: 'var(--primary)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 'var(--radius)',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
