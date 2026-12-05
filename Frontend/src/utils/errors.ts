import axios from 'axios'
export class ApiError extends Error {
  status?: number
  constructor(message: string, status?: number) { super(message); this.status = status }
}
/** Turn any thrown value into a user-readable message without leaking internals. */
export function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err
  if (axios.isAxiosError(err)) {
    if (!err.response) return new ApiError('Cannot reach the server. Check your connection and that the backend is running.')
    const data = err.response.data as { message?: unknown; error?: unknown } | undefined
    const msg = typeof data?.message === 'string' ? data.message : typeof data?.error === 'string' ? data.error : null
    return new ApiError(msg ?? `Request failed (${err.response.status}).`, err.response.status)
  }
  return new ApiError(err instanceof Error ? err.message : 'Something went wrong.')
}
