import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authService } from '../services/authService'
import { setUnauthorizedHandler } from '../services/api'
import { tokenStorage } from '../utils/tokenStorage'
import type { AuthUser, LoginInput, RegisterInput } from '../types/auth'

interface AuthContextValue {
  isAuthenticated: boolean
  user: AuthUser | null
  login: (input: LoginInput) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  logout: () => void
}
const AuthContext = createContext<AuthContextValue | null>(null)
const USER_KEY = 'viora.user'

function loadUser(): AuthUser | null {
  try { return JSON.parse(localStorage.getItem(USER_KEY) ?? 'null') as AuthUser | null } catch { return null }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => tokenStorage.get())
  const [user, setUser] = useState<AuthUser | null>(loadUser)

  const logout = useCallback(() => {
    tokenStorage.clear(); localStorage.removeItem(USER_KEY)
    setToken(null); setUser(null)
  }, [])

  useEffect(() => { setUnauthorizedHandler(logout); return () => setUnauthorizedHandler(null) }, [logout])

  const login = useCallback(async (input: LoginInput) => {
    const session = await authService.login(input)
    tokenStorage.set(session.token)
    const u = session.user ?? { email: input.email }
    localStorage.setItem(USER_KEY, JSON.stringify(u))
    setToken(session.token); setUser(u)
  }, [])

  const register = useCallback((input: RegisterInput) => authService.register(input), [])

  const value = useMemo(() => ({ isAuthenticated: !!token, user, login, register, logout }), [token, user, login, register, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
