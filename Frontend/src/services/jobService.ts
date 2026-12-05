import { api } from './api'
import type { CreateJobInput, Job, JobDetail } from '../types/api'

const BASE = '/api/v1/jobs'
export const jobService = {
  create: async (input: CreateJobInput) => (await api.post<Job>(BASE, input)).data,
  list: async () => (await api.get<Job[]>(BASE)).data,
  get: async (id: string) => (await api.get<JobDetail>(`${BASE}/${id}`)).data,
  parse: async (id: string) => (await api.post<Job>(`${BASE}/${id}/parse`)).data,
}