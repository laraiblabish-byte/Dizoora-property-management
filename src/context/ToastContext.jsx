import { useCallback, useState } from 'react'
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react'
import { ToastContext } from './useToast'

const TONE_STYLES = {
  success:
    'border-emerald-500/40 bg-emerald-50 text-emerald-900 dark:bg-[#24223B] dark:text-[#F1F0F9] dark:border-[#20E370]/45',
  error:
    'border-rose-500/40 bg-rose-50 text-rose-900 dark:bg-[#24223B] dark:text-[#F1F0F9] dark:border-rose-500/50',
  info: 'border-[#7C5DFA]/40 bg-white text-[#172033] dark:bg-[#24223B] dark:text-[#F1F0F9] dark:border-[#7C5DFA]/50',
}

const ICON_MAP = {
  success: { Icon: CheckCircle2, color: 'text-emerald-600 dark:text-[#20E370]' },
  error: { Icon: AlertCircle, color: 'text-rose-600 dark:text-rose-400' },
  info: { Icon: Info, color: 'text-[#7C5DFA] dark:text-[#A58EFF]' },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    (message, tone = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }])
      setTimeout(() => {
        dismissToast(id)
      }, 3200)
    },
    [dismissToast]
  )

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Toast Stack */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-3 bottom-24 z-50 flex w-full max-w-xs flex-col gap-2 sm:right-5 sm:bottom-24"
      >
        {toasts.map((toast) => {
          const { Icon, color } = ICON_MAP[toast.tone] || ICON_MAP.info
          return (
            <div
              key={toast.id}
              className={`dz-slide-up pointer-events-auto flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold shadow-xl ${
                TONE_STYLES[toast.tone] || TONE_STYLES.info
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`h-4 w-4 shrink-0 ${color}`} />
                <span>{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="rounded p-0.5 opacity-60 hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

