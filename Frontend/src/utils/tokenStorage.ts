// localStorage keeps the session across reloads but is readable by any XSS. If the backend can
// issue an httpOnly cookie instead, prefer that and delete this module.
const KEY = 'viora.token'
export const tokenStorage = {
  get: (): string | null => localStorage.getItem(KEY),
  set: (token: string) => localStorage.setItem(KEY, token),
  clear: () => localStorage.removeItem(KEY),
}
