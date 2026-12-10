import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { resumeService } from '../services/resumeService'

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

  useEffect(() => {
    if (!user) return
    let cancelled = false

    resumeService.current()
      .then((r) => {
        if (cancelled) return
        setResume(r ? { id: r.resumeId, fileName: r.fileName, uploadedAt: r.uploadedAt } : null)
      })
      .catch(() => { /* keep the cached value; pages show their own errors */ })

    return () => { cancelled = true }
  }, [user, setResume])

  return { resume, setResume }
}