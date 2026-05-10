import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'

export function useGroups(userId) {
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }

    const loadGroups = async () => {
      try {
        setLoading(true)
        const { data, error } = await supabase
          .from('group_members')
          .select(`
            id,
            group_id,
            group:group_id (id, name, description, avatar_color, creator_id, created_at),
            role
          `)
          .eq('user_id', userId)

        if (error) throw error
        setGroups(data || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadGroups()

    // Real-time subscription
    const channelName = `groups:${userId}:${Math.random().toString(36).substring(7)}`
    const sub = supabase
      .channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'group_members', filter: `user_id=eq.${userId}` }, () => {
        loadGroups()
      })
      .subscribe()

    return () => supabase.removeChannel(sub)
  }, [userId])

  const createGroup = async (name, description = '') => {
    try {
      const { data: group, error: createError } = await supabase
        .from('groups')
        .insert([{ name, description, creator_id: userId }])
        .select()

      if (createError) throw createError

      // Add creator as admin
      const { error: memberError } = await supabase
        .from('group_members')
        .insert([{ group_id: group[0].id, user_id: userId, role: 'admin' }])

      if (memberError) throw memberError
      return { group: group[0], error: null }
    } catch (err) {
      return { group: null, error: err }
    }
  }

  const addMemberToGroup = async (groupId, email) => {
    try {
      // Find user by email
      const { data: foundUser, error: findError } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .single()

      if (findError) throw new Error('User not found')

      // Add member to group
      const { error } = await supabase
        .from('group_members')
        .insert([{ group_id: groupId, user_id: foundUser.id, role: 'member' }])

      if (error) throw error
      return null
    } catch (err) {
      return err
    }
  }

  const leaveGroup = async (groupId) => {
    try {
      const { error } = await supabase
        .from('group_members')
        .delete()
        .eq('group_id', groupId)
        .eq('user_id', userId)

      if (error) throw error
      return null
    } catch (err) {
      return err
    }
  }

  return { groups, loading, error, createGroup, addMemberToGroup, leaveGroup }
}
