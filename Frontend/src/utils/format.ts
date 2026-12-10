export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
export const formatScore = (n: number | null | undefined) => (n == null ? 'Not assessed' : `${Math.round(n)}%`)
/** Presentation colour only; never changes the score. */
export const scoreTone = (n: number | null | undefined) =>
  n == null ? 'text-muted' : n >= 70 ? 'text-success' : n >= 40 ? 'text-warning' : 'text-danger'
export const scoreBg = (n: number | null | undefined) =>
  n == null ? 'bg-line' : n >= 70 ? 'bg-success' : n >= 40 ? 'bg-warning' : 'bg-danger'