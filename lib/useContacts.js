import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'

export function useContacts(userId) {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }

    const loadContacts = async () => {
      try {
        setLoading(true)
        const { data, error } = await supabase
          .from('contacts')
          .select(`
            id,
            contact_id,
            contact:contact_id (id, email, username, avatar_color, status),
            created_at
          `)
          .eq('user_id', userId)

        if (error) throw error
        setContacts(data || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadContacts()

    // Real-time subscription
    const channelName = `contacts:${userId}:${Math.random().toString(36).substring(7)}`
    const sub = supabase
      .channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contacts', filter: `user_id=eq.${userId}` }, () => {
        loadContacts()
      })
      .subscribe()

    return () => supabase.removeChannel(sub)
  }, [userId])

  const addContact = async (email) => {
    try {
      // Find user by email
      const { data: foundUser, error: findError } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .single()

      if (findError) throw new Error('User not found')

      // Add contact
      const { error } = await supabase
        .from('contacts')
        .insert([{ user_id: userId, contact_id: foundUser.id }])

      if (error) throw error
      return null
    } catch (err) {
      return err
    }
  }

  const removeContact = async (contactId) => {
    try {
      const { error } = await supabase
        .from('contacts')
        .delete()
        .eq('user_id', userId)
        .eq('contact_id', contactId)

      if (error) throw error
      return null
    } catch (err) {
      return err
    }
  }

  return { contacts, loading, error, addContact, removeContact }
}
