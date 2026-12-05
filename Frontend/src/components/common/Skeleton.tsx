export const Skeleton = ({ className = '' }: { className?: string }) => (
  <div
    aria-hidden="true"
    className={`animate-pulse rounded-2xl bg-gradient-to-r from-line/50 via-line/80 to-line/50 ${className}`}
  />
)