import { createContext, useContext, useState, useEffect } from 'react'
import { api } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('zijin_user')) } catch { return null }
  })
  const [showLogin, setShowLogin] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('zijin_token')
    if (token && !user) api.me().then(setUser).catch(() => {})
  }, [])

  const login = async (username, password) => {
    const data = await api.login(username, password)
    localStorage.setItem('zijin_token', data.token)
    localStorage.setItem('zijin_user', JSON.stringify(data.user))
    setUser(data.user)
    setShowLogin(false)
    return data.user
  }

  const register = async (username, password) => {
    const data = await api.register(username, password)
    return api.login(username, password).then(login)
  }

  const logout = () => {
    localStorage.removeItem('zijin_token')
    localStorage.removeItem('zijin_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, showLogin, setShowLogin }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
