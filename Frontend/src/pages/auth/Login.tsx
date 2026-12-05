import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { AuthShell } from './AuthShell'
import { Field } from '../../components/common/Field'
import { useAuth } from '../../context/AuthContext'
import { toApiError } from '../../utils/errors'

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})
type Values = z.infer<typeof schema>

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/'
  const [formError, setFormError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      await login(values)
      navigate(from, { replace: true })
    } catch (e) {
      const err = toApiError(e)
      setFormError(err.status === 401 || err.status === 403 ? 'Email or password is incorrect.' : err.message)
    }
  })

  return (
    <AuthShell title="Welcome back" subtitle="Log in to see your resumes and reports.">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Field label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <Field label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
        {formError && <p role="alert" className="rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm text-danger">{formError}</p>}
        <button className="btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 size={16} className="animate-spin" />} Log in
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        New to Viora? <Link to="/register" className="font-semibold text-brand hover:underline" onClick={() => toast.dismiss()}>Create an account</Link>
      </p>
    </AuthShell>
  )
}
