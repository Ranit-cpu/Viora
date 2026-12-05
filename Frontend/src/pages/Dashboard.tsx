
import { Link } from 'react-router-dom'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowRight,
  ArrowUpRight,
  FileUp,
  FileText,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { useAnalyses } from '../hooks/useAnalyses'
import { ErrorState } from '../components/common/ErrorState'
import { Skeleton } from '../components/common/Skeleton'
import {
  formatDate,
  formatScore,
  scoreTone,
} from '../utils/format'

export default function Dashboard() {
  const { user } = useAuth()
  const { state, reload, hasResume } = useAnalyses()

  const first = user?.name?.split(' ')[0]

  return (
    <div className="space-y-7">

      {/* Welcome section */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.18em] text-brand">
            Your career workspace
          </p>

          <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Welcome back{first ? `, ${first}` : ''}
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
            Your resume intelligence workspace. Track compatibility,
            discover skill gaps, and prepare for your next opportunity.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-brand/15 bg-brand-tint px-3 py-2 text-xs font-bold text-brand">
          <span className="h-2 w-2 rounded-full bg-brand" />
          Viora workspace
        </div>
      </section>

      {/* Quick actions */}
      <section className="grid gap-4 md:grid-cols-2">

        <Link
          to="/resumes"
          className="card group flex items-center justify-between gap-4 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-brand/30 hover:shadow-elevated"
        >
          <div className="flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-tint text-brand transition group-hover:bg-brand group-hover:text-white">
              <FileUp size={21} />
            </span>

            <span>
              <span className="block font-bold text-ink">
                {hasResume ? 'Replace resume' : 'Upload resume'}
              </span>
              <span className="text-sm text-muted">
                Manage your PDF resume
              </span>
            </span>
          </div>

          <ArrowUpRight
            size={19}
            className="text-muted transition group-hover:text-brand"
          />
        </Link>

        <Link
          to="/analyze"
          className="card group flex items-center justify-between gap-4 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-brand/30 hover:shadow-elevated"
        >
          <div className="flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#E8FBF8] text-[#168F86] transition group-hover:bg-[#168F86] group-hover:text-white">
              <Target size={21} />
            </span>

            <span>
              <span className="block font-bold text-ink">
                Analyze a job description
              </span>
              <span className="text-sm text-muted">
                Discover your ATS compatibility
              </span>
            </span>
          </div>

          <ArrowUpRight
            size={19}
            className="text-muted transition group-hover:text-brand"
          />
        </Link>
      </section>

      {/* Loading state */}
      {state.status === 'loading' && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      )}

      {/* Error state */}
      {state.status === 'error' && (
        <ErrorState message={state.message} onRetry={reload} />
      )}

      {/* Dashboard data */}
      {state.status === 'ready' && (() => {
        const items = state.data

        const scores = items
          .map((a) => a.match.overallScore)
          .filter(
            (s): s is number =>
              typeof s === 'number' && Number.isFinite(s)
          )

        const avg = scores.length
          ? scores.reduce((x, y) => x + y, 0) / scores.length
          : null

        const best = scores.length
          ? Math.max(...scores)
          : null

        const trend = [...items]
          .reverse()
          .filter((a) => a.match.overallScore != null)
          .map((a) => ({
            date: formatDate(a.match.createdAt),
            score: a.match.overallScore,
          }))

        return (
          <>
            {/* Statistics */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

              {/* Resumes */}
              <div className="card p-5 transition hover:-translate-y-1 hover:shadow-elevated">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-muted">
                    Resumes on file
                  </p>

                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-tint text-brand">
                    <FileText size={18} />
                  </span>
                </div>

                <p className="mt-4 text-3xl font-extrabold tracking-tight text-ink">
                  {hasResume ? 1 : 0}
                </p>

                <p className="mt-1 text-xs text-muted">
                  Current resume
                </p>
              </div>

              {/* Analyses */}
              <div className="card p-5 transition hover:-translate-y-1 hover:shadow-elevated">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-muted">
                    Total analyses
                  </p>

                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#E8FBF8] text-[#168F86]">
                    <Target size={18} />
                  </span>
                </div>

                <p className="mt-4 text-3xl font-extrabold tracking-tight text-ink">
                  {items.length}
                </p>

                <p className="mt-1 text-xs text-muted">
                  Completed job analyses
                </p>
              </div>

              {/* Average score */}
              <div className="card p-5 transition hover:-translate-y-1 hover:shadow-elevated">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-muted">
                    Average ATS score
                  </p>

                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F0EBFF] text-brand">
                    <TrendingUp size={18} />
                  </span>
                </div>

                <p className={`mt-4 text-3xl font-extrabold tracking-tight ${scoreTone(avg)}`}>
                  {formatScore(avg)}
                </p>

                <p className="mt-1 text-xs text-muted">
                  Across scored analyses
                </p>
              </div>

              {/* Best score */}
              <div className="card p-5 transition hover:-translate-y-1 hover:shadow-elevated">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-muted">
                    Highest ATS score
                  </p>

                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#FFF5E5] text-[#C48A2C]">
                    <Trophy size={18} />
                  </span>
                </div>

                <p className={`mt-4 text-3xl font-extrabold tracking-tight ${scoreTone(best)}`}>
                  {formatScore(best)}
                </p>

                <p className="mt-1 text-xs text-muted">
                  Your best result
                </p>
              </div>

            </section>

            {/* Main dashboard grid */}
            <section className="grid gap-5 xl:grid-cols-12">

              {/* Score trend */}
              <div className="card min-w-0 p-5 sm:p-6 xl:col-span-8">

                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-ink">
                      ATS score trend
                    </h3>

                    <p className="mt-1 text-sm text-muted">
                      Your resume compatibility over time
                    </p>
                  </div>

                  <span className="rounded-full bg-brand-tint px-3 py-1.5 text-xs font-bold text-brand">
                    {scores.length} scored analyses
                  </span>
                </div>

                {trend.length >= 2 ? (
                  <div
                    className="h-[270px] w-full"
                    role="img"
                    aria-label="Line chart showing ATS scores over time"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={trend}
                        margin={{ top: 10, right: 12, left: -15, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient
                            id="vioraScoreGradient"
                            x1="0"
                            y1="0"
                            x2="1"
                            y2="0"
                          >
                            <stop offset="0%" stopColor="#7047EB" />
                            <stop offset="100%" stopColor="#A77BFF" />
                          </linearGradient>
                        </defs>

                        <CartesianGrid
                          vertical={false}
                          stroke="#EAE5F3"
                          strokeDasharray="4 4"
                        />

                        <XAxis
                          dataKey="date"
                          stroke="#777187"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                          dy={10}
                        />

                        <YAxis
                          domain={[0, 100]}
                          stroke="#777187"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                          tickCount={5}
                        />

                        <Tooltip
                          contentStyle={{
                            borderRadius: '12px',
                            border: '1px solid #EAE5F3',
                            boxShadow: '0 8px 24px rgba(41,21,65,0.08)',
                          }}
                          formatter={(value) => [
                            `${value ?? 0}/100`,
                            'ATS score',
                          ]}
                        />

                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke="url(#vioraScoreGradient)"
                          strokeWidth={3}
                          dot={{
                            r: 4,
                            fill: '#7047EB',
                            strokeWidth: 2,
                            stroke: '#FFFFFF',
                          }}
                          activeDot={{
                            r: 7,
                            fill: '#7047EB',
                            stroke: '#FFFFFF',
                            strokeWidth: 3,
                          }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="flex h-[270px] flex-col items-center justify-center rounded-2xl bg-canvas/70 px-6 text-center">
                    <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-brand-tint text-brand">
                      <TrendingUp size={22} />
                    </span>

                    <h4 className="font-bold text-ink">
                      {trend.length === 1
                        ? 'Your first score is recorded'
                        : 'Your score journey starts here'}
                    </h4>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
                      {trend.length === 1
                        ? 'Complete another job analysis to see how your resume compatibility changes over time.'
                        : 'Analyze your resume against a job description to start tracking your ATS performance.'}
                    </p>

                    <Link
                      to="/analyze"
                      className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline"
                    >
                      Start analysis <ArrowRight size={15} />
                    </Link>
                  </div>
                )}
              </div>

              {/* Career insights */}
              <aside className="flex flex-col gap-4 xl:col-span-4">

                <div className="relative flex flex-1 flex-col overflow-hidden rounded-2xl bg-plum p-6 text-white shadow-card">
                  <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-brand/30 blur-3xl" />

                  <div className="relative">
                    <div className="mb-5 flex items-center gap-2">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-[#C5A8FF]">
                        <Sparkles size={19} />
                      </span>

                      <span className="text-sm font-bold">
                        Your next career move
                      </span>
                    </div>

                    <h3 className="text-xl font-extrabold leading-snug">
                      Make every application count.
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-white/70">
                      Compare your resume against specific job descriptions
                      and identify opportunities to improve your compatibility.
                    </p>

                    <Link
                      to="/analyze"
                      className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white transition hover:bg-[#805AF5]"
                    >
                      Analyze a job <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>

                <div className="card p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <Target size={18} className="text-brand" />
                    <h3 className="font-bold text-ink">
                      Quick actions
                    </h3>
                  </div>

                  <div className="space-y-2">
                    <Link
                      to="/resumes"
                      className="flex items-center justify-between rounded-xl bg-canvas px-3 py-3 text-sm font-semibold text-ink transition hover:bg-brand-tint hover:text-brand"
                    >
                      Manage resume
                      <ArrowUpRight size={16} />
                    </Link>

                    <Link
                      to="/history"
                      className="flex items-center justify-between rounded-xl bg-canvas px-3 py-3 text-sm font-semibold text-ink transition hover:bg-brand-tint hover:text-brand"
                    >
                      View analysis history
                      <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </div>

              </aside>
            </section>

            {/* Recent reports */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-ink">
                    Recent reports
                  </h3>

                  <p className="mt-1 text-sm text-muted">
                    Your latest resume and job compatibility analyses
                  </p>
                </div>

                <Link
                  to="/history"
                  className="inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline"
                >
                  View all <ArrowRight size={15} />
                </Link>
              </div>

              {items.length === 0 ? (
                <div className="card px-6 py-12 text-center">
                  <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-brand-tint text-brand">
                    <FileText size={22} />
                  </span>

                  <h4 className="font-bold text-ink">
                    No reports yet
                  </h4>

                  <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
                    {hasResume
                      ? 'Analyze your resume against a job description to generate your first report.'
                      : 'Upload your resume to get started with Viora.'}
                  </p>

                  <Link
                    to={hasResume ? '/analyze' : '/resumes'}
                    className="btn-primary mt-5"
                  >
                    {hasResume ? 'Analyze a job' : 'Upload resume'}
                    <ArrowRight size={16} />
                  </Link>
                </div>
              ) : (
                <div className="card overflow-hidden">
                  <div className="divide-y divide-line/70">
                    {items.slice(0, 5).map(({ match, job }) => (
                      <Link
                        key={match.matchId}
                        to={`/reports/${match.jobId}`}
                        className="group flex items-center justify-between gap-4 p-4 transition hover:bg-brand-tint/40 sm:px-5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand">
                            <FileText size={18} />
                          </span>

                          <span className="min-w-0">
                            <span className="block truncate text-sm font-bold text-ink transition group-hover:text-brand">
                              {job?.title ?? 'Job no longer available'}
                            </span>

                            <span className="mt-1 block truncate text-xs text-muted">
                              {job?.company ?? 'Company not provided'}
                              {' · '}
                              {formatDate(match.createdAt)}
                            </span>
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <span className={`text-lg font-extrabold ${scoreTone(match.overallScore)}`}>
                            {formatScore(match.overallScore)}
                          </span>

                          <ArrowUpRight
                            size={17}
                            className="text-muted transition group-hover:text-brand"
                          />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </section>

          </>
        )
      })()}
    </div>
  )
}