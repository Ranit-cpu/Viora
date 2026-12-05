
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  FileText,
  Sparkles,
  X,
  BriefcaseBusiness,
  CalendarDays,
  Target,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { jobService } from '../services/jobService'
import { matchingService } from '../services/matchingService'
import { useCurrentResume } from '../hooks/useCurrentResume'
import { ScoreRing } from '../components/analysis/ScoreRing'
import { ScoreBar } from '../components/analysis/ScoreBar'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorState } from '../components/common/ErrorState'
import { Skeleton } from '../components/common/Skeleton'
import { toApiError } from '../utils/errors'
import { formatDate, formatScore } from '../utils/format'
import type { JobDetail, Match } from '../types/api'

function Chips({
  items,
  tone,
}: {
  items: string[]
  tone: 'ok' | 'miss'
}) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-muted">
        None found.
      </p>
    )
  }

  const Icon = tone === 'ok' ? Check : X

  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
            tone === 'ok'
              ? 'border border-success/10 bg-success/10 text-success'
              : 'border border-danger/10 bg-danger/10 text-danger'
          }`}
        >
          <Icon size={12} strokeWidth={2.5} />
          {item}
        </li>
      ))}
    </ul>
  )
}

function SectionHeading({
  title,
  subtitle,
  count,
}: {
  title: string
  subtitle: string
  count: number
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h3 className="text-lg font-extrabold tracking-tight text-ink">
          {title}
        </h3>
        <p className="mt-1 text-xs text-muted">
          {subtitle}
        </p>
      </div>

      <span className="shrink-0 rounded-full bg-brand-tint px-3 py-1 text-xs font-bold text-brand">
        {count} found
      </span>
    </div>
  )
}

export default function ATSResults() {
  const { jobId } = useParams<{ jobId: string }>()
  const { resume } = useCurrentResume()

  const [data, setData] = useState<{
    match: Match
    job: JobDetail
  } | null>(null)

  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!resume || !jobId) return

    setError(null)
    setData(null)

    try {
      const [match, job] = await Promise.all([
        matchingService.get(resume.id, jobId),
        jobService.get(jobId),
      ])

      setData({ match, job })
    } catch (e) {
      setError(toApiError(e).message)
    }
  }, [resume, jobId])

  useEffect(() => {
    void load()
  }, [load])

  if (!resume) {
    return (
      <EmptyState icon={FileText} title="No resume on file">
        Upload a resume to view your ATS reports.

        <div className="mt-5">
          <Link to="/resumes" className="btn-primary">
            Upload resume
          </Link>
        </div>
      </EmptyState>
    )
  }

  if (error) {
    return <ErrorState message={error} onRetry={load} />
  }

  if (!data) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-52 rounded-3xl" />
        <Skeleton className="h-64 rounded-3xl" />
        <div className="grid gap-5 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-3xl" />
          <Skeleton className="h-72 rounded-3xl" />
        </div>
      </div>
    )
  }

  const { match, job } = data
  const breakdown = match.scoreBreakdown

  const chart = [
    {
      name: 'Skills',
      Matched: match.matchedSkills.length,
      Missing: match.missingSkills.length,
    },
    {
      name: 'Keywords',
      Matched: match.matchedKeywords.length,
      Missing: match.missingKeywords.length,
    },
  ]

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-8">

      {/* Back navigation */}
      <Link
        to="/history"
        className="group inline-flex items-center gap-2 text-sm font-semibold text-muted transition-colors hover:text-brand"
      >
        <span className="grid h-8 w-8 place-items-center rounded-xl border border-line bg-white transition-all group-hover:border-brand/30 group-hover:bg-brand-tint">
          <ArrowLeft size={15} />
        </span>
        Analysis history
      </Link>

      {/* Report overview */}
      <section className="card relative overflow-hidden rounded-3xl border border-brand/10 bg-gradient-to-br from-white via-white to-brand-tint/50 p-6 shadow-sm sm:p-9">

        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-brand/5 blur-3xl" />

        <div className="relative flex flex-col items-center gap-7 sm:flex-row sm:gap-10">

          <div className="shrink-0">
            <ScoreRing score={match.overallScore} />
          </div>

          <div className="min-w-0 flex-1 text-center sm:text-left">

            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand/15 bg-brand-tint px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.15em] text-brand">
              <Sparkles size={13} />
              ATS compatibility report
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              {job.title}
            </h2>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-muted sm:justify-start">
              <span className="inline-flex items-center gap-1.5">
                <BriefcaseBusiness size={14} />
                {job.company ?? 'Company not provided'}
              </span>

              <span className="hidden h-1 w-1 rounded-full bg-line sm:block" />

              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={14} />
                Analyzed {formatDate(match.createdAt)}
              </span>
            </div>

            <div className="mt-5 max-w-2xl rounded-2xl border border-line/70 bg-white/75 p-4">
              <p className="text-sm leading-6 text-muted">
                Your overall ATS compatibility is{' '}
                <strong className="font-extrabold text-ink">
                  {formatScore(match.overallScore)}
                </strong>
                . Review the breakdown below to understand where your resume
                matches the job requirements and where it can improve.
              </p>
            </div>
          </div>

          <div className="hidden shrink-0 self-start rounded-2xl border border-line bg-white p-3 text-brand sm:block">
            <Target size={22} />
          </div>
        </div>
      </section>

      {/* Score breakdown */}
      <section className="card rounded-3xl border border-line/80 p-6 shadow-sm sm:p-8">

        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold tracking-tight text-ink">
              Score breakdown
            </h3>
            <p className="mt-1 text-sm text-muted">
              Understand how your resume performed across different categories.
            </p>
          </div>

          <span className="rounded-full bg-brand-tint px-3 py-1.5 text-xs font-bold text-brand">
            4 evaluation areas
          </span>
        </div>

        <div className="space-y-7">
          <ScoreBar
            label="Skills"
            score={breakdown.skills}
            hint="Required and preferred skills found in your resume."
          />

          <ScoreBar
            label="Keywords"
            score={breakdown.keywords}
            hint="Important terms from the job description that appear in your resume."
          />

          <ScoreBar
            label="Experience"
            score={breakdown.experience}
            hint="Your experience compared with the job requirements."
          />

          <ScoreBar
            label="Education"
            score={breakdown.education}
            hint="Your educational background compared with the job requirements."
          />
        </div>
      </section>

      {/* Skills and keywords */}
      <div className="grid gap-5 lg:grid-cols-2">

        {/* Skills */}
        <section className="card rounded-3xl border border-line/80 p-6 shadow-sm transition-all duration-200 hover:shadow-md sm:p-7">

          <SectionHeading
            title="Skills"
            subtitle="Technical and professional skill compatibility"
            count={match.matchedSkills.length}
          />

          <div className="mt-7 space-y-6">

            <div>
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-ink">
                  <span className="mr-2 inline-block h-2 w-2 rounded-full bg-success" />
                  Found in your resume
                </p>

                <span className="text-xs font-bold tabular-nums text-success">
                  {match.matchedSkills.length}
                </span>
              </div>

              <Chips items={match.matchedSkills} tone="ok" />
            </div>

            <div className="border-t border-line pt-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-ink">
                  <span className="mr-2 inline-block h-2 w-2 rounded-full bg-danger" />
                  Missing skills
                </p>

                <span className="text-xs font-bold tabular-nums text-danger">
                  {match.missingSkills.length}
                </span>
              </div>

              <Chips items={match.missingSkills} tone="miss" />
            </div>
          </div>
        </section>

        {/* Keywords */}
        <section className="card rounded-3xl border border-line/80 p-6 shadow-sm transition-all duration-200 hover:shadow-md sm:p-7">

          <SectionHeading
            title="Keywords"
            subtitle="Important terms from the job description"
            count={match.matchedKeywords.length}
          />

          <div className="mt-7 space-y-6">

            <div>
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-ink">
                  <span className="mr-2 inline-block h-2 w-2 rounded-full bg-success" />
                  Found in your resume
                </p>

                <span className="text-xs font-bold tabular-nums text-success">
                  {match.matchedKeywords.length}
                </span>
              </div>

              <Chips items={match.matchedKeywords} tone="ok" />
            </div>

            <div className="border-t border-line pt-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-ink">
                  <span className="mr-2 inline-block h-2 w-2 rounded-full bg-danger" />
                  Missing keywords
                </p>

                <span className="text-xs font-bold tabular-nums text-danger">
                  {match.missingKeywords.length}
                </span>
              </div>

              <Chips items={match.missingKeywords} tone="miss" />
            </div>
          </div>
        </section>
      </div>

      {/* Matched vs missing chart */}
      {(chart[0].Matched + chart[0].Missing +
        chart[1].Matched + chart[1].Missing) > 0 && (

        <section className="card rounded-3xl border border-line/80 p-6 shadow-sm sm:p-8">

          <div className="mb-6">
            <h3 className="text-lg font-extrabold tracking-tight text-ink">
              Matched vs missing
            </h3>
            <p className="mt-1 text-sm text-muted">
              A visual comparison of your skills and keyword coverage.
            </p>
          </div>

          <div
            className="h-64"
            role="img"
            aria-label="Bar chart comparing matched and missing skills and keywords"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chart}
                layout="vertical"
                margin={{ left: 8, right: 20, top: 8, bottom: 8 }}
                barCategoryGap="35%"
              >
                <CartesianGrid
                  horizontal={false}
                  stroke="#EAE8F1"
                  strokeDasharray="4 4"
                />

                <XAxis
                  type="number"
                  allowDecimals={false}
                  stroke="#77758A"
                  fontSize={12}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#77758A"
                  fontSize={12}
                  width={75}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  cursor={{ fill: '#F8F7FC' }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #EAE8F1',
                    boxShadow: '0 8px 24px rgba(30, 20, 60, 0.08)',
                    fontSize: '12px',
                  }}
                />

                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  wrapperStyle={{
                    fontSize: '12px',
                    paddingTop: '16px',
                  }}
                />

                <Bar
                  dataKey="Matched"
                  stackId="a"
                  fill="#16A36A"
                  radius={[0, 5, 5, 0]}
                  barSize={24}
                />

                <Bar
                  dataKey="Missing"
                  stackId="a"
                  fill="#E45C66"
                  radius={[0, 5, 5, 0]}
                  barSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Next step */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#29134B] via-[#382064] to-[#5735A5] p-6 text-white shadow-lg sm:p-8">

        <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

          <div className="max-w-xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white/90">
              <Sparkles size={13} />
              Your next career move
            </div>

            <h3 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              Make every application count.
            </h3>

            <p className="mt-2 text-sm leading-6 text-white/70">
              Use the missing skills and keywords above to identify areas
              where your resume could better reflect the job requirements.
            </p>
          </div>

          <Link
            to="/analyze"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#382064] shadow-md transition-all hover:-translate-y-0.5 hover:bg-brand-tint"
          >
            Analyze another job
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>

      <p className="px-1 text-center text-xs leading-5 text-muted">
        Viora evaluates resume compatibility based on the available job
        description and extracted resume information. An ATS score is an
        estimate, not a guarantee of selection.
      </p>
    </div>
  )
}