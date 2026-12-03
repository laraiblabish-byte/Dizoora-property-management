import { useMemo, useState } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  Calendar,
  Clock,
  Download,
  FileText,
  PieChart as PieChartIcon,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { useExpenses } from '../../context/useExpenses'
import { useMainCompany } from '../../context/useMainCompany'
import { usePayments } from '../../context/usePayments'
import { useToast } from '../../context/useToast'
import { StatusBadge } from '../StatusBadge'
import { Button } from '../ui/Button'
import { DataTable } from '../ui/DataTable'
import { formatPKR } from '../../utils/currency'
import { exportToCSV, exportToPrintPDF } from '../../utils/exportReport'

const MONTH_OPTIONS = [
  { value: 'all', label: 'All Months' },
  { value: 'Dec 2026', label: 'Dec 2026' },
  { value: 'Nov 2026', label: 'Nov 2026' },
  { value: 'Oct 2026', label: 'Oct 2026' },
  { value: 'Sep 2026', label: 'Sep 2026' },
  { value: 'Aug 2026', label: 'Aug 2026' },
  { value: 'Jul 2026', label: 'Jul 2026' },
  { value: 'Jun 2026', label: 'Jun 2026' },
]

function extractMonthLabel(dateStr) {
  if (!dateStr) return ''
  const str = String(dateStr).trim()
  // Match "Nov 26, 2026" or "Nov 2026"
  const mmmYyyy = str.match(/^([A-Za-z]{3})\s+(?:\d{1,2},\s*)?(\d{4})/)
  if (mmmYyyy) return `${mmmYyyy[1]} ${mmmYyyy[2]}`
  // Match "2026-11-26"
  const iso = str.match(/^(\d{4})-(\d{2})/)
  if (iso) {
    const dt = new Date(Number(iso[1]), Number(iso[2]) - 1, 1)
    return dt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  }
  return ''
}

