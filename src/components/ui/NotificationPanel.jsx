import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  Clock,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react'
import { useNotifications } from '../../context/useNotifications'

const URGENCY_BADGE = {
  overdue: 'bg-rose-500/15 text-rose-500 ring-rose-500/30',
  'due-today': 'bg-amber-500/15 text-amber-500 ring-amber-500/30',
  upcoming: 'bg-[#7C5DFA]/15 text-[#7C5DFA] dark:text-[#A58EFF] ring-[#7C5DFA]/30',
}

export function NotificationPanel({ open, onClose }) {
  const {
    notifications,
    markAsRead,
    markAllRead,
    deleteNotification,
    addCustomReminder,
    runReminderCheck,
  } = useNotifications()
  const navigate = useNavigate()

  const [reminderText, setReminderText] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')

  if (!open) return null

  const categories = ['All', 'Overdue', 'Rent', 'Bills', 'Maintenance', 'Payments']
  const filtered = notifications.filter(
    (n) => activeCategory === 'All' || n.category === activeCategory
  )

  const handleAdd = (e) => {
    e.preventDefault()
    if (!reminderText.trim()) return
    addCustomReminder(reminderText.trim(), 'Bills')
    setReminderText('')
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="dz-fade-in fixed inset-0 bg-[#101631]/65 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div className="dz-card dz-slide-left relative z-10 flex h-full w-full max-w-sm flex-col border-l shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5EAF2] px-4 py-3.5 dark:border-[#353254]">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#7C5DFA]" />
            <h3 className="font-display text-sm font-bold text-[#172033] dark:text-[#F1F0F9]">
              Notifications &amp; Reminders
            </h3>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => runReminderCheck(true)}
              title="Run reminder check now"
              aria-label="Run reminder check now"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#7C5DFA] dark:text-[#9A96B8] dark:hover:bg-[#2E2B4A] dark:hover:text-[#20E370]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#7C5DFA] hover:bg-[#7C5DFA]/10 dark:text-[#20E370] dark:hover:bg-[#20E370]/10"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-[#9A96B8] dark:hover:bg-[#2E2B4A] dark:hover:text-[#F1F0F9]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex gap-1 overflow-x-auto border-b border-[#E5EAF2] px-3 py-2 dark:border-[#353254]">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                activeCategory === cat
                  ? 'bg-[#7C5DFA] text-white'
                  : 'bg-slate-100 text-slate-600 dark:bg-[#2E2B4A] dark:text-[#9A96B8]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Quick Reminder Form */}
        <form
          onSubmit={handleAdd}
          className="flex gap-2 border-b border-[#E5EAF2] p-3 dark:border-[#353254]"
        >
          <input
            type="text"
            value={reminderText}
            onChange={(e) => setReminderText(e.target.value)}
            placeholder="Add quick reminder..."
            className="flex-1 rounded-xl border border-[#E5EAF2] bg-[#F5F7FB] px-3 py-1.5 text-xs text-[#172033] placeholder:text-slate-400 focus:border-[#7C5DFA] focus:outline-none dark:border-[#353254] dark:bg-[#1A182B] dark:text-[#F1F0F9]"
          />
          <button
            type="submit"
            aria-label="Add reminder"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#7C5DFA] text-white hover:bg-[#6A4CE8]"
          >
            <Plus className="h-4 w-4" />
          </button>
        </form>

        <div className="flex-1 divide-y divide-[#E5EAF2] overflow-y-auto p-3 dark:divide-[#353254]">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500 dark:text-[#9A96B8]">
              No notifications in this category.
            </p>
          ) : (
            filtered.map((item) => (
              <div key={item.id} className="flex items-start gap-2.5 py-3 first:pt-1">
                <button
                  type="button"
                  onClick={() => {
                    markAsRead(item.id)
                    if (item.targetPath) {
                      navigate(item.targetPath)
                      onClose()
                    }
                  }}
                  className="flex min-w-0 flex-1 gap-2.5 text-left transition-opacity hover:opacity-90"
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      item.unread
                        ? 'bg-[#7C5DFA]'
                        : 'bg-slate-300 dark:bg-[#353254]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.urgency === 'overdue' && (
                        <span className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold ring-1 ${URGENCY_BADGE.overdue}`}>
                          <AlertTriangle className="h-2.5 w-2.5" />
                          Overdue
                        </span>
                      )}
                      {item.urgency === 'due-today' && (
                        <span className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold ring-1 ${URGENCY_BADGE['due-today']}`}>
                          <Clock className="h-2.5 w-2.5" />
                          Due Today
                        </span>
                      )}
                      {item.urgency === 'upcoming' && (
                        <span className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[9px] font-bold ring-1 ${URGENCY_BADGE.upcoming}`}>
                          Upcoming
                        </span>
                      )}
                      <span className="text-[10px] font-medium text-slate-400 dark:text-[#9A96B8]">
                        {item.category}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#172033] dark:text-[#F1F0F9]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#9A96B8]">
                      {item.detail}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400 dark:text-[#9A96B8]">
                      {item.createdAt}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => deleteNotification(item.id)}
                  aria-label="Delete notification"
                  className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/15"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
