import { useState } from 'react'
import {
  Activity,
  Award,
  BarChart3,
  Building2,
  CalendarClock,
  Receipt,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react'
import { useRoleWorkspace } from '../../context/useRoleWorkspace'
import { StatCard } from '../../components/StatCard'
import { StatusBadge } from '../../components/StatusBadge'
import { IncomeChart } from '../../components/ui/IncomeChart'
import { DonutRing } from '../../components/ui/DonutRing'
import { SearchFilterBar } from '../../components/ui/SearchFilterBar'
import { DataTable } from '../../components/ui/DataTable'
import { companyDashboardData } from '../../data/companyData'
import { formatPKR } from '../../utils/currency'

export function CompanyDashboard() {
  const {
    summary,
    todaysTasks,
    pendingRequestsList,
    propertyManagementOverview,
    staffPerformance,
    reportsOverview,
    recentActivities,
    maintenanceOverview,
  } = companyDashboardData
  const {
    companyProperties,
    companyOwners,
    companyTenants,
    companyBills,
    companyMaintenance,
    roleAuditLogs,
  } = useRoleWorkspace()
  const totalBillsSum = companyBills.reduce((s, b) => s + b.amount, 0)

  const [reqSearch, setReqSearch] = useState('')
  const [reqPriority, setReqPriority] = useState('all')

  const filteredRequests = pendingRequestsList.filter((r) => {
    const matchesSearch =
      r.issue.toLowerCase().includes(reqSearch.toLowerCase()) ||
      r.property.toLowerCase().includes(reqSearch.toLowerCase()) ||
      r.tenant.toLowerCase().includes(reqSearch.toLowerCase())
    const matchesPriority =
      reqPriority === 'all' || r.priority.toLowerCase() === reqPriority
    return matchesSearch && matchesPriority
  })

  const requestColumns = [
    {
      key: 'id',
      label: 'Ticket',
      render: (row) => (
        <span className="font-bold text-blue-600 dark:text-blue-400">{row.id}</span>
      ),
    },
    {
      key: 'issue',
      label: 'Issue',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-[#F8FAFC]">{row.issue}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{row.property}</p>
        </div>
      ),
    },
    { key: 'tenant', label: 'Tenant' },
    {
      key: 'priority',
      label: 'Priority',
      render: (row) => <StatusBadge label={row.priority} />,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge label={row.status} />,
    },
  ]

  return (
    <div className="space-y-5">
      {/* 6 Required Company Statistics */}
      <section aria-label="Company Key Metrics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard
          label="Managed Properties"
          value={companyProperties.length}
          subtext="3 active zones"
          icon={Building2}
          tone="blue"
          compact
        />
        <StatCard
          label="Total Owners"
          value={companyOwners.length}
          subtext="Active contracts"
          icon={UserCheck}
          tone="teal"
          compact
        />
        <StatCard
          label="Total Tenants"
          value={companyTenants.length}
          subtext="96.5% occupancy"
          icon={Users}
          tone="emerald"
          compact
        />
        <StatCard
          label="Pending Requests"
          value={companyMaintenance.length}
          subtext={`${summary.urgentRequests} urgent SLA`}
          icon={Wrench}
          tone="rose"
          compact
        />
        <StatCard
          label="Today's Tasks"
          value={summary.todaysTasksCount}
          subtext={`${summary.completedTodayCount} completed`}
          icon={CalendarClock}
          tone="amber"
          compact
        />
        <StatCard
          label="Upcoming Bills & Taxes"
          value={formatPKR(totalBillsSum)}
          subtext={`${companyBills.length} scheduled`}
          icon={Receipt}
          tone="blue"
          compact
        />
      </section>

      {/* Maintenance Overview + Category Mix Donut + Reports Overview */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F1F0F9]">
                Maintenance Overview
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
                Weekly resolution rate by trade category
              </p>
            </div>
            <Wrench className="h-4 w-4 text-[#7C5DFA]" />
          </div>

          <div className="space-y-3.5">
            {maintenanceOverview.map((cat) => (
              <div key={cat.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#172033] dark:text-[#F1F0F9]">
                    {cat.label}
                  </span>
                  <span className="tabular-nums text-slate-500 dark:text-[#9A96B8]">
                    {cat.open} open · {cat.resolvedThisWeek} resolved
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#2E2B4A]">
                  <div
                    className="h-full rounded-full bg-[#20E370]"
                    style={{ width: `${cat.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-3">
          <div className="mb-3">
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F1F0F9]">
              SLA Mix
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
              Ticket distribution
            </p>
          </div>
          <DonutRing
            centerValue="98%"
            centerLabel="On-Time"
            segments={[
              { label: 'Plumbing', pct: 35, color: '#20E370' },
              { label: 'HVAC', pct: 28, color: '#F5B731' },
              { label: 'Electrical', pct: 22, color: '#E84393' },
              { label: 'Exterior', pct: 15, color: '#7C5DFA' },
            ]}
          />
        </section>

        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
                Reports Overview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monthly completed work orders (6-month volume)
              </p>
            </div>
            <BarChart3 className="h-4 w-4 text-teal-500" />
          </div>
          <IncomeChart
            data={reportsOverview}
            primaryLabel="Completed Jobs"
          />
        </section>
      </div>

      {/* Pending Requests Table */}
      <section className="dz-card rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
              Pending Requests
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Incoming tenant &amp; property maintenance tickets
            </p>
          </div>
          <SearchFilterBar
            searchValue={reqSearch}
            onSearchChange={setReqSearch}
            searchPlaceholder="Search tickets..."
            filters={[
              { label: 'All', value: 'all' },
              { label: 'Urgent', value: 'urgent' },
              { label: 'High', value: 'high' },
              { label: 'Normal', value: 'normal' },
            ]}
            activeFilter={reqPriority}
            onFilterChange={setReqPriority}
          />
        </div>
        <DataTable columns={requestColumns} data={filteredRequests} />
      </section>

      {/* Property Management Overview + Staff Performance */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
              Property Management Overview
            </h2>
            <Building2 className="h-4 w-4 text-blue-500" />
          </div>
          <div className="space-y-2.5">
            {propertyManagementOverview.map((zone) => (
              <div key={zone.zone} className="dz-elevated rounded-xl p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#172033] dark:text-[#F8FAFC]">
                    {zone.zone}
                  </p>
                  <span className="tabular-nums text-xs font-bold text-teal-600 dark:text-teal-400">
                    {zone.occupancy}% Occ.
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {zone.properties} properties · {zone.openTickets} active tickets
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
              Staff Performance
            </h2>
            <Award className="h-4 w-4 text-amber-500" />
          </div>
          <div className="space-y-2.5">
            {staffPerformance.map((member) => (
              <div
                key={member.name}
                className="dz-elevated flex items-center justify-between gap-3 rounded-xl p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#172033] dark:text-[#F8FAFC]">
                    {member.name}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {member.role}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="tabular-nums text-xs font-bold text-blue-600 dark:text-blue-400">
                    {member.completed} jobs
                  </p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                    {member.sla} SLA
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Upcoming Tasks, Upcoming Bills & Recent Activities */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
              Upcoming Tasks
            </h2>
            <CalendarClock className="h-4 w-4 text-blue-500" />
          </div>
          <div className="space-y-2.5">
            {todaysTasks.map((task) => (
              <div key={task.id} className="dz-elevated rounded-xl p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-[#172033] dark:text-[#F8FAFC]">
                    {task.title}
                  </p>
                  <StatusBadge label={task.status} />
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {task.property} · {task.assignee} · {task.timeWindow}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
              Bills &amp; Taxes
            </h2>
            <Receipt className="h-4 w-4 text-amber-500" />
          </div>
          <div className="space-y-2.5">
            {companyBills.slice(0, 3).map((item) => (
              <div key={item.id} className="dz-elevated rounded-xl p-3">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge label={item.status} />
                  <span className="tabular-nums text-xs font-bold text-[#172033] dark:text-[#F8FAFC]">
                    {formatPKR(item.amount)}
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-semibold text-[#172033] dark:text-[#F8FAFC]">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Due {item.dueDate}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
              Recent Activities
            </h2>
            <Activity className="h-4 w-4 text-teal-500" />
          </div>
          <div className="divide-y divide-[#E5EAF2] dark:divide-[#354064]">
            {[
              ...roleAuditLogs
                .filter((l) => l.role === 'company')
                .map((l) => ({
                  id: l.id,
                  actor: 'Company Admin',
                  action: l.action,
                  target: 'Operations',
                  time: l.time,
                })),
              ...recentActivities,
            ]
              .slice(0, 4)
              .map((act) => (
              <div key={act.id} className="py-2.5 first:pt-0 last:pb-0">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-[#172033] dark:text-[#F8FAFC]">
                    {act.actor}
                  </span>{' '}
                  {act.action}
                </p>
                <div className="mt-1 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-blue-600 dark:text-blue-400">
                    {act.target}
                  </span>
                  <span className="text-slate-400">{act.time}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
