import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center rounded-3xl px-6 py-16 text-center">
      <span className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-brand-tint text-brand"><Icon size={24} /></span>
      <h2 className="text-xl font-extrabold tracking-tight text-ink">{title}</h2>
      {children && <div className="mt-1.5 max-w-md text-muted">{children}</div>}
    </div>
  )
}