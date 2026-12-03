import { useState } from 'react'
import {
  Activity,
  ArrowUpRight,
  Banknote,
  Bell,
  Building2,
  CheckCircle2,
  DoorOpen,
  MapPin,
  Receipt,
  Wrench,
} from 'lucide-react'
import { useRoleWorkspace } from '../../context/useRoleWorkspace'
import { usePayments } from '../../context/usePayments'
import { useExpenses } from '../../context/useExpenses'
import { useNotifications } from '../../context/useNotifications'
import { StatCard } from '../../components/StatCard'
import { StatusBadge } from '../../components/StatusBadge'
import { IncomeChart } from '../../components/ui/IncomeChart'
import { DonutRing } from '../../components/ui/DonutRing'
import { SearchFilterBar } from '../../components/ui/SearchFilterBar'
import { DataTable } from '../../components/ui/DataTable'
import { ReceiptModal } from '../../components/payments/ReceiptModal'
import { ownerDashboardData } from '../../data/ownerData'
import { formatPKR } from '../../utils/currency'

export function OwnerDashboard() {
  const {
    summary,
    rentalIncomeChart,
    recentNotifications,
    recentActivities,
  } = ownerDashboardData
  const { notifications: liveNotifications, markAllRead } = useNotifications()
  const displayedNotifications =
    liveNotifications.length > 0 ? liveNotifications.slice(0, 4) : recentNotifications
  const {
    ownerProperties: propertyOverview,
    ownerBills: pendingBills,
    ownerMaintenance: maintenanceUpdates,
    roleAuditLogs,
  } = useRoleWorkspace()
  const { payments: allOwnerPayments } = usePayments()
  const { assignedPropertyIds, allProperties } = useExpenses()
  const ownerPayments = assignedPropertyIds
    ? allOwnerPayments.filter((p) => {
        const pid =
          p.propertyId ||
          allProperties.find((prop) => prop.name === p.propertyName)?.id ||
          ''
        return pid && assignedPropertyIds.has(pid)
      })
    : allOwnerPayments
  const [selectedReceipt, setSelectedReceipt] = useState(null)

  const occupiedCount = propertyOverview.filter((p) => p.status === 'Occupied').length
  const vacantCount = propertyOverview.length - occupiedCount
  const totalMonthlyRent = propertyOverview.reduce((s, p) => s + p.monthlyRent, 0)
  const pendingBillsSum = pendingBills
    .filter((b) => b.status !== 'Paid')
    .reduce((s, b) => s + b.amount, 0)

  const [propSearch, setPropSearch] = useState('')
  const [propFilter, setPropFilter] = useState('all')

  const filteredProperties = propertyOverview.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(propSearch.toLowerCase()) ||
      p.location.toLowerCase().includes(propSearch.toLowerCase())
    const matchesFilter =
      propFilter === 'all' ||
      (propFilter === 'occupied' && p.status === 'Occupied') ||
      (propFilter === 'vacant' && p.status !== 'Occupied')
    return matchesSearch && matchesFilter
  })

  const propertyColumns = [
    {
      key: 'name',
      label: 'Property',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-[#F8FAFC]">{row.name}</p>
          <p className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
            <MapPin className="h-3 w-3 shrink-0" />
            {row.location}
          </p>
        </div>
      ),
    },
    { key: 'areaSize', label: 'Area (Marla / Kanal)' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge label={row.status} />,
    },
    {
      key: 'monthlyRent',
      label: 'Monthly Rent',
      align: 'right',
      render: (row) => (
        <span className="tabular-nums font-semibold">
          {formatPKR(row.monthlyRent)}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      {/* 6 Required Owner Statistics */}
      <section aria-label="Owner Key Metrics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard
          label="Total Properties"
          value={propertyOverview.length}
          subtext={`${Math.round((occupiedCount / Math.max(propertyOverview.length, 1)) * 100)}% occupancy`}
          icon={Building2}
          tone="blue"
          compact
        />
        <StatCard
          label="Occupied Properties"
          value={occupiedCount}
          subtext="Active leases"
          icon={CheckCircle2}
          tone="emerald"
          compact
        />
        <StatCard
          label="Vacant Properties"
          value={vacantCount}
          subtext="Ready to lease"
          icon={DoorOpen}
          tone="amber"
          compact
        />
        <StatCard
          label="Monthly Rental Income"
          value={formatPKR(totalMonthlyRent)}
          subtext={`${formatPKR(summary.rentCollected)} collected`}
          icon={Banknote}
          tone="teal"
          compact
        />
        <StatCard
          label="Pending Bills"
          value={formatPKR(pendingBillsSum)}
          subtext={`${pendingBills.filter((b) => b.status !== 'Paid').length} invoices due`}
          icon={Receipt}
          tone="rose"
          compact
        />
        <StatCard
          label="Maintenance Updates"
          value={maintenanceUpdates.length}
          subtext={`${maintenanceUpdates.filter((m) => m.status === 'In Progress').length} in progress`}
          icon={Wrench}
          tone="blue"
          compact
        />
      </section>

      {/* Rental Income Chart + Portfolio Occupancy Donut + Upcoming Payments */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F1F0F9]">
                Rental Income Chart
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
                6-month collected rent (PKR)
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-[#20E370]/15 dark:text-[#20E370]">
              <ArrowUpRight className="h-3.5 w-3.5" />
              +8.4%
            </span>
          </div>
          <IncomeChart data={rentalIncomeChart} />
        </section>

        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-3">
          <div className="mb-3">
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F1F0F9]">
              Occupancy Mix
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
              Property status breakdown
            </p>
          </div>
          <DonutRing
            centerValue={`${summary.occupancyRate}%`}
            centerLabel="Occupied"
            segments={[
              { label: 'Occupied', pct: 68, color: '#20E370' },
              { label: 'Renewal Due', pct: 15, color: '#F5B731' },
              { label: 'Maintenance', pct: 10, color: '#E84393' },
              { label: 'Vacant', pct: 7, color: '#7C5DFA' },
            ]}
          />
        </section>

        {/* Upcoming Payments */}
        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
                Upcoming Payments
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Scheduled bills &amp; assessments
              </p>
            </div>
            <Receipt className="h-4 w-4 text-amber-500" />
          </div>
          <div className="space-y-2.5">
            {pendingBills.map((bill) => (
              <div
                key={bill.id}
                className="dz-elevated flex items-center justify-between gap-3 rounded-xl p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#172033] dark:text-[#F8FAFC]">
                    {bill.title}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {bill.property} · Due {bill.dueDate}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="tabular-nums text-xs font-bold text-[#172033] dark:text-[#F8FAFC]">
                    {formatPKR(bill.amount)}
                  </p>
                  <StatusBadge label={bill.status} className="mt-1" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Property Overview */}
      <section className="dz-card rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
              Property Overview
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Portfolio occupancy and monthly rental yield
            </p>
          </div>
          <SearchFilterBar
            searchValue={propSearch}
            onSearchChange={setPropSearch}
            searchPlaceholder="Search properties..."
            filters={[
              { label: 'All', value: 'all' },
              { label: 'Occupied', value: 'occupied' },
              { label: 'Vacant', value: 'vacant' },
            ]}
            activeFilter={propFilter}
            onFilterChange={setPropFilter}
          />
        </div>
        <DataTable columns={propertyColumns} data={filteredProperties} />
      </section>

      {/* Maintenance Requests, Recent Transactions, Notifications & Activities */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Recent Maintenance Requests */}
        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
              Recent Maintenance Requests
            </h2>
            <Wrench className="h-4 w-4 text-blue-500" />
          </div>
          <div className="space-y-2.5">
            {maintenanceUpdates.map((item) => (
              <div
                key={item.id}
                className="dz-elevated flex flex-col justify-between gap-2 rounded-xl p-3 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400">
                      {item.id}
                    </span>
                    <p className="truncate text-xs font-semibold text-[#172033] dark:text-[#F8FAFC]">
                      {item.title}
                    </p>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {item.property} · Tech: {item.assignedTo}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 sm:shrink-0 sm:flex-col sm:items-end">
                  <StatusBadge label={item.status} />
                  <span className="text-[10px] text-slate-400">{item.updatedAt}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Transactions */}
        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
              Recent Transactions
            </h2>
            <Banknote className="h-4 w-4 text-teal-500" />
          </div>
          <div className="space-y-2.5">
            {ownerPayments.slice(0, 4).map((txn) => (
              <button
                key={txn.id}
                type="button"
                onClick={() => setSelectedReceipt(txn)}
                className="dz-elevated flex w-full items-center justify-between gap-3 rounded-xl p-3 text-left transition-colors hover:border-[#7C5DFA]"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#172033] dark:text-[#F8FAFC]">
                    {txn.purpose}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {txn.receiptNumber} · {txn.method} · {txn.paymentDate}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="tabular-nums text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    +{formatPKR(txn.amountPaid)}
                  </p>
                  <StatusBadge label={txn.status} className="mt-1" />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Notifications */}
        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#E8ECF8]">
              Notifications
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
              <Bell className="h-4 w-4 text-[#625CEB]" />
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
                    <p className="text-xs font-semibold text-[#172033] dark:text-[#E8ECF8]">
                      {ntf.title}
                    </p>
                    <span className="shrink-0 text-[10px] text-slate-400 dark:text-[#929DBB]">
                      {ntf.createdAt || ntf.time}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-[#929DBB]">
                    {ntf.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Activities */}
        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#E8ECF8]">
              Recent Activities
            </h2>
            <Activity className="h-4 w-4 text-[#20BFAF]" />
          </div>
          <div className="space-y-2.5">
            {[
              ...roleAuditLogs
                .filter((l) => l.role === 'owner')
                .map((l) => ({ id: l.id, text: l.action, time: l.time })),
              ...recentActivities,
            ]
              .slice(0, 4)
              .map((act, idx) => {
              const barColors = ['border-l-[#F5B731]', 'border-l-[#20E370]', 'border-l-[#E84393]']
              return (
                <div
                  key={act.id}
                  className={`dz-elevated flex items-center justify-between gap-3 rounded-xl border-l-2 p-3 ${
                    barColors[idx % barColors.length]
                  }`}
                >
                  <p className="text-xs text-slate-600 dark:text-[#F1F0F9]">
                    {act.text}
                  </p>
                  <span className="shrink-0 text-[10px] text-slate-400 dark:text-[#9A96B8]">
                    {act.time}
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      <ReceiptModal
        open={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
        receipt={selectedReceipt}
      />
    </div>
  )
}
