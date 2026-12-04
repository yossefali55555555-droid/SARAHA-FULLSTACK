import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { request, tokens } from './api.js'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let alive = true
    const onLogout = () => setUser(null)
    window.addEventListener('saraha:logout', onLogout)

    if (!tokens.get()) {
      setReady(true)
    } else {
      request('/user/me')
        .then((r) => alive && setUser(r.data))
        .catch((e) => {
          if (e.status === 401) tokens.clear()
        })
        .finally(() => alive && setReady(true))
    }
    return () => {
      alive = false
      window.removeEventListener('saraha:logout', onLogout)
    }
  }, [])

  const enter = useCallback((data) => {
    tokens.set({ access: data.access, refresh: data.refresh })
    setUser(data.user)
  }, [])

  const login = useCallback(
    async (iden, password) => enter((await request('/user/login', { method: 'POST', json: { iden, password }, auth: false })).data),
    [enter]
  )

  const signup = useCallback(
    async (payload) => enter((await request('/user/create', { method: 'POST', json: payload, auth: false })).data),
    [enter]
  )

  const logout = useCallback(async (everywhere = false) => {
    try {
      await request(everywhere ? '/user/logoutall' : '/user/logout', { method: 'POST' })
    } catch {
      /* حتى لو فشل الطلب هنمسح الجلسة من الجهاز */
    }
    tokens.clear()
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => setUser((await request('/user/me')).data), [])

  const value = useMemo(
    () => ({ user, ready, login, signup, logout, refreshUser }),
    [user, ready, login, signup, logout, refreshUser]
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
