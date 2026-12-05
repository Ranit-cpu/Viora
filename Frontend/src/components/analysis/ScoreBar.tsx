
import { formatScore, scoreBg, scoreTone } from '../../utils/format'

export function ScoreBar({
  label,
  hint,
  score,
}: {
  label: string
  hint: string
  score: number | null
}) {
  const percentage =
    score == null ? 0 : Math.max(0, Math.min(100, score))

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold text-ink">
          {label}
        </span>

        <span className={`text-sm font-extrabold tabular-nums ${scoreTone(score)}`}>
          {formatScore(score)}
        </span>
      </div>

      <div
        className="h-2.5 overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score == null ? undefined : percentage}
      >
        <div
          className={`h-full rounded-full transition-all duration-700 ${scoreBg(score)}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="text-xs leading-5 text-muted">
        {hint}
      </p>
    </div>
  )
}