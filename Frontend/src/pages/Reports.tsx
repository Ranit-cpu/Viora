
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react'

import { useAnalyses } from '../hooks/useAnalyses'
import { ErrorState } from '../components/common/ErrorState'
import { Skeleton } from '../components/common/Skeleton'
import { formatDate, formatScore, scoreTone } from '../utils/format'

type SortOption = 'highest' | 'lowest' | 'newest' | 'oldest'

export default function Reports() {
  const { state, reload } = useAnalyses()
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortOption>('highest')

  const items = state.status === 'ready' ? state.data : []

  const scores = items
    .map((item) => item.match.overallScore)
    .filter((score): score is number => score != null)

  const bestScore = scores.length ? Math.max(...scores) : null
  const averageScore = scores.length
    ? scores.reduce((sum, score) => sum + score, 0) / scores.length
    : null

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()

    return [...items]
      .filter(({ job }) => {
        if (!query) return true

        return (
          job?.title?.toLowerCase().includes(query) ||
          job?.company?.toLowerCase().includes(query)
        )
      })
      .sort((a, b) => {
        switch (sort) {
          case 'highest':
            return (b.match.overallScore ?? -1) - (a.match.overallScore ?? -1)
          case 'lowest':
            return (a.match.overallScore ?? 101) - (b.match.overallScore ?? 101)
          case 'oldest':
            return +new Date(a.match.createdAt) - +new Date(b.match.createdAt)
          default:
            return +new Date(b.match.createdAt) - +new Date(a.match.createdAt)
        }
      })
  }, [items, search, sort])

  return (
    <div className="space-y-7">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.17em] text-brand">
            <Sparkles size={14} />
            Career intelligence
          </p>

          <h2 className="text-3xl font-extrabold tracking-tight text-ink">
            ATS Reports
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
            Review your resume compatibility reports and track how well
            your experience matches different opportunities.
          </p>
        </div>

        <Link
          to="/analyze"
          className="btn-primary inline-flex w-fit items-center gap-2"
        >
          <Sparkles size={16} />
          New analysis
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* Summary cards */}
      {state.status === 'ready' && (
        <div className="grid gap-4 sm:grid-cols-3">

          <div className="card flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold text-muted">Total reports</p>
              <p className="mt-2 text-3xl font-extrabold text-ink">
                {items.length}
              </p>
              <p className="mt-1 text-xs text-muted">Completed analyses</p>
            </div>
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-tint text-brand">
              <FileText size={20} />
            </span>
          </div>

          <div className="card flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold text-muted">Average ATS score</p>
              <p className={`mt-2 text-3xl font-extrabold ${scoreTone(averageScore)}`}>
                {formatScore(averageScore)}
              </p>
              <p className="mt-1 text-xs text-muted">Across scored analyses</p>
            </div>
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-50 text-violet-600">
              <Sparkles size={20} />
            </span>
          </div>

          <div className="card flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold text-muted">Highest ATS score</p>
              <p className={`mt-2 text-3xl font-extrabold ${scoreTone(bestScore)}`}>
                {formatScore(bestScore)}
              </p>
              <p className="mt-1 text-xs text-muted">Your best result</p>
            </div>
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-50 text-amber-600">
              <Trophy size={20} />
            </span>
          </div>

        </div>
      )}

      {/* Search and sorting */}
      <section className="card flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by job title or company..."
            aria-label="Search reports"
            className="input w-full rounded-xl pl-11"
          />
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortOption)}
          aria-label="Sort reports"
          className="input w-full rounded-xl sm:w-48"
        >
          <option value="highest">Highest score</option>
          <option value="lowest">Lowest score</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </section>

      {/* Loading */}
      {state.status === 'loading' && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      )}

      {/* Error */}
      {state.status === 'error' && (
        <ErrorState message={state.message} onRetry={reload} />
      )}

      {/* Reports */}
      {state.status === 'ready' && (
        <section className="space-y-4">

          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-ink">Your reports</h3>
              <p className="mt-1 text-xs text-muted">
                {filtered.length} {filtered.length === 1 ? 'report' : 'reports'} found
              </p>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="card flex flex-col items-center px-6 py-16 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-tint text-brand">
                {items.length === 0 ? <FileText size={24} /> : <Search size={24} />}
              </span>

              <h3 className="mt-5 text-lg font-extrabold text-ink">
                {items.length === 0 ? 'No ATS reports yet' : 'No matching reports'}
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
                {items.length === 0
                  ? 'Start by analyzing your resume against a job description. Your reports will appear here.'
                  : 'Try another job title or company name.'}
              </p>

              {items.length === 0 && (
                <Link to="/analyze" className="btn-primary mt-5">
                  Create your first report
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map(({ match, job }) => {
                const score = match.overallScore

                return (
                  <Link
                    key={match.matchId}
                    to={`/reports/${match.jobId}`}
                    className="card group flex flex-col gap-4 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                        <BriefcaseBusiness size={20} />
                      </span>

                      <div className="min-w-0">
                        <h4 className="truncate font-extrabold text-ink">
                          {job?.title ?? 'Job no longer available'}
                        </h4>

                        <p className="mt-1 text-sm text-muted">
                          {job?.company ?? 'Company not provided'}
                        </p>

                        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                          <CalendarDays size={13} />
                          Analyzed {formatDate(match.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-line pt-4 sm:border-0 sm:pt-0">
                      <div className="sm:text-right">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                          ATS score
                        </p>
                        <p className={`mt-1 text-2xl font-extrabold ${scoreTone(score)}`}>
                          {formatScore(score)}
                        </p>
                      </div>

                      <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-tint text-brand transition-transform group-hover:translate-x-1">
                        <ArrowRight size={17} />
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
