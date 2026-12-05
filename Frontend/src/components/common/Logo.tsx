
import { Link } from 'react-router-dom'

interface LogoProps {
  className?: string
  iconOnly?: boolean
}

export function Logo({
  className = '',
  iconOnly = false,
}: LogoProps) {
  return (
    <Link
      to="/"
      aria-label="Viora home"
      className={`inline-flex items-center shrink-0 ${className}`}
    >
      <img
        src={
          iconOnly
            ? '/brand/viora-icon.svg'
            : '/brand/viora-logo.svg'
        }
        alt="Viora"
        className={
          iconOnly
            ? 'h-9 w-9 object-contain'
            : 'h-11 w-auto max-w-[180px] object-contain'
        }
      />
    </Link>
  )
}
