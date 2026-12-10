
import { api } from './api'
import type { ResumeUploadResponse } from '../types/api'

export const resumeService = {
  async upload(
    file: File,
    onProgress?: (percent: number) => void
  ): Promise<ResumeUploadResponse> {
    const form = new FormData()
    form.append('file', file)

    const { data } = await api.post<ResumeUploadResponse>(
      '/api/v1/resume/upload',
      form,
      {
        onUploadProgress: (e) => {
          if (e.total) {
            onProgress?.(
              Math.round((e.loaded / e.total) * 100)
            )
          }
        },
      }
    )

    return data
  },
  async current(): Promise<ResumeUploadResponse | null> {
    const res = await api.get<ResumeUploadResponse>('/api/v1/resume/current')
    return res.status === 204 ? null : res.data
  },
}
