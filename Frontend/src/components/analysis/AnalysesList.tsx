import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, FileText, ChevronRight } from 'lucide-react'
import { useAnalyses } from '../../hooks/useAnalyses'
import { EmptyState } from '../common/EmptyState'
import { ErrorState } from '../common/ErrorState'
import { Skeleton } from '../common/Skeleton'
import { formatDate, formatScore, scoreTone } from '../../utils/format'

type Sort = 'newest' | 'oldest' | 'score-desc' | 'score-asc'

export function AnalysesList({ defaultSort, emptyTitle }: { defaultSort: Sort; emptyTitle: string }) {
  const { state, reload, hasResume } = useAnalyses()
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<Sort>(defaultSort)

  const rows = useMemo(() => {
    if (state.status !== 'ready') return []
    const term = q.trim().toLowerCase()
    const filtered = state.data.filter(({ job }) => !term || `${job?.title ?? ''} ${job?.company ?? ''}`.toLowerCase().includes(term))
    const t = (d: string) => +new Date(d)
    return [...filtered].sort((a, b) => {
      switch (sort) {
        case 'oldest': return t(a.match.createdAt) - t(b.match.createdAt)
        case 'score-desc': return (b.match.overallScore ?? -1) - (a.match.overallScore ?? -1)
        case 'score-asc': return (a.match.overallScore ?? 101) - (b.match.overallScore ?? 101)
        default: return t(b.match.createdAt) - t(a.match.createdAt)
      }
    })
  }, [state, q, sort])

  if (state.status === 'loading') return <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20" />)}</div>
  if (state.status === 'error') return <ErrorState message={state.message} onRetry={reload} />
  if (state.data.length === 0) return (
    <EmptyState icon={FileText} title={emptyTitle}>
      {hasResume ? 'Analyze a job description to see your first report.' : 'Upload a resume, then analyze a job description to see your first report.'}
      <div className="mt-5"><Link to={hasResume ? '/analyze' : '/resumes'} className="btn-primary">{hasResume ? 'Analyze a job' : 'Upload resume'}</Link></div>
    </EmptyState>
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search by job title or company</span>
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="input rounded-2xl py-3.5 pl-11"
            placeholder="Search by job title or company"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <label>
          <span className="sr-only">Sort</span>
          <select
            className="input rounded-2xl py-3.5 sm:w-48"
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
          >
            <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
            <option value="score-desc">Highest score</option><option value="score-asc">Lowest score</option>
          </select>
        </label>
      </div>
      {rows.length === 0 ? <p className="py-10 text-center text-muted">No analyses match “{q}”.</p> : (
        <ul className="space-y-3">
          {rows.map(({ match, job }) => (
            <li key={match.matchId}>
              <Link to={`/reports/${match.jobId}`} className="card flex items-center gap-4 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md sm:p-6">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-ink transition-colors group-hover:text-brand">
                    {job?.title ?? 'Job no longer available'}
                  </p>
                  <p className="truncate text-sm text-muted">{job?.company ?? 'Company not provided'} · {formatDate(match.createdAt)}</p>
                </div>
                <span className={`text-xl font-extrabold ${scoreTone(match.overallScore)}`}>{formatScore(match.overallScore)}</span>
                <ChevronRight
                  size={18}
                  className="shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-brand"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}