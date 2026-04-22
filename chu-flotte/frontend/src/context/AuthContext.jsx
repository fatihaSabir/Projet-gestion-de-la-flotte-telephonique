import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authApi } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(() => JSON.parse(localStorage.getItem('chu_user') || 'null'))
  const [loading, setLoading] = useState(false)

  const login = async (identifiant, mot_de_passe) => {
    setLoading(true)
    try {
      const { data } = await authApi.login({ identifiant, mot_de_passe })
      localStorage.setItem('chu_token', data.token)
      localStorage.setItem('chu_user', JSON.stringify(data.user))
      setUser(data.user)
      return { ok: true }
    } catch (e) {
      return { ok: false, message: e.response?.data?.message || 'Erreur de connexion.' }
    } finally {
      setLoading(false)
    }
  }

  const logout = useCallback(async () => {
    try { await authApi.logout() } catch {}
    localStorage.removeItem('chu_token')
    localStorage.removeItem('chu_user')
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
