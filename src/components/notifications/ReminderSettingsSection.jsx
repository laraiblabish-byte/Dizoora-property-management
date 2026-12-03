import { BellRing, Info, RefreshCw } from 'lucide-react'
import { useNotifications } from '../../context/useNotifications'
import { Button } from '../ui/Button'

const CATEGORY_LIST = [
  { key: 'Overdue', label: 'Overdue Alerts', note: 'Recommended' },
  { key: 'Rent', label: 'Rent Reminders', note: '' },
  { key: 'Bills', label: 'Utility & Property Bills', note: '' },
  { key: 'Maintenance', label: 'Maintenance & Tasks', note: '' },
  { key: 'Payments', label: 'Other Expenses & Payments', note: '' },
]

const TIMING_LIST = [
  { key: 'threeDaysBefore', label: '3 days before due date' },
  { key: 'onDueDate', label: 'On the due date' },
  { key: 'dailyOverdue', label: 'Daily overdue reminders until marked Paid' },
]

export function ReminderSettingsSection() {
  const { settings, updateSettings, runReminderCheck } = useNotifications()

  const toggleCategory = (key) => {
    updateSettings((prev) => ({
      ...prev,
      categories: {
        ...prev.categories,
        [key]: !prev.categories[key],
      },
    }))
  }

  const toggleTiming = (key) => {
    updateSettings((prev) => ({
      ...prev,
      timing: {
        ...prev.timing,
        [key]: !prev.timing[key],
      },
    }))
  }

  return (
    <div className="dz-card space-y-4 rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BellRing className="h-4 w-4 text-[#7C5DFA]" />
          <div>
            <h3 className="font-display text-sm font-bold text-[#172033] dark:text-[#F1F0F9]">
              Automatic Reminder &amp; Notification Preferences
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
              Reminders stop automatically when a payment or task is marked Paid/Completed.
            </p>
          </div>
        </div>
        <Button size="sm" variant="secondary" onClick={() => runReminderCheck(true)}>
          <RefreshCw className="h-3.5 w-3.5" />
          Check Due Dates Now
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="dz-elevated space-y-2.5 rounded-xl p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
            Notification Categories
          </p>
          {CATEGORY_LIST.map((cat) => (
            <label
              key={cat.key}
              className="flex cursor-pointer items-center justify-between gap-2 text-xs"
            >
              <span className="font-medium text-[#172033] dark:text-[#F1F0F9]">
                {cat.label}
                {cat.note && (
                  <span className="ml-1.5 rounded bg-[#20E370]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#20E370]">
                    {cat.note}
                  </span>
                )}
              </span>
              <input
                type="checkbox"
                checked={Boolean(settings.categories[cat.key])}
                onChange={() => toggleCategory(cat.key)}
                className="h-4 w-4 rounded border-slate-300 text-[#7C5DFA] focus:ring-[#7C5DFA]"
              />
            </label>
          ))}
        </div>

        <div className="dz-elevated space-y-2.5 rounded-xl p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
            Reminder Schedule
          </p>
          {TIMING_LIST.map((t) => (
            <label
              key={t.key}
              className="flex cursor-pointer items-center justify-between gap-2 text-xs"
            >
              <span className="font-medium text-[#172033] dark:text-[#F1F0F9]">
                {t.label}
              </span>
              <input
                type="checkbox"
                checked={Boolean(settings.timing[t.key])}
                onChange={() => toggleTiming(t.key)}
                className="h-4 w-4 rounded border-slate-300 text-[#7C5DFA] focus:ring-[#7C5DFA]"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-[#7C5DFA]/25 bg-[#7C5DFA]/10 p-3 text-[11px] text-slate-600 dark:text-[#F1F0F9]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#7C5DFA]" />
        <span>
          <strong>Automatic Reminders:</strong> Active reminder alerts are checked
          automatically while Dizoora is open so you stay updated on upcoming and overdue
          payments.
        </span>
      </div>
    </div>
  )
}

