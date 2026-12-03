import { useState } from 'react'
import { authService } from '../services/authService'
import { AuthContext } from './useAuth'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getStoredSession())

  const signIn = async (credentials) => {
    const loggedInUser = await authService.signIn(credentials)
    setUser(loggedInUser)
    return loggedInUser
  }

  const signOut = async () => {
    await authService.signOut()
    setUser(null)
  }

  const updateProfile = (updates) => {
    setUser((prev) => {
      if (!prev) return prev
      const next = {
        ...prev,
        ...updates,
        avatarInitials: (updates.name || prev.name)
          .split(' ')
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
      }
      if (localStorage.getItem('dizoora_preview_session')) {
        localStorage.setItem('dizoora_preview_session', JSON.stringify(next))
      } else if (sessionStorage.getItem('dizoora_preview_session')) {
        sessionStorage.setItem('dizoora_preview_session', JSON.stringify(next))
      }
      return next
    })
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isPreviewMode: authService.isPreviewMode,
        signIn,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
