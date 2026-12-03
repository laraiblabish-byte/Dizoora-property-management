import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { DEMO_ACCOUNTS, ROLE_HOME_ROUTES, ROLE_LABELS } from '../data/mockUsers'
import { Logo } from '../components/Logo'
import { ThemeToggle } from '../components/ThemeToggle'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginPage() {
  const { isAuthenticated, user, signIn } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [forgotNotice, setForgotNotice] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated && user) {
    return <Navigate to={ROLE_HOME_ROUTES[user.role]} replace />
  }

  const validate = () => {
    const errors = {}
    if (!email.trim()) {
      errors.email = 'Email address is required.'
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Enter a valid email address.'
    }

    if (!password) {
      errors.password = 'Password is required.'
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setForgotNotice(false)

    if (!validate()) return

    setSubmitting(true)
    try {
      const signedInUser = await signIn({ email, password, rememberMe })
      navigate(ROLE_HOME_ROUTES[signedInUser.role], { replace: true })
    } catch (err) {
      setFormError(err.message || 'Unable to sign in.')
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemoAccount = (account) => {
    setEmail(account.email)
    setPassword(account.password)
    setFieldErrors({})
    setFormError('')
    setForgotNotice(false)
  }

  return (
    <div className="relative min-h-screen bg-[#F5F7FB] text-[#172033] transition-colors duration-200 lg:grid lg:grid-cols-12 dark:bg-[#1A182B] dark:text-[#F1F0F9]">
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[3px] overflow-hidden">
        <div className="dz-color-line h-full w-full" />
      </div>
      {/* Left Brand Panel (Desktop) */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-[#353254] bg-[#161426] p-10 text-[#F1F0F9] lg:col-span-5 lg:flex">
        {/* Subtle Theme-Matched Ambient Glows */}
        <div className="pointer-events-none absolute -top-24 -left-20 h-72 w-72 rounded-full bg-[#7C5DFA]/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 -bottom-24 h-72 w-72 rounded-full bg-[#20E370]/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 top-1/3 h-56 w-56 rounded-full border border-[#353254]/60" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-2.5 rounded-xl border border-[#353254] bg-[#24223B]/90 px-3.5 py-2 shadow-sm">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7C5DFA] font-display text-sm font-bold text-white shadow-sm shadow-[#7C5DFA]/30">
              D
            </div>
            <span className="font-display text-base font-bold tracking-tight">
              Dizoora
            </span>
          </div>
          <span className="rounded-full border border-[#20E370]/35 bg-[#20E370]/10 px-3 py-1 text-[11px] font-semibold text-[#20E370]">
            Enterprise SaaS
          </span>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-[#E84393]">
              Smart Property. Seamless Management.
            </p>
            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-[#F1F0F9] xl:text-4xl">
              Commercial-grade property &amp; maintenance operations.
            </h1>
            <p className="text-sm leading-relaxed text-[#9A96B8]">
              Unified visibility for property owners, maintenance companies, and
              field technicians—engineered for desktop and mobile.
            </p>
          </div>

          <div className="space-y-3">
            <div className="rounded-2xl border border-[#353254] bg-[#24223B]/90 p-4 transition-colors hover:border-[#7C5DFA]/50">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#7C5DFA]/20 text-[#A58EFF]">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#F1F0F9]">
                      Live Portfolio Pulse
                    </p>
                    <p className="text-[11px] text-[#9A96B8]">
                      Multi-property tracking · Marla &amp; Kanal
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#20E370]/15 px-2.5 py-1 text-[11px] font-semibold text-[#20E370]">
                  <TrendingUp className="h-3 w-3" />
                  98.4% SLA
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#353254] bg-[#24223B]/70 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A96B8]">
                  Financials
                </p>
                <p className="mt-1 text-xs font-semibold text-[#F1F0F9]">
                  Rent, Bills &amp; Receipts
                </p>
              </div>
              <div className="rounded-xl border border-[#353254] bg-[#24223B]/70 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A96B8]">
                  Access Control
                </p>
                <p className="mt-1 text-xs font-semibold text-[#F1F0F9]">
                  4 Role Workspaces
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-[#9A96B8]">
          <ShieldCheck className="h-4 w-4 text-[#20E370]" />
          <span>Role-isolated workspaces · Twilight Dark &amp; Light themes</span>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="relative flex min-h-screen flex-col justify-center overflow-hidden px-4 py-10 sm:px-6 lg:col-span-7 lg:px-12">
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#7C5DFA]/10 blur-3xl dark:bg-[#7C5DFA]/15" />
        <div className="pointer-events-none absolute -bottom-24 left-0 h-64 w-64 rounded-full bg-[#20E370]/10 blur-3xl" />

        <div className="absolute top-4 right-4 z-10 sm:top-6 sm:right-6">
          <ThemeToggle />
        </div>

        <div className="dz-page-enter relative z-10 mx-auto w-full max-w-md">
          <div className="mb-6 flex flex-col items-start">
            <Logo showTagline />
          </div>

          <div className="dz-card relative overflow-hidden rounded-2xl p-6 shadow-xl sm:p-8">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#7C5DFA] via-[#625CEB] to-[#20E370]" />

            <div className="mb-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C5DFA] dark:text-[#20E370]">
                Welcome Back
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#172033] dark:text-[#F1F0F9]">
                Sign in to Dizoora
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-[#9A96B8]">
                Enter your credentials to access your role workspace.
              </p>
            </div>

            {formError && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{formError}</span>
              </div>
            )}

            {forgotNotice && (
              <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#625CEB]/30 bg-[#625CEB]/10 p-3 text-xs text-[#172033] dark:text-[#E8ECF8]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#625CEB] dark:text-[#20BFAF]" />
                <span>
                  Contact your Dizoora administrator to reset your password, or select a
                  quick sign-in account below.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#E8ECF8]"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-[#929DBB]" />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({ ...prev, email: '' }))
                      }
                    }}
                    placeholder="name@company.com"
                    className={`w-full rounded-xl border bg-[#F5F7FB] py-2.5 pr-3.5 pl-10 text-sm text-[#172033] transition-colors placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 dark:bg-[#101631] dark:text-[#E8ECF8] dark:placeholder:text-[#929DBB]/60 dark:focus:bg-[#101631] ${
                      fieldErrors.email
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-[#E5EAF2] focus:border-[#625CEB] focus:ring-[#625CEB]/20 dark:border-[#354064] dark:focus:border-[#625CEB]'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1 text-xs font-medium text-rose-500">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#E8ECF8]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-[#929DBB]" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({ ...prev, password: '' }))
                      }
                    }}
                    placeholder="Enter your password"
                    className={`w-full rounded-xl border bg-[#F5F7FB] py-2.5 pr-10 pl-10 text-sm text-[#172033] transition-colors placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 dark:bg-[#101631] dark:text-[#E8ECF8] dark:placeholder:text-[#929DBB]/60 dark:focus:bg-[#101631] ${
                      fieldErrors.password
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-[#E5EAF2] focus:border-[#625CEB] focus:ring-[#625CEB]/20 dark:border-[#354064] dark:focus:border-[#625CEB]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 dark:text-[#929DBB] dark:hover:bg-[#303B60] dark:hover:text-[#E8ECF8]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs font-medium text-rose-500">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-[#929DBB]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#625CEB] focus:ring-[#625CEB] dark:border-[#354064] dark:bg-[#101631]"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={() => setForgotNotice(true)}
                  className="text-xs font-semibold text-[#625CEB] hover:text-[#534DD9] dark:text-[#20BFAF] dark:hover:text-[#34D4C4]"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7C5DFA] to-[#625CEB] px-4 py-3 text-sm font-semibold text-white shadow-md shadow-[#7C5DFA]/25 transition-all hover:from-[#6E4EEB] hover:to-[#534DD9] active:scale-[0.99] disabled:opacity-60"
              >
                <span>{submitting ? 'Signing in...' : 'Sign in'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Sign-In Helper */}
            <div className="mt-6 border-t border-[#E5EAF2] pt-4 dark:border-[#354064]">
              <div className="mb-2.5 flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#929DBB]">
                  Quick Sign-In Accounts
                </p>
                <span className="text-[10px] font-semibold text-[#625CEB] dark:text-[#20BFAF]">
                  Tap to autofill
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {DEMO_ACCOUNTS.map((acct) => (
                  <button
                    key={acct.id}
                    type="button"
                    onClick={() => fillDemoAccount(acct)}
                    className="dz-elevated group flex flex-col items-start rounded-xl px-3 py-2 text-left transition-all hover:border-[#625CEB]"
                  >
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-[#172033] dark:text-[#E8ECF8]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#20BFAF]" />
                      {ROLE_LABELS[acct.role]}
                    </span>
                    <span className="mt-0.5 w-full truncate text-[10px] text-slate-500 dark:text-[#929DBB]">
                      {acct.email}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
