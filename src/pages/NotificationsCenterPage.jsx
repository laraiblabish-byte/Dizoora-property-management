import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  Clock,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { useNotifications } from '../context/useNotifications'
import { useExpenses } from '../context/useExpenses'
import { SearchFilterBar } from '../components/ui/SearchFilterBar'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/States'
import { ReminderSettingsSection } from '../components/notifications/ReminderSettingsSection'

const CATEGORIES = [
  { label: 'All', value: 'all' },
  { label: 'Overdue', value: 'Overdue' },
  { label: 'Rent', value: 'Rent' },
  { label: 'Bills', value: 'Bills' },
  { label: 'Maintenance', value: 'Maintenance' },
  { label: 'Payments', value: 'Payments' },
]

export function NotificationsCenterPage({ roleLabel }) {
  const {
    notifications,
    unreadCount,
    markAsRead,
    toggleRead,
    markAllRead,
    deleteNotification,
    runReminderCheck,
  } = useNotifications()
  const { expenseProperties } = useExpenses()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [propertyFilter, setPropertyFilter] = useState('all')

  const selectedProp = expenseProperties.find((p) => p.id === propertyFilter)
  const filtered = notifications.filter((n) => {
    const q = search.toLowerCase()
    const matchesSearch =
      n.title.toLowerCase().includes(q) || n.detail.toLowerCase().includes(q)
    const matchesCat = category === 'all' || n.category === category
    const matchesProp =
      propertyFilter === 'all' ||
      n.propertyId === propertyFilter ||
      (selectedProp &&
        `${n.title} ${n.detail}`
          .toLowerCase()
          .includes(selectedProp.name.toLowerCase()))
    return matchesSearch && matchesCat && matchesProp
  })

  return (
    <div className="space-y-4">
      <div className="dz-card rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C5DFA] dark:text-[#20E370]">
              {roleLabel} · Notification Center
            </span>
            <h2 className="mt-0.5 font-display text-base font-bold text-[#172033] sm:text-lg dark:text-[#F1F0F9]">
              Notifications &amp; Automatic Reminders ({unreadCount} unread)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9A96B8]">
              Click any notification to open the linked record. Overdue alerts repeat daily until marked Paid.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => runReminderCheck(true)}>
              <RefreshCw className="h-3.5 w-3.5" />
              Scan Due Dates
            </Button>
            <Button size="sm" onClick={markAllRead}>
              <CheckCheck className="h-3.5 w-3.5" />
              Mark All Read
            </Button>
          </div>
        </div>

        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <SearchFilterBar
              searchValue={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search notifications..."
              filters={CATEGORIES}
              activeFilter={category}
              onFilterChange={setCategory}
            />
          </div>
          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            aria-label="Filter notifications by property"
            className="rounded-xl border border-[#E5EAF2] bg-white px-3 py-2 text-xs font-medium text-[#172033] focus:border-[#7C5DFA] focus:outline-none dark:border-[#353254] dark:bg-[#1A182B] dark:text-[#F1F0F9]"
          >
            <option value="all">All Properties</option>
            {expenseProperties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications found"
            description="No alerts match the current search or category filter."
          />
        ) : (
          <div className="space-y-2.5">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="dz-elevated flex flex-col justify-between gap-3 rounded-xl p-3.5 sm:flex-row sm:items-center"
              >
                <button
                  type="button"
                  onClick={() => {
                    markAsRead(item.id)
                    if (item.targetPath) navigate(item.targetPath)
                  }}
                  className="flex min-w-0 flex-1 items-start gap-3 text-left"
                >
                  <span
                    className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                      item.unread
                        ? 'bg-[#7C5DFA]'
                        : 'bg-slate-300 dark:bg-[#353254]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.urgency === 'overdue' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-500 ring-1 ring-rose-500/30">
                          <AlertTriangle className="h-3 w-3" />
                          Overdue
                        </span>
                      )}
                      {item.urgency === 'due-today' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-500 ring-1 ring-amber-500/30">
                          <Clock className="h-3 w-3" />
                          Due Today
                        </span>
                      )}
                      {item.urgency === 'upcoming' && (
                        <span className="inline-flex items-center rounded-full bg-[#7C5DFA]/15 px-2 py-0.5 text-[10px] font-bold text-[#7C5DFA] ring-1 ring-[#7C5DFA]/30 dark:text-[#A58EFF]">
                          Upcoming
                        </span>
                      )}
                      <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-[#24223B] dark:text-[#9A96B8]">
                        {item.category}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-[#9A96B8]">
                        {item.createdAt}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#172033] sm:text-sm dark:text-[#F1F0F9]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9A96B8]">
                      {item.detail}
                    </p>
                  </div>
                </button>

                <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => toggleRead(item.id)}
                  >
                    {item.unread ? 'Mark Read' : 'Unread'}
                  </Button>
                  <button
                    type="button"
                    onClick={() => deleteNotification(item.id)}
                    aria-label="Delete notification"
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ReminderSettingsSection />
    </div>
  )
}