function RevenueVsExpenseChart({ data }) {
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const maxVal = Math.max(
    ...data.map((d) => Math.max(d.revenue, d.expenses)),
    1
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 font-semibold text-[#172033] dark:text-[#F1F0F9]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#20E370] shadow-[0_0_8px_rgba(32,227,112,0.5)]" />
            Revenue
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-slate-500 dark:text-[#9A96B8]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#7C5DFA] shadow-[0_0_8px_rgba(124,93,250,0.45)]" />
            Expenses
          </span>
        </div>
        {hoveredIdx !== null && data[hoveredIdx] && (
          <div className="tabular-nums rounded-xl border border-[#E5EAF2] bg-[#F5F7FB] px-3 py-1 text-[11px] font-semibold text-[#172033] dark:border-[#353254] dark:bg-[#19182B] dark:text-[#F1F0F9]">
            {data[hoveredIdx].label}:{' '}
            <span className="text-[#20E370]">{formatPKR(data[hoveredIdx].revenue)}</span>
            {' · '}
            <span className="text-[#7C5DFA] dark:text-[#A58EFF]">
              {formatPKR(data[hoveredIdx].expenses)}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-6 items-end gap-2 pt-2 sm:gap-4">
        {data.map((item, idx) => {
          const revH = item.revenue > 0 ? Math.max(10, Math.round((item.revenue / maxVal) * 100)) : 4
          const expH = item.expenses > 0 ? Math.max(10, Math.round((item.expenses / maxVal) * 100)) : 4
          const isHovered = hoveredIdx === idx

          return (
            <div
              key={item.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="group flex flex-col items-center gap-2"
            >
              <div className="flex h-40 w-full items-end justify-center gap-1.5 rounded-xl bg-slate-100/60 px-1.5 pb-1.5 pt-3 transition-colors group-hover:bg-slate-200/60 dark:bg-[#19182B]/80 dark:group-hover:bg-[#24223B]">
                <div
                  className={`w-2.5 rounded-t-full transition-all duration-300 sm:w-3.5 ${
                    isHovered
                      ? 'bg-[#36F284] shadow-[0_0_12px_rgba(32,227,112,0.6)]'
                      : 'bg-[#20E370]'
                  }`}
                  style={{ height: `${revH}%` }}
                  title={`Revenue: ${formatPKR(item.revenue)}`}
                />
                <div
                  className={`w-2.5 rounded-t-full transition-all duration-300 sm:w-3.5 ${
                    isHovered
                      ? 'bg-[#937BFF] shadow-[0_0_12px_rgba(124,93,250,0.6)]'
                      : 'bg-[#7C5DFA]'
                  }`}
                  style={{ height: `${expH}%` }}
                  title={`Expenses: ${formatPKR(item.expenses)}`}
                />
              </div>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-[#9A96B8]">
                {item.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function BreakdownDonutChart({ segments }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0)
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const computed = segments.reduce(
    (acc, seg) => {
      const pct = total > 0 ? seg.value / total : 0
      const dash = pct * circumference
      const item = { ...seg, pct, dash, offset: acc.offset }
      return { offset: acc.offset + dash, items: [...acc.items, item] }
    },
    { offset: 0, items: [] }
  ).items

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
        <svg viewBox="0 0 140 140" className="-rotate-90 h-full w-full">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="16"
            className="text-slate-200/70 dark:text-[#2E2B4A]"
          />
          {total > 0 &&
            computed.map((seg) => (
              <circle
                key={seg.label}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="16"
                strokeDasharray={`${seg.dash} ${circumference - seg.dash}`}
                strokeDashoffset={-seg.offset}
                strokeLinecap="butt"
                className="transition-all duration-300"
              />
            ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
            Volume
          </span>
          <span className="tabular-nums font-display text-xs font-bold text-[#172033] dark:text-[#F1F0F9]">
            {formatPKR(total)}
          </span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-2.5">
        {computed.map((seg) => (
          <div key={seg.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 font-medium text-[#172033] dark:text-[#F1F0F9]">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                {seg.label}
              </span>
              <span className="tabular-nums font-semibold text-slate-600 dark:text-[#9A96B8]">
                {formatPKR(seg.value)} ({Math.round(seg.pct * 100)}%)
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-[#2E2B4A]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.round(seg.pct * 100)}%`,
                  backgroundColor: seg.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function TrendLineChart({ data }) {
  const width = 420
  const height = 140
  const padX = 24
  const padY = 18

  const values = data.map((d) => d.net)
  const minVal = Math.min(...values, 0)
  const maxVal = Math.max(...values, 1)
  const range = Math.max(maxVal - minVal, 1)

  const points = data.map((d, idx) => {
    const x =
      data.length > 1
        ? padX + (idx / (data.length - 1)) * (width - padX * 2)
        : width / 2
    const y = height - padY - ((d.net - minVal) / range) * (height - padY * 2)
    return { x, y, ...d }
  })

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ')

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - padY} L ${points[0].x.toFixed(1)} ${height - padY} Z`
      : ''

  return (
    <div className="space-y-3">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-36 w-full overflow-visible">
        <defs>
          <linearGradient id="dz-trend-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7C5DFA" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#7C5DFA" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((ratio) => {
          const y = padY + ratio * (height - padY * 2)
          return (
            <line
              key={ratio}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="currentColor"
              strokeDasharray="3 4"
              className="text-slate-200 dark:text-[#353254]"
            />
          )
        })}
        {areaPath && <path d={areaPath} fill="url(#dz-trend-fill)" />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="#7C5DFA"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {points.map((p) => (
          <g key={p.label}>
            <circle
              cx={p.x}
              cy={p.y}
              r="4.5"
              fill="#20E370"
              stroke="#19182B"
              strokeWidth="1.5"
            >
              <title>{`${p.label} Net: ${formatPKR(p.net)}`}</title>
            </circle>
            <text
              x={p.x}
              y={height - 2}
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-semibold dark:fill-[#9A96B8]"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

export function ReportsDashboard({ title = 'Financial & Operations Reports', description }) {
  const { user } = useAuth()
  const { expenseProperties, expenses, assignedPropertyIds } = useExpenses()
  const { tenants, bills, maintenanceRequests, financialTrend } = useMainCompany()
  const { payments } = usePayments()
  const { showToast } = useToast()

  const [propertyFilter, setPropertyFilter] = useState('all')
  const [monthFilter, setMonthFilter] = useState('all')
  const [ledgerType, setLedgerType] = useState('all')

  const activeProperty = expenseProperties.find((p) => p.id === propertyFilter) || null

  const scopedData = useMemo(() => {
    const getPropName = (pid) =>
      expenseProperties.find((p) => p.id === pid)?.name || pid || 'General'

    const getPaymentPropertyId = (p) =>
      p.propertyId ||
      expenseProperties.find((prop) => prop.name === p.propertyName)?.id ||
      ''

    const matchesMonth = (dateStr) => {
      if (monthFilter === 'all') return true
      const m = extractMonthLabel(dateStr)
      if (!m) return true
      return m.toLowerCase() === monthFilter.toLowerCase()
    }

    const filteredPayments = payments.filter((p) => {
      const pid = getPaymentPropertyId(p)
      if (assignedPropertyIds && (!pid || !assignedPropertyIds.has(pid))) return false
      if (propertyFilter !== 'all' && pid !== propertyFilter) {
        return false
      }
      return matchesMonth(p.paymentDate)
    })

    const paidSourceIds = new Set(filteredPayments.map((p) => p.sourceId).filter(Boolean))

    const filteredTenants = tenants.filter(
      (t) =>
        (!assignedPropertyIds || assignedPropertyIds.has(t.propertyId)) &&
        (propertyFilter === 'all' || t.propertyId === propertyFilter)
    )

    const filteredBills = bills.filter((b) => {
      if (assignedPropertyIds && !assignedPropertyIds.has(b.propertyId)) return false
      if (propertyFilter !== 'all' && b.propertyId !== propertyFilter) return false
      return matchesMonth(b.dueDate)
    })

    const filteredExpenses = expenses.filter((e) => {
      if (assignedPropertyIds && !assignedPropertyIds.has(e.propertyId)) return false
      if (propertyFilter !== 'all' && e.propertyId !== propertyFilter) return false
      return monthFilter === 'all' || e.month === monthFilter
    })

    const filteredMaint = maintenanceRequests.filter(
      (m) =>
        (!assignedPropertyIds || assignedPropertyIds.has(m.propertyId)) &&
        (propertyFilter === 'all' || m.propertyId === propertyFilter)
    )

    const rentPayments = filteredPayments.filter((p) => p.sourceType === 'Rent')
    const paymentRevenue = rentPayments.reduce(
      (sum, p) => sum + Number(p.amountPaid || 0),
      0
    )
    const directPaidRent = filteredTenants
      .filter((t) => t.rentStatus === 'Paid' && !paidSourceIds.has(t.id))
      .reduce((sum, t) => sum + Number(t.monthlyRent || 0), 0)
    const totalRevenue = paymentRevenue + directPaidRent

    const billsTotal = filteredBills.reduce((s, b) => s + Number(b.amount || 0), 0)
    const unitExpensesTotal = filteredExpenses.reduce(
      (s, e) => s + Number(e.amount || 0),
      0
    )
    const maintTotal = filteredMaint.reduce(
      (s, m) => s + Number(m.estimatedCost || 0),
      0
    )
    const totalExpenses = billsTotal + unitExpensesTotal + maintTotal
    const netProfit = totalRevenue - totalExpenses

    const pendingFromPayments = filteredPayments
      .filter((p) => p.status !== 'Paid')
      .reduce((s, p) => s + Number(p.remainingBalance || 0), 0)
    const pendingFromRent = filteredTenants
      .filter((t) => t.rentStatus !== 'Paid' && !paidSourceIds.has(t.id))
      .reduce((s, t) => s + Number(t.monthlyRent || 0), 0)
    const pendingFromBills = filteredBills
      .filter((b) => b.status !== 'Paid' && !paidSourceIds.has(b.id))
      .reduce((s, b) => s + Number(b.amount || 0), 0)
    const pendingFromExpenses = filteredExpenses
      .filter((e) => e.status !== 'Paid' && !paidSourceIds.has(e.id))
      .reduce((s, e) => s + Number(e.amount || 0), 0)

    const pendingPayments =
      pendingFromPayments + pendingFromRent + pendingFromBills + pendingFromExpenses

    // Monthly series derived from actual financialTrend scaled when a specific property is chosen
    const allPortfolioRent =
      tenants.reduce((s, t) => s + Number(t.monthlyRent || 0), 0) || 1
    const propShare =
      propertyFilter === 'all'
        ? 1
        : Math.max(
            0.12,
            filteredTenants.reduce((s, t) => s + Number(t.monthlyRent || 0), 0) /
              allPortfolioRent
          )

    const monthlySeries = financialTrend
      .filter(
        (m) =>
          monthFilter === 'all' ||
          monthFilter.toLowerCase().startsWith(m.label.toLowerCase())
      )
      .map((m) => {
        const rev = Math.round(m.value * propShare)
        const exp = Math.round(m.secondary * propShare)
        return {
          label: m.label,
          revenue: rev,
          expenses: exp,
          net: rev - exp,
        }
      })

    const ledgerRows = [
      ...rentPayments.map((p) => ({
        id: p.receiptNumber || p.id,
        date: p.paymentDate,
        title: p.purpose,
        property: p.propertyName || getPropName(getPaymentPropertyId(p)),
        category: p.sourceType || 'Rent',
        flow: 'Income',
        status: p.status,
        amount: Number(p.amountPaid || 0),
      })),
      ...filteredTenants
        .filter((t) => !paidSourceIds.has(t.id))
        .map((t) => ({
          id: t.id,
          date: t.leaseEnd,
          title: `Monthly Rent — ${t.name} (${t.unit})`,
          property: getPropName(t.propertyId),
          category: 'Rent',
          flow: 'Income',
          status: t.rentStatus,
          amount: Number(t.monthlyRent || 0),
        })),
      ...filteredBills.map((b) => ({
        id: b.id,
        date: b.dueDate,
        title: b.title,
        property: getPropName(b.propertyId),
        category: b.category || 'Bill',
        flow: 'Expense',
        status: b.status,
        amount: Number(b.amount || 0),
      })),
      ...filteredExpenses.map((e) => ({
        id: e.id,
        date: e.month || e.date,
        title: e.title,
        property: getPropName(e.propertyId),
        category: e.category || 'Unit Expense',
        flow: 'Expense',
        status: e.status,
        amount: Number(e.amount || 0),
      })),
      ...filteredMaint.map((m) => ({
        id: m.id,
        date: m.createdAt || 'Recent',
        title: m.title,
        property: getPropName(m.propertyId),
        category: 'Maintenance',
        flow: 'Expense',
        status: m.status,
        amount: Number(m.estimatedCost || 0),
      })),
    ]

    return {
      totalRevenue,
      totalExpenses,
      netProfit,
      pendingPayments,
      billsTotal,
      unitExpensesTotal,
      maintTotal,
      monthlySeries:
        monthlySeries.length > 0
          ? monthlySeries
          : [
              {
                label: monthFilter === 'all' ? 'Current' : monthFilter,
                revenue: totalRevenue,
                expenses: totalExpenses,
                net: netProfit,
              },
            ],
      ledgerRows,
    }
  }, [
    payments,
    tenants,
    bills,
    expenses,
    maintenanceRequests,
    financialTrend,
    propertyFilter,
    monthFilter,
    expenseProperties,
    assignedPropertyIds,
  ])

  const visibleLedger = useMemo(() => {
    if (ledgerType === 'all') return scopedData.ledgerRows
    return scopedData.ledgerRows.filter(
      (r) => r.flow.toLowerCase() === ledgerType.toLowerCase()
    )
  }, [scopedData.ledgerRows, ledgerType])

  const profitMargin =
    scopedData.totalRevenue > 0
      ? Math.round((scopedData.netProfit / scopedData.totalRevenue) * 100)
      : 0

  const ledgerColumns = [
    {
      key: 'id',
      label: 'Ref',
      render: (r) => (
        <span className="font-mono text-xs font-semibold text-[#7C5DFA] dark:text-[#A58EFF]">
          {r.id}
        </span>
      ),
    },
    {
      key: 'title',
      label: 'Description',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-[#F1F0F9]">{r.title}</p>
          <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">{r.property}</p>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Category',
      render: (r) => <StatusBadge label={r.category} />,
    },
    { key: 'date', label: 'Date / Period' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge label={r.status} />,
    },
    {
      key: 'amount',
      label: 'Amount',
      align: 'right',
      render: (r) => (
        <span
          className={`tabular-nums font-bold ${
            r.flow === 'Income'
              ? 'text-emerald-600 dark:text-[#20E370]'
              : 'text-[#172033] dark:text-[#F1F0F9]'
          }`}
        >
          {r.flow === 'Income' ? '+' : '-'} {formatPKR(r.amount)}
        </span>
      ),
    },
  ]

  const summaryCards = [
    {
      label: 'Total Revenue',
      value: formatPKR(scopedData.totalRevenue),
      sub: 'Rent & collected payments',
      icon: Wallet,
      accent: 'text-emerald-600 dark:text-[#20E370]',
      iconBg: 'bg-emerald-500/10 text-emerald-600 dark:bg-[#20E370]/15 dark:text-[#20E370]',
      trend: ArrowUpRight,
    },
    {
      label: 'Total Expenses',
      value: formatPKR(scopedData.totalExpenses),
      sub: 'Bills, unit & maintenance',
      icon: TrendingDown,
      accent: 'text-[#7C5DFA] dark:text-[#A58EFF]',
      iconBg: 'bg-[#7C5DFA]/10 text-[#7C5DFA] dark:bg-[#7C5DFA]/20 dark:text-[#A58EFF]',
      trend: ArrowDownRight,
    },
    {
      label: 'Net Profit',
      value: formatPKR(scopedData.netProfit),
      sub: `${profitMargin}% net margin`,
      icon: TrendingUp,
      accent:
        scopedData.netProfit >= 0
          ? 'text-emerald-600 dark:text-[#20E370]'
          : 'text-rose-500',
      iconBg:
        scopedData.netProfit >= 0
          ? 'bg-emerald-500/10 text-emerald-600 dark:bg-[#20E370]/15 dark:text-[#20E370]'
          : 'bg-rose-500/10 text-rose-500',
      trend: scopedData.netProfit >= 0 ? ArrowUpRight : ArrowDownRight,
    },
    {
      label: 'Pending Payments',
      value: formatPKR(scopedData.pendingPayments),
      sub: 'Unpaid rent, bills & balances',
      icon: Clock,
      accent: 'text-amber-600 dark:text-[#F5B731]',
      iconBg: 'bg-amber-500/10 text-amber-600 dark:bg-[#F5B731]/15 dark:text-[#F5B731]',
      trend: Clock,
    },
  ]

  const handleExportCSV = () => {
    exportToCSV(
      `dizoora-financial-report-${activeProperty ? activeProperty.id : 'all'}-${monthFilter}`,
      ['Ref', 'Description', 'Property', 'Category', 'Flow', 'Date / Period', 'Status', 'Amount (PKR)'],
      visibleLedger.map((r) => [
        r.id,
        r.title,
        r.property,
        r.category,
        r.flow,
        r.date,
        r.status,
        r.amount,
      ])
    )
    showToast('Excel/CSV financial report exported', 'success')
  }

  const handleExportPDF = () => {
    const opened = exportToPrintPDF({
      title: activeProperty
        ? `${activeProperty.name} — Financial Statement`
        : 'Portfolio Financial & Operations Statement',
      subtitle: `${activeProperty ? activeProperty.location : user?.organization || 'Dizoora'} · ${
        monthFilter === 'all' ? 'All Months' : monthFilter
      }`,
      summaryCards: summaryCards.map((c) => ({ label: c.label, value: c.value })),
      headers: ['Ref', 'Description', 'Property', 'Category', 'Date', 'Status', 'Amount (PKR)'],
      rows: visibleLedger.map((r) => [
        r.id,
        r.title,
        r.property,
        r.category,
        r.date,
        r.status,
        `${r.flow === 'Income' ? '+' : '-'} ${formatPKR(r.amount)}`,
      ]),
    })
    showToast(
      opened
        ? 'PDF print statement opened'
        : 'Please allow popups in your browser to preview/download the PDF',
      opened ? 'info' : 'error'
    )
  }

  return (
    <div className="space-y-5">
      {/* Header & Filters */}
      <div className="dz-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C5DFA] dark:text-[#20E370]">
              Financial Intelligence
            </span>
            <h2 className="mt-0.5 font-display text-lg font-bold text-[#172033] sm:text-xl dark:text-[#F1F0F9]">
              {activeProperty ? `${activeProperty.name} · Financial Report` : title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9A96B8]">
              {description ||
                'Live revenue, expenses, net profit, and pending balances from your property records.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl border border-[#E5EAF2] bg-[#F7F9FC] px-2.5 py-1.5 dark:border-[#353254] dark:bg-[#19182B]">
              <Building2 className="h-3.5 w-3.5 text-[#7C5DFA]" />
              <select
                value={propertyFilter}
                onChange={(e) => setPropertyFilter(e.target.value)}
                aria-label="Filter report by property"
                className="bg-transparent text-xs font-semibold text-[#172033] focus:outline-none dark:text-[#F1F0F9]"
              >
                <option value="all" className="dark:bg-[#19182B]">
                  All Properties
                </option>
                {expenseProperties.map((p) => (
                  <option key={p.id} value={p.id} className="dark:bg-[#19182B]">
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 rounded-xl border border-[#E5EAF2] bg-[#F7F9FC] px-2.5 py-1.5 dark:border-[#353254] dark:bg-[#19182B]">
              <Calendar className="h-3.5 w-3.5 text-[#20E370]" />
              <select
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                aria-label="Filter report by month"
                className="bg-transparent text-xs font-semibold text-[#172033] focus:outline-none dark:text-[#F1F0F9]"
              >
                {MONTH_OPTIONS.map((m) => (
                  <option key={m.value} value={m.value} className="dark:bg-[#19182B]">
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <Button size="sm" variant="secondary" onClick={handleExportCSV}>
              <Download className="h-3.5 w-3.5" />
              Excel (CSV)
            </Button>
            <Button size="sm" onClick={handleExportPDF}>
              <FileText className="h-3.5 w-3.5" />
              Export PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon
          const TrendIcon = card.trend
          return (
            <div
              key={card.label}
              className="dz-card group rounded-2xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7C5DFA]/50 hover:shadow-lg"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-[#9A96B8]">
                    {card.label}
                  </p>
                  <p
                    className={`tabular-nums mt-1.5 font-display text-xl font-bold tracking-tight ${card.accent}`}
                  >
                    {card.value}
                  </p>
                </div>
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${card.iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-[#9A96B8]">
                <TrendIcon className="h-3.5 w-3.5" />
                <span>{card.sub}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="dz-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-[#172033] dark:text-[#F1F0F9]">
                Monthly Revenue vs Expenses
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
                Side-by-side comparison across active billing periods
              </p>
            </div>
            <TrendingUp className="h-4 w-4 text-[#20E370]" />
          </div>
          <RevenueVsExpenseChart data={scopedData.monthlySeries} />
        </div>

        <div className="dz-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-[#172033] dark:text-[#F1F0F9]">
                Income &amp; Expense Breakdown
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
                Distribution across revenue, bills, unit expenses &amp; maintenance
              </p>
            </div>
            <PieChartIcon className="h-4 w-4 text-[#7C5DFA]" />
          </div>
          <BreakdownDonutChart
            segments={[
              {
                label: 'Collected Revenue',
                value: scopedData.totalRevenue,
                color: '#20E370',
              },
              {
                label: 'Property Bills',
                value: scopedData.billsTotal,
                color: '#7C5DFA',
              },
              {
                label: 'Unit-Wise Expenses',
                value: scopedData.unitExpensesTotal,
                color: '#F5B731',
              },
              {
                label: 'Maintenance Requests',
                value: scopedData.maintTotal,
                color: '#38BDF8',
              },
            ]}
          />
        </div>
      </div>

      {/* Monthly Financial Trend */}
      <div className="dz-card rounded-2xl p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold text-[#172033] dark:text-[#F1F0F9]">
              Monthly Net Financial Trend
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
              Net operating cashflow trajectory ({scopedData.monthlySeries.length} period
              {scopedData.monthlySeries.length === 1 ? '' : 's'})
            </p>
          </div>
          <span className="rounded-lg bg-[#7C5DFA]/10 px-2.5 py-1 text-[11px] font-semibold text-[#7C5DFA] dark:bg-[#7C5DFA]/20 dark:text-[#A58EFF]">
            Net Profit: {formatPKR(scopedData.netProfit)}
          </span>
        </div>
        <TrendLineChart data={scopedData.monthlySeries} />
      </div>

      {/* Detailed Financial Ledger Table */}
      <div className="dz-card rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-sm font-bold text-[#172033] dark:text-[#F1F0F9]">
              Detailed Financial Ledger ({visibleLedger.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
              Actual rent, payment, bill, unit expense, and maintenance records matching current filters
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-[#E5EAF2] bg-[#F7F9FC] p-1 dark:border-[#353254] dark:bg-[#19182B]">
            {[
              ['all', 'All Records'],
              ['income', 'Income'],
              ['expense', 'Expenses'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setLedgerType(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  ledgerType === key
                    ? 'bg-[#7C5DFA] text-white'
                    : 'text-slate-600 dark:text-[#9A96B8]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <DataTable columns={ledgerColumns} data={visibleLedger} />
      </div>
    </div>
  )
}
