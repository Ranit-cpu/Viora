
import { LogOut, UserRound, Mail, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Settings() {
  const { user, logout } = useAuth()

  const rows = [
    {
      label: 'Full name',
      value: user?.name,
      icon: UserRound,
    },
    {
      label: 'Email address',
      value: user?.email,
      icon: Mail,
    },
  ]

  return (
    <div className="max-w-3xl space-y-8">

      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-brand">
          Account preferences
        </p>

        <h2 className="text-3xl font-extrabold tracking-tight text-ink">
          Settings
        </h2>

        <p className="mt-2 text-sm text-muted">
          Manage your Viora account and profile information.
        </p>
      </div>

      <section className="card overflow-hidden rounded-3xl">

        <div className="border-b border-line p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-tint text-brand">
              <UserRound size={21} />
            </div>

            <div>
              <h3 className="font-bold text-ink">Profile information</h3>
              <p className="mt-0.5 text-xs text-muted">
                Your registered account details
              </p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-line">
          {rows.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="flex items-center gap-4 px-6 py-5"
            >
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-canvas text-muted">
                <Icon size={18} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-muted">
                  {label}
                </p>

                <p className="mt-1 truncate text-sm font-bold text-ink">
                  {value ?? 'Not provided by the server'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card rounded-3xl p-6">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand">
            <ShieldCheck size={19} />
          </div>

          <div>
            <h3 className="font-bold text-ink">
              Your account security
            </h3>

            <p className="mt-1 text-sm leading-6 text-muted">
              Your account is protected by Viora authentication.
              Always log out when using a shared device.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-danger/20 bg-danger/5 p-6">
        <h3 className="font-bold text-ink">Sign out</h3>

        <p className="mt-1 text-sm text-muted">
          End your current Viora session on this device.
        </p>

        <button
          className="btn mt-4 border border-danger/20 bg-white text-danger hover:bg-danger/5"
          onClick={logout}
        >
          <LogOut size={16} />
          Log out
        </button>
      </section>

    </div>
  )
}