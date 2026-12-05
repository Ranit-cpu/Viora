import { useCallback, useEffect, useState } from 'react'
import { jobService } from '../services/jobService'
import { matchingService } from '../services/matchingService'
import { toApiError } from '../utils/errors'
import { useCurrentResume } from './useCurrentResume'
import type { Analysis } from '../types/api'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: Analysis[] }

/** History = matches for the current resume joined with the jobs list (no dedicated history endpoint exists). */
export function useAnalyses() {
  const { resume } = useCurrentResume()
  const resumeId = resume?.id
  const [state, setState] = useState<State>({ status: 'loading' })

  const load = useCallback(async () => {
    setState({ status: 'loading' })
    try {
      const [jobs, matches] = await Promise.all([jobService.list(), resumeId ? matchingService.listForResume(resumeId) : Promise.resolve([])])
      const byId = new Map(jobs.map((j) => [j.id, j]))
      const data = matches
        .map((match) => ({ match, job: byId.get(match.jobId) ?? null }))
        .sort((a, b) => +new Date(b.match.createdAt) - +new Date(a.match.createdAt))
      setState({ status: 'ready', data })
    } catch (e) { setState({ status: 'error', message: toApiError(e).message }) }
  }, [resumeId])

  useEffect(() => { void load() }, [load])
  return { state, reload: load, hasResume: !!resume }
}