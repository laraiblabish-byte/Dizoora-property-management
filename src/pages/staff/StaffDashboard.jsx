import { useState } from 'react'
import {
  AlertTriangle,
  Bell,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  MapPin,
  Navigation,
  Wrench,
} from 'lucide-react'
import { useRoleWorkspace } from '../../context/useRoleWorkspace'
import { useToast } from '../../context/useToast'
import { useNotifications } from '../../context/useNotifications'
import { StatCard } from '../../components/StatCard'
import { StatusBadge } from '../../components/StatusBadge'
import { StatusTimeline } from '../../components/ui/StatusTimeline'
import { SearchFilterBar } from '../../components/ui/SearchFilterBar'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/States'
import { staffDashboardData } from '../../data/staffData'

export function StaffDashboard() {
  const {
    recentNotifications,
    propertyLocations,
  } = staffDashboardData
  const {
    staffTasks: tasks,
    setStaffTasks: setTasks,
    staffSchedule: todaysSchedule,
    logRoleAudit,
  } = useRoleWorkspace()
  const { showToast } = useToast()
  const { notifications: liveNotifications, markAllRead } = useNotifications()
  const displayedNotifications =
    liveNotifications.length > 0 ? liveNotifications.slice(0, 4) : recentNotifications

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedTask, setSelectedTask] = useState(null)

  const pendingCount = tasks.filter((t) => t.status === 'Pending').length
  const urgentCount = tasks.filter((t) => t.priority === 'Urgent' && t.status !== 'Completed').length
  const completedCount = tasks.filter((t) => t.status === 'Completed').length
  const inProgressCount = tasks.filter((t) => t.status === 'In Progress').length
  const scheduledCount = tasks.filter((t) => t.status === 'Scheduled').length

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.property.toLowerCase().includes(search.toLowerCase())
    const matchesStatus =
      statusFilter === 'all' ||
      t.status.toLowerCase().replace(/\s+/g, '-') === statusFilter
    return matchesSearch && matchesStatus
  })

  const updateTaskStatus = (taskId, nextStatus) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t))
    )
    logRoleAudit('staff', `Updated task ${taskId} to ${nextStatus}`)
    showToast(`Task ${taskId} marked as ${nextStatus}`, 'success')
    setSelectedTask(null)
  }

  return (
    <div className="space-y-5">
      {/* 4 Required Staff Statistics */}
      <section aria-label="Staff Shift Metrics" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Today's Assigned Jobs"
          value={tasks.length}
          subtext="Active route scheduled"
          icon={ClipboardList}
          tone="blue"
          compact
        />
        <StatCard
          label="Pending Jobs"
          value={pendingCount}
          subtext="Awaiting check-in"
          icon={Clock}
          tone="amber"
          compact
        />
        <StatCard
          label="Urgent Tasks"
          value={urgentCount}
          subtext="Immediate SLA attention"
          icon={AlertTriangle}
          tone="rose"
          compact
        />
        <StatCard
          label="Completed Jobs"
          value={17 + completedCount}
          subtext={`${completedCount} completed today`}
          icon={CheckCircle2}
          tone="emerald"
          compact
        />
      </section>

      {/* Work Status & Task Priority Strip */}
      <section className="dz-card rounded-2xl p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
              Work Status &amp; Task Priority
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Current shift breakdown — tap any task below to update status
            </p>
          </div>
          <StatusBadge label="In Progress" />
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="dz-elevated rounded-xl p-3">
            <p className="text-[11px] font-semibold text-teal-600 dark:text-teal-400">
              In Progress
            </p>
            <p className="tabular-nums mt-0.5 font-display text-xl font-bold text-[#172033] dark:text-[#F8FAFC]">
              {inProgressCount}
            </p>
          </div>
          <div className="dz-elevated rounded-xl p-3">
            <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
              Pending
            </p>
            <p className="tabular-nums mt-0.5 font-display text-xl font-bold text-[#172033] dark:text-[#F8FAFC]">
              {pendingCount}
            </p>
          </div>
          <div className="dz-elevated rounded-xl p-3">
            <p className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
              Scheduled
            </p>
            <p className="tabular-nums mt-0.5 font-display text-xl font-bold text-[#172033] dark:text-[#F8FAFC]">
              {scheduledCount}
            </p>
          </div>
          <div className="dz-elevated rounded-xl p-3">
            <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              Completed Today
            </p>
            <p className="tabular-nums mt-0.5 font-display text-xl font-bold text-[#172033] dark:text-[#F8FAFC]">
              {completedCount}
            </p>
          </div>
        </div>
      </section>

      {/* My Assigned Tasks */}
      <section className="dz-card rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-blue-500" />
            <div>
              <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
                My Assigned Tasks
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ordered by task priority &amp; due window
              </p>
            </div>
          </div>
          <SearchFilterBar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search tasks..."
            filters={[
              { label: 'All', value: 'all' },
              { label: 'In Progress', value: 'in-progress' },
              { label: 'Pending', value: 'pending' },
              { label: 'Completed', value: 'completed' },
            ]}
            activeFilter={statusFilter}
            onFilterChange={setStatusFilter}
          />
        </div>

        {filteredTasks.length === 0 ? (
          <EmptyState
            title="No tasks match this filter"
            description="Switch filters or clear the search query to see all assigned jobs."
          />
        ) : (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {filteredTasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => setSelectedTask(task)}
                className="dz-elevated flex w-full flex-col justify-between rounded-xl p-3.5 text-left transition-colors hover:border-blue-400 dark:hover:border-blue-500/50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400">
                        {task.id}
                      </span>
                      <span className="text-[11px] font-medium text-teal-600 dark:text-teal-400">
                        {task.category}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#172033] dark:text-[#F8FAFC]">
                      {task.title}
                    </p>
                  </div>
                  <span className="tabular-nums shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {task.dueTime}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span>{task.property}</span>
                  </p>
                  <div className="flex items-center gap-1.5">
                    <StatusBadge label={task.priority} />
                    <StatusBadge label={task.status} />
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Property Locations, Today's Schedule, Recent Notifications */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
              Property Locations
            </h2>
            <Navigation className="h-4 w-4 text-blue-500" />
          </div>
          <div className="space-y-2.5">
            {propertyLocations.map((loc) => (
              <div key={loc.id} className="dz-elevated rounded-xl p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#172033] dark:text-[#F8FAFC]">
                      {loc.property}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {loc.address}
                    </p>
                  </div>
                  <span className="tabular-nums shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-400">
                    {loc.distance}
                  </span>
                </div>
                <p className="mt-2 text-[11px] font-medium text-teal-600 dark:text-teal-400">
                  {loc.accessNote}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
              Today&apos;s Schedule
            </h2>
            <CalendarDays className="h-4 w-4 text-teal-500" />
          </div>
          <div className="space-y-2.5">
            {todaysSchedule.map((slot) => (
              <div
                key={`${slot.time}-${slot.title}`}
                className="dz-elevated flex items-center justify-between gap-2 rounded-xl p-2.5"
              >
                <div className="min-w-0">
                  <p className="tabular-nums text-[11px] font-bold text-blue-600 dark:text-blue-400">
                    {slot.time}
                  </p>
                  <p className="truncate text-xs font-semibold text-[#172033] dark:text-[#F8FAFC]">
                    {slot.title}
                  </p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {slot.location}
                  </p>
                </div>
                <StatusBadge label={slot.status} />
              </div>
            ))}
          </div>
        </section>

        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
              Recent Notifications
            </h2>
            <div className="flex items-center gap-2">
              {liveNotifications.some((n) => n.unread) && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="text-[11px] font-semibold text-[#7C5DFA] hover:underline dark:text-[#20E370]"
                >
                  Mark all read
                </button>
              )}
              <Bell className="h-4 w-4 text-blue-500" />
            </div>
          </div>
          <div className="divide-y divide-[#E5EAF2] dark:divide-[#354064]">
            {displayedNotifications.map((ntf) => (
              <div key={ntf.id} className="flex gap-2.5 py-2.5 first:pt-0 last:pb-0">
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                    ntf.unread ? 'bg-[#625CEB]' : 'bg-slate-300 dark:bg-[#354064]'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-[#172033] dark:text-[#F8FAFC]">
                      {ntf.title}
                    </p>
                    <span className="shrink-0 text-[10px] text-slate-400">
                      {ntf.createdAt || ntf.time}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {ntf.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Task Status Update Modal */}
      <Modal
        open={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
        title={selectedTask?.title || 'Task Details'}
        subtitle={selectedTask ? `${selectedTask.id} · ${selectedTask.property}` : ''}
        footer={
          selectedTask && (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => updateTaskStatus(selectedTask.id, 'In Progress')}
              >
                Mark In Progress
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => updateTaskStatus(selectedTask.id, 'Completed')}
              >
                Mark Completed
              </Button>
            </>
          )
        }
      >
        {selectedTask && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-2">
              <StatusBadge label={selectedTask.priority} />
              <StatusBadge label={selectedTask.status} />
            </div>
            <p>
              <span className="font-semibold text-[#172033] dark:text-[#F8FAFC]">
                Address:
              </span>{' '}
              {selectedTask.address}
            </p>
            <p>
              <span className="font-semibold text-[#172033] dark:text-[#F8FAFC]">
                Scheduled Window:
              </span>{' '}
              {selectedTask.dueTime}
            </p>
            <StatusTimeline currentStatus={selectedTask.status} />
          </div>
        )}
      </Modal>
    </div>
  )
}
