
import type { ReactNode } from 'react'
import { Logo } from '../../components/common/Logo'

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-canvas px-4 py-12">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-brand/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-brand-soft/20 blur-3xl" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        <div className="card rounded-3xl p-7 shadow-xl sm:p-9">
          <div className="mb-7">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-brand">
              Welcome to Viora
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted">
              {subtitle}
            </p>
          </div>

          {children}
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          Intelligent resume analysis. Better career decisions.
        </p>
      </div>
    </main>
  )
}