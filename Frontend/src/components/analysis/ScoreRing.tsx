
import { scoreTone } from '../../utils/format'

export function ScoreRing({
  score,
  size = 160,
}: {
  score: number | null
  size?: number
}) {
  const r = 52
  const c = 2 * Math.PI * r
  const pct = score == null ? 0 : Math.max(0, Math.min(100, score))

  const stroke =
    score == null
      ? '#EAE8F1'
      : score >= 70
        ? '#16A36A'
        : score >= 40
          ? '#E8A23A'
          : '#E45C66'

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={
        score == null
          ? 'ATS score unavailable'
          : `ATS score ${Math.round(pct)} out of 100`
      }
    >
      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        className="-rotate-90"
      >
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="#EAE8F1"
          strokeWidth="9"
        />

        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={stroke}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          style={{ transition: 'stroke-dashoffset .8s ease' }}
        />
      </svg>

      <div className="absolute inset-0 grid content-center justify-items-center text-center">
        <span className={`text-4xl font-extrabold tracking-tight ${scoreTone(score)}`}>
          {score == null ? '–' : Math.round(pct)}
        </span>

        <span className="mt-1 text-xs font-medium text-muted">
          {score == null ? 'Score unavailable' : 'out of 100'}
        </span>
      </div>
    </div>
  )
}