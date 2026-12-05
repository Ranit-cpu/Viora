import { AlertTriangle } from 'lucide-react'
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="card flex flex-col items-center rounded-3xl px-6 py-14 text-center">
      <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-danger/10 text-danger"><AlertTriangle size={22} /></span>
      <h2 className="text-lg font-bold">Could not load this</h2>
      <p className="mt-1.5 max-w-md text-muted">{message}</p>
      <button className="btn-ghost mt-5 rounded-xl" onClick={onRetry}>Try again</button>
    </div>
  )
}