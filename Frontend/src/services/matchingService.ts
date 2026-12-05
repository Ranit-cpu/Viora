import { api } from './api'
import type { Match } from '../types/api'

const BASE = '/api/v1/matches'
export const matchingService = {
  run: async (resumeId: string, jobId: string) => (await api.post<Match>(`${BASE}/resume/${resumeId}/job/${jobId}`)).data,
  get: async (resumeId: string, jobId: string) => (await api.get<Match>(`${BASE}/resume/${resumeId}/job/${jobId}`)).data,
  listForResume: async (resumeId: string) => (await api.get<Match[]>(`${BASE}/resume/${resumeId}`)).data,
}