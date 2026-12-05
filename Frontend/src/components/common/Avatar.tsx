export function initialsOf(nameOrEmail?: string): string {
  if (!nameOrEmail) return '?'
  const base = nameOrEmail.includes('@') ? nameOrEmail.split('@')[0] : nameOrEmail
  const parts = base.split(/[\s._-]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?'
}
export function Avatar({ label, size = 36 }: { label?: string; size?: number }) {
  return (
    <span aria-hidden="true" style={{ width: size, height: size }}
      className="grid shrink-0 place-items-center rounded-full bg-brand-tint text-xs font-bold text-brand">
      {initialsOf(label)}
    </span>
  )
}