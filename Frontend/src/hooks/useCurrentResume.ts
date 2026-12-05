import { useCallback, useState } from 'react'
import { useAuth } from '../context/AuthContext'

// The backend has no "get my resume" endpoint, so the id returned by the last upload is remembered per account in this browser.
export interface StoredResume { id: string; fileName: string; uploadedAt: string }

export function useCurrentResume() {
  const { user } = useAuth()
  const key = `viora.resume:${user?.email ?? 'anon'}`
  const [resume, setState] = useState<StoredResume | null>(() => {
    try { return JSON.parse(localStorage.getItem(key) ?? 'null') as StoredResume | null } catch { return null }
  })
  const setResume = useCallback((r: StoredResume | null) => {
    if (r) localStorage.setItem(key, JSON.stringify(r)); else localStorage.removeItem(key)
    setState(r)
  }, [key])
  return { resume, setResume }
}