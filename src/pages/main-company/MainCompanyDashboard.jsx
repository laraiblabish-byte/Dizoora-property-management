import { useState } from 'react'
import {
  Activity,
  Banknote,
  Building,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Receipt,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react'
import { useMainCompany } from '../../context/useMainCompany'
import { usePayments } from '../../context/usePayments'
import { useToast } from '../../context/useToast'
import { StatCard } from '../../components/StatCard'
import { StatusBadge } from '../../components/StatusBadge'
import { IncomeChart } from '../../components/ui/IncomeChart'
import { DonutRing } from '../../components/ui/DonutRing'
import { DataTable } from '../../components/ui/DataTable'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { FormSelect } from '../../components/ui/FormInput'
import { formatPKR } from '../../utils/currency'
import { exportToCSV } from '../../utils/exportReport'

export function MainCompanyDashboard() {
  const {
    owners,
    properties,
    tenants,
    bills,
    maintenanceCompanies,
    maintenanceRequests,
    auditLogs,
    financialTrend,
    assignMaintenanceCompany,
    approveMaintenanceReport,
  } = useMainCompany()
  const { showToast } = useToast()
  const { summary: paymentSummary } = usePayments()

  const [assignTarget, setAssignTarget] = useState(null)
  const [selectedCompanyId, setSelectedCompanyId] = useState('')

  const totalRent = properties.reduce((sum, p) => sum + p.monthlyRent, 0)
  const pendingBillsTotal = bills
    .filter((b) => b.status !== 'Paid')
    .reduce((sum, b) => sum + b.amount, 0)
  const pendingReviewCount = maintenanceRequests.filter(
    (r) => r.status === 'Completed' && !r.reportApproved
  ).length

  const getOwnerName = (ownerId) =>
    owners.find((o) => o.id === ownerId)?.name || 'Unassigned'
  const getPropertyName = (propId) =>
    properties.find((p) => p.id === propId)?.name || propId
  const getCompanyName = (compId) =>
    maintenanceCompanies.find((c) => c.id === compId)?.name || 'Unassigned'

  const requestColumns = [
    {
      key: 'id',
      label: 'Ticket',
      render: (r) => (
        <span className="font-bold text-[#7C5DFA] dark:text-[#A58EFF]">{r.id}</span>
      ),
    },
    {
      key: 'title',
      label: 'Request & Property',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-[#F1F0F9]">{r.title}</p>
          <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
            {getPropertyName(r.propertyId)}
          </p>
        </div>
      ),
    },
    {
      key: 'assignedCompanyId',
      label: 'Maintenance Company',
      render: (r) => (
        <span className="text-xs font-medium">
          {getCompanyName(r.assignedCompanyId)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge label={r.status} />,
    },
    {
      key: 'actions',
      label: 'Action',
      align: 'right',
      render: (r) =>
        r.status === 'Completed' && !r.reportApproved ? (
          <Button
            size="sm"
            variant="primary"
            onClick={() => {
              approveMaintenanceReport(r.id)
              showToast(`Report ${r.id} approved`, 'success')
            }}
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            Approve
          </Button>
        ) : !r.assignedCompanyId ? (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setAssignTarget(r)
              setSelectedCompanyId(maintenanceCompanies[0]?.id || '')
            }}
          >
            Assign
          </Button>
        ) : (
          <span className="text-[11px] font-medium text-emerald-600 dark:text-[#20E370]">
            {r.reportApproved ? 'Approved' : 'Active'}
          </span>
        ),
    },
  ]

  return (
    <div className="space-y-5">
      {/* Top 6 KPI Cards */}
      <section aria-label="Main Company Metrics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard
          label="Total Properties"
          value={properties.length}
          subtext={`${owners.length} linked owners`}
          icon={Building2}
          tone="blue"
          compact
        />
        <StatCard
          label="Property Owners"
          value={owners.length}
          subtext="Verified portfolios"
          icon={UserCheck}
          tone="teal"
          compact
        />
        <StatCard
          label="Active Tenants"
          value={tenants.length}
          subtext="Current leases"
          icon={Users}
          tone="emerald"
          compact
        />
        <StatCard
          label="Total Collected"
          value={formatPKR(paymentSummary.collected)}
          subtext={`Roll: ${formatPKR(totalRent)}`}
          icon={Banknote}
          tone="teal"
          compact
        />
        <StatCard
          label="Pending & Overdue"
          value={formatPKR(pendingBillsTotal + paymentSummary.pendingBalance)}
          subtext={`${bills.filter((b) => b.status !== 'Paid').length} unpaid bills`}
          icon={Receipt}
          tone="amber"
          compact
        />
        <StatCard
          label="Reports to Approve"
          value={pendingReviewCount}
          subtext={`${maintenanceRequests.length} total tickets`}
          icon={Wrench}
          tone="rose"
          compact
        />
      </section>

      {/* Revenue & Expenses Chart + Maintenance Companies Mix */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-5">
          <div className="mb-3">
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F1F0F9]">
              Rent vs. Expenses
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
              6-month portfolio cashflow &amp; maintenance spend (PKR)
            </p>
          </div>
          <IncomeChart
            data={financialTrend}
            primaryLabel="Rent Income"
            secondaryLabel="Expenses"
          />
        </section>

        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-3">
          <div className="mb-3">
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F1F0F9]">
              Ticket Status
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
              Work order pipeline
            </p>
          </div>
          <DonutRing
            centerValue={`${maintenanceRequests.length}`}
            centerLabel="Requests"
            segments={[
              { label: 'Completed', pct: 50, color: '#20E370' },
              { label: 'In Progress', pct: 25, color: '#7C5DFA' },
              { label: 'Pending', pct: 25, color: '#F5B731' },
            ]}
          />
        </section>

        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F1F0F9]">
                Maintenance Companies
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
                Registered vendor partners
              </p>
            </div>
            <Building className="h-4 w-4 text-[#7C5DFA]" />
          </div>
          <div className="space-y-2.5">
            {maintenanceCompanies.map((mc) => (
              <div
                key={mc.id}
                className="dz-elevated flex items-center justify-between gap-2 rounded-xl p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#172033] dark:text-[#F1F0F9]">
                    {mc.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-[#9A96B8]">
                    {mc.specialty}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="tabular-nums text-xs font-bold text-[#20E370]">
                    {mc.slaRating}
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-[#9A96B8]">
                    {mc.activeJobs} active
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Maintenance Dispatch & Report Approval */}
      <section className="dz-card rounded-2xl p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F1F0F9]">
              Maintenance Requests &amp; Report Approvals
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
              Assign requests to Maintenance Companies and approve completed reports
            </p>
          </div>
          <CheckCircle2 className="h-4 w-4 text-[#20E370]" />
        </div>
        <DataTable columns={requestColumns} data={maintenanceRequests} />
      </section>

      {/* Linked Properties & Audit History */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F1F0F9]">
                Properties &amp; Linked Owners
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
                Managed portfolio assets linked to registered owners
              </p>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                exportToCSV(
                  'dizoora-main-company-portfolio',
                  ['ID', 'Property', 'Location', 'Area', 'Owner', 'Monthly Rent (PKR)', 'Status'],
                  properties.map((p) => [
                    p.id,
                    p.name,
                    p.location,
                    p.areaSize,
                    getOwnerName(p.ownerId),
                    p.monthlyRent,
                    p.status,
                  ])
                )
                showToast('Portfolio CSV exported', 'info')
              }}
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {properties.map((p) => (
              <div key={p.id} className="dz-elevated rounded-xl p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-xs font-bold text-[#172033] dark:text-[#F1F0F9]">
                    {p.name}
                  </p>
                  <StatusBadge label={p.status} />
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-[#9A96B8]">
                  {p.location} · {p.areaSize}
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-[#E5EAF2] pt-2 text-[11px] dark:border-[#353254]">
                  <span className="font-medium text-[#7C5DFA] dark:text-[#A58EFF]">
                    {getOwnerName(p.ownerId)}
                  </span>
                  <span className="tabular-nums font-bold text-[#172033] dark:text-[#F1F0F9]">
                    {formatPKR(p.monthlyRent)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="dz-card rounded-2xl p-4 sm:p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F1F0F9]">
                Audit History
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
                Recent workspace actions
              </p>
            </div>
            <Activity className="h-4 w-4 text-[#20E370]" />
          </div>
          <div className="space-y-2.5">
            {auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="dz-elevated rounded-xl border-l-2 border-l-[#7C5DFA] p-2.5">
                <p className="text-xs text-[#172033] dark:text-[#F1F0F9]">{log.action}</p>
                <p className="mt-0.5 text-[10px] text-slate-400 dark:text-[#9A96B8]">
                  {log.actor} · {log.time}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Assign Maintenance Company Modal */}
      <Modal
        open={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title="Assign Maintenance Company"
        subtitle={assignTarget ? `${assignTarget.id} · ${assignTarget.title}` : ''}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setAssignTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                if (assignTarget && selectedCompanyId) {
                  assignMaintenanceCompany(assignTarget.id, selectedCompanyId)
                  showToast(`Assigned ${assignTarget.id} to Maintenance Company`, 'success')
                  setAssignTarget(null)
                }
              }}
            >
              Confirm Assignment
            </Button>
          </>
        }
      >
        <FormSelect
          id="assign-mc"
          label="Select Maintenance Company"
          value={selectedCompanyId}
          onChange={(e) => setSelectedCompanyId(e.target.value)}
          options={maintenanceCompanies.map((mc) => ({
            value: mc.id,
            label: `${mc.name} (${mc.city})`,
          }))}
        />
      </Modal>
    </div>
  )
}

