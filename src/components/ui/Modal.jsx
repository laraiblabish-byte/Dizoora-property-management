import { X, AlertTriangle } from 'lucide-react'
import { Button } from './Button'

export function Modal({ open, onClose, title, subtitle, children, footer }) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="dz-fade-in fixed inset-0 bg-[#101631]/75 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="dz-card dz-scale-in relative z-10 w-full max-w-lg rounded-t-3xl p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-[#172033] dark:text-[#E8ECF8]">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-[#929DBB]">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-[#929DBB] dark:hover:bg-[#303B60] dark:hover:text-[#E8ECF8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto text-sm text-slate-600 dark:text-[#929DBB]">
          {children}
        </div>

        {footer && (
          <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-[#E5EAF2] pt-4 dark:border-[#354064]">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Confirm',
  variant = 'primary',
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={variant}
            size="sm"
            onClick={() => {
              onConfirm()
              onClose()
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
          <AlertTriangle className="h-4 w-4" />
        </div>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-[#929DBB]">
          {message}
        </p>
      </div>
    </Modal>
  )
}
