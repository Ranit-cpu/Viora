import axios from 'axios'
import { tokenStorage } from '../utils/tokenStorage'
import { toApiError } from '../utils/errors'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '',})

let onUnauthorized: (() => void) | null = null
export const setUnauthorizedHandler = (fn: (() => void) | null) => { onUnauthorized = fn }

api.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const apiErr = toApiError(err)
    // 401 on a protected call = expired/invalid token. Auth endpoints handle their own 401s.
    const isAuthCall = String(err?.config?.url ?? '').includes('/auth/')
    if (apiErr.status === 401 && !isAuthCall) onUnauthorized?.()
    return Promise.reject(apiErr)
  },
)
