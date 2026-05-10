import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        
        if (mounted) {
          if (session?.user) {
            setUser(session.user)
            // Upsert user to users table
            await supabase
              .from('users')
              .upsert({
                id: session.user.id,
                email: session.user.email,
                username: session.user.email.split('@')[0],
                status: 'online'
              }, { onConflict: 'id' })
          } else {
            setUser(null)
          }
          setLoading(false)
        }
      } catch (error) {
        console.error('Session check error:', error)
        if (mounted) setLoading(false)
      }
    }

    checkSession()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (mounted) {
        const authUser = session?.user
        
        if (authUser) {
          // Upsert user to users table
          const upsertUser = async () => {
            try {
              await supabase
                .from('users')
                .upsert({
                  id: authUser.id,
                  email: authUser.email,
                  username: authUser.email.split('@')[0],
                  status: 'online'
                }, { onConflict: 'id' })
            } catch (error) {
              console.error('User upsert error:', error)
            }
          }
          upsertUser()
          setUser(authUser)
        } else {
          setUser(null)
        }
        setLoading(false)
      }
    })

    return () => {
      mounted = false
      subscription?.unsubscribe()
    }
  }, [])

  const signUp = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signUp({ 
        email, 
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth`
        }
      })

      if (error) {
        console.error('Sign up error:', error)
        return error
      }

      return null
    } catch (error) {
      console.error('Sign up exception:', error)
      return error
    }
  }

  const signIn = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ 
        email, 
        password 
      })

      if (error) {
        console.error('Sign in error:', error)
        return error
      }

      return null
    } catch (error) {
      console.error('Sign in exception:', error)
      return error
    }
  }

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) {
        console.error('Sign out error:', error)
      }
    } catch (error) {
      console.error('Sign out exception:', error)
    }
  }

  return { user, loading, signUp, signIn, signOut }
}
