// Mirrors the Spring Boot DTOs (ResumeDtos, JobDtos, MatchingDtos). Scores are 0-100.
export interface ResumeUploadResponse { resumeId: string; status: string; fileName: string; uploadedAt: string }

export type JobStatus = 'CREATED' | 'PARSING' | 'PARSED' | 'FAILED'
export interface Job {
  id: string; title: string; company: string | null; description: string
  status: JobStatus; createdAt: string; updatedAt: string
}
export interface JobDetail extends Job {
  requiredSkills: string | null; preferredSkills: string | null; responsibilities: string | null
  qualifications: string | null; experience: string | null; education: string | null; keywords: string | null
}
export interface CreateJobInput { title: string; company?: string; description: string }

export interface ScoreBreakdown { skills: number | null; keywords: number | null; experience: number | null; education: number | null }
export interface Match {
  matchId: string; resumeId: string; jobId: string
  overallScore: number | null; scoreBreakdown: ScoreBreakdown
  matchedSkills: string[]; missingSkills: string[]; matchedKeywords: string[]; missingKeywords: string[]
  createdAt: string
}
export interface Analysis { match: Match; job: Job | null }