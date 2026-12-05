export interface AuthUser {
  /** Only fields confirmed by the backend should be added here. */
  name?: string
  email?: string
}
export interface AuthSession {
  token: string
  user: AuthUser | null
}
export interface LoginInput { email: string; password: string }
export interface RegisterInput { fullName: string; email: string; password: string }
