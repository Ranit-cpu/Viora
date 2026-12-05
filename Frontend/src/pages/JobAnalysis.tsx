
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Loader2,
  ShieldCheck,
  Sparkles,
  Target,
  WandSparkles,
} from 'lucide-react'

import { jobService } from '../services/jobService'
import { matchingService } from '../services/matchingService'
import { useCurrentResume } from '../hooks/useCurrentResume'
import { EmptyState } from '../components/common/EmptyState'
import { toApiError } from '../utils/errors'

const schema = z.object({
  title: z.string().trim().min(2, 'Enter the job title'),
  company: z.string().trim().optional(),
  description: z.string().trim().min(50, 'Paste the full job description (at least 50 characters)'),
})

type Values = z.infer<typeof schema>
type Step = 'saving' | 'reading' | 'scoring'

const STEPS: { key: Step; label: string; detail: string }[] = [
  { key: 'saving', label: 'Saving job details', detail: 'Storing the opportunity' },
  { key: 'reading', label: 'Understanding requirements', detail: 'Extracting skills and keywords' },
  { key: 'scoring', label: 'Analyzing compatibility', detail: 'Comparing your resume with the role' },
]

export default function JobAnalysis() {
  const { resume } = useCurrentResume()
  const navigate = useNavigate()

  const [step, setStep] = useState<Step | null>(null)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
  })

  if (!resume) {
    return (
      <EmptyState icon={FileText} title="Upload a resume first">
        Viora compares your resume with a job description, so you need a resume on file.
        <div className="mt-5">
          <Link to="/resumes" className="btn-primary">
            Upload resume
          </Link>
        </div>
      </EmptyState>
    )
  }

  const onSubmit = handleSubmit(async (v) => {
    if (step) return

    setError(null)
    let current: Step = 'saving'

    try {
      setStep('saving')

      const job = await jobService.create({
        title: v.title,
        company: v.company || undefined,
        description: v.description,
      })

      current = 'reading'
      setStep('reading')
      await jobService.parse(job.id)

      current = 'scoring'
      setStep('scoring')
      await matchingService.run(resume.id, job.id)

      navigate(`/reports/${job.id}`)
    } catch (e) {
      const where = {
        saving: 'save the job',
        reading: 'read the job description',
        scoring: 'score your resume',
      }[current]

      setError(`Could not ${where}. ${toApiError(e).message}`)
      setStep(null)
    }
  })

  const currentIndex = STEPS.findIndex((s) => s.key === step)

  return (
    <div className="space-y-7">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-brand">
            <Sparkles size={14} />
            Resume intelligence
          </p>

          <h2 className="text-3xl font-extrabold tracking-tight text-ink">
            Analyze a job opportunity
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Discover how well your experience matches a role. Identify missing
            skills, important keywords, and opportunities to improve your resume.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-brand/15 bg-brand-tint px-3 py-2 text-xs font-bold text-brand">
          <span className="h-2 w-2 rounded-full bg-brand" />
          AI-powered analysis
        </span>
      </div>

      {/* Main layout */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">

        {/* Left: Form */}
        <div className="min-w-0 space-y-5">

          {/* Resume selected */}
          <section className="card flex flex-wrap items-center justify-between gap-4 rounded-2xl border-brand/10 bg-white p-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand">
                <FileText size={20} />
              </span>

              <div className="min-w-0">
                <p className="text-xs font-semibold text-muted">
                  Analyzing with your current resume
                </p>
                <p className="truncate text-sm font-bold text-ink">
                  {resume.fileName}
                </p>
              </div>
            </div>

            <Link
              to="/resumes"
              className="text-xs font-bold text-brand hover:underline"
            >
              Change resume
            </Link>
          </section>

          {/* Job details form */}
          <form onSubmit={onSubmit} noValidate className="card space-y-6 rounded-2xl p-6 sm:p-8">

            <div className="border-b border-line pb-5">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-tint text-brand">
                  <BriefcaseBusiness size={19} />
                </span>
                <div>
                  <h3 className="font-extrabold text-ink">
                    Job information
                  </h3>
                  <p className="mt-0.5 text-xs text-muted">
                    Tell us about the opportunity you're applying for.
                  </p>
                </div>
              </div>
            </div>

            <fieldset disabled={!!step} className="space-y-5">

              {/* Title and company */}
              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label htmlFor="title" className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
                    <BriefcaseBusiness size={15} className="text-muted" />
                    Job title
                    <span className="text-danger">*</span>
                  </label>

                  <input
                    id="title"
                    placeholder="e.g. Backend Engineer"
                    className="input w-full rounded-xl"
                    {...register('title')}
                  />

                  {errors.title && (
                    <p className="mt-1.5 text-xs text-danger">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="company" className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
                    <Building2 size={15} className="text-muted" />
                    Company
                    <span className="font-normal text-muted">(optional)</span>
                  </label>

                  <input
                    id="company"
                    placeholder="e.g. Google"
                    className="input w-full rounded-xl"
                    {...register('company')}
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="description" className="flex items-center gap-2 text-sm font-bold text-ink">
                    <ClipboardCheck size={15} className="text-muted" />
                    Job description
                    <span className="text-danger">*</span>
                  </label>

                  <span className="text-xs text-muted">
                    Minimum 50 characters
                  </span>
                </div>

                <textarea
                  id="description"
                  rows={15}
                  placeholder={`Paste the complete job description here...

For the most accurate analysis, include:

• Required technical skills
• Experience requirements
• Educational qualifications
• Job responsibilities
• Preferred qualifications
• Tools and technologies

The more complete the description, the more useful your ATS analysis can be.`}
                  className="input min-h-[300px] w-full resize-y rounded-xl p-4 leading-7"
                  {...register('description')}
                />

                {errors.description && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.description.message}
                  </p>
                )}
              </div>
            </fieldset>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger"
              >
                {error}
              </div>
            )}

            {/* Submit */}
            {step ? (
              <div className="rounded-2xl border border-brand/15 bg-brand-tint/30 p-5" aria-live="polite">
                <div className="mb-4 flex items-center gap-2">
                  <Loader2 size={18} className="animate-spin text-brand" />
                  <p className="text-sm font-extrabold text-ink">
                    Viora is analyzing your application
                  </p>
                </div>

                <div className="space-y-4">
                  {STEPS.map((s, i) => (
                    <div key={s.key} className="flex items-center gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white">
                        {i < currentIndex ? (
                          <Check size={16} className="text-success" />
                        ) : i === currentIndex ? (
                          <Loader2 size={16} className="animate-spin text-brand" />
                        ) : (
                          <span className="text-xs font-bold text-muted">{i + 1}</span>
                        )}
                      </span>

                      <div>
                        <p className={`text-sm font-bold ${i <= currentIndex ? 'text-ink' : 'text-muted'}`}>
                          {s.label}
                        </p>
                        <p className="text-xs text-muted">{s.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col justify-between gap-4 border-t border-line pt-5 sm:flex-row sm:items-center">
                <p className="max-w-sm text-xs leading-5 text-muted">
                  Your resume will be compared against the job requirements to
                  generate your compatibility report.
                </p>

                <button
                  type="submit"
                  className="btn-primary inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-6 py-3"
                >
                  <Sparkles size={17} />
                  Analyze my resume
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Right: Guidance panel */}
        <aside className="space-y-5">

          {/* Premium dark card */}
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#32165C] via-[#25113F] to-[#160D2D] p-6 text-white shadow-lg">
            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-violet-400/20 blur-3xl" />

            <div className="relative">
              <span className="mb-5 grid h-11 w-11 place-items-center rounded-xl border border-white/15 bg-white/10 text-violet-200">
                <WandSparkles size={21} />
              </span>

              <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-200">
                Your next career move
              </p>

              <h3 className="mt-3 text-xl font-extrabold leading-snug">
                Make every application count.
              </h3>

              <p className="mt-3 text-sm leading-6 text-white/65">
                Understand what employers are looking for and discover where
                your resume can become stronger.
              </p>

              <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-violet-200">
                <Target size={16} />
                Smarter applications start here
              </div>
            </div>
          </section>

          {/* What Viora checks */}
          <section className="card space-y-5 rounded-2xl p-6">
            <div>
              <div className="flex items-center gap-2">
                <Target size={17} className="text-brand" />
                <h3 className="font-extrabold text-ink">
                  What Viora analyzes
                </h3>
              </div>
              <p className="mt-1 text-xs text-muted">
                Your resume is evaluated across key areas.
              </p>
            </div>

            <div className="space-y-4">
              {[
                { title: 'Skills matching', detail: 'Relevant technical and professional skills' },
                { title: 'Keyword matching', detail: 'Important terms from the job description' },
                { title: 'Experience', detail: 'Your experience against role requirements' },
                { title: 'Education', detail: 'Academic qualifications and requirements' },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand-tint text-brand">
                    <CheckCircle2 size={15} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-5 text-muted">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Tips */}
          <section className="card rounded-2xl border-success/15 bg-success/5 p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-success" />
              <h3 className="text-sm font-extrabold text-ink">
                Get a better analysis
              </h3>
            </div>

            <p className="mt-2 text-xs leading-5 text-muted">
              Paste the complete job description rather than only the skills
              section. Include responsibilities, qualifications, and preferred
              experience for a more meaningful comparison.
            </p>
          </section>

          {/* History link */}
          <Link
            to="/history"
            className="flex items-center justify-between rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold text-muted transition-colors hover:border-brand/30 hover:text-brand"
          >
            View previous analyses
            <ArrowRight size={16} />
          </Link>

        </aside>
      </div>
    </div>
  )
}
