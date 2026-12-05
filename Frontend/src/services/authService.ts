import { api } from './api'
import { ENDPOINTS } from './endpoints'
import { ApiError } from '../utils/errors'
import type { AuthSession, LoginInput, RegisterInput } from '../types/auth'

// Verified against the real login response:
// { success, data: { accessToken, tokenType, email, fullName } }
interface LoginResponse {
  success: boolean
  message?: string
  data?: { accessToken?: string; tokenType?: string; email?: string; fullName?: string }
}

export const authService = {
  async login(input: LoginInput): Promise<AuthSession> {
    const { data: body } = await api.post<LoginResponse>(ENDPOINTS.auth.login, {
      email: input.email,
      password: input.password,
    })
    const d = body.data
    if (!body.success || !d?.accessToken) {
      throw new ApiError(body.message ?? 'Login failed. The server did not return an access token.')
    }
    return { token: d.accessToken, user: { email: d.email, name: d.fullName } }
  },

  // UNVERIFIED: the register request keys are a guess (fullName mirrors the login response).
  // Check your RegisterRequest DTO and adjust.
  async register(input: RegisterInput): Promise<void> {
    await api.post(ENDPOINTS.auth.register, {
      fullName: input.fullName,
      email: input.email,
      password: input.password,
    })
  },
}