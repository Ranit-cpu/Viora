import { forwardRef, useState, type InputHTMLAttributes } from 'react'
import { Eye, EyeOff } from 'lucide-react'

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> { label: string; error?: string }

export const Field = forwardRef<HTMLInputElement, FieldProps>(({ label, error, id, type, ...rest }, ref) => {
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'
  const inputId = id ?? rest.name
  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <div className="relative">
        <input
          ref={ref} id={inputId} type={isPassword && show ? 'text' : type}
          aria-invalid={!!error} aria-describedby={error ? `${inputId}-err` : undefined}
          className={`input ${isPassword ? 'pr-11' : ''} ${error ? 'border-danger' : ''}`} {...rest}
        />
        {isPassword && (
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-ink">
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <p id={`${inputId}-err`} className="mt-1.5 text-xs text-danger">{error}</p>}
    </div>
  )
})
