import { useMemo, useState } from 'react'
import {
  Banknote,
  Building2,
  Download,
  FileText,
  Layers,
  Phone,
  Plus,
  Printer,
  Split,
  User,
} from 'lucide-react'
import { useExpenses } from '../../context/useExpenses'
import { useToast } from '../../context/useToast'
import { printTableReport } from '../../utils/printReport'
import { RecordPaymentModal } from '../payments/RecordPaymentModal'
import { ReceiptModal } from '../payments/ReceiptModal'
import {
  HOUSE_MAINTENANCE_CATEGORIES,
  OTHER_EXPENSE_CATEGORIES,
} from '../../data/expenseData'
import { StatusBadge } from '../StatusBadge'
import { Button } from '../ui/Button'
import { DataTable } from '../ui/DataTable'
import { SearchFilterBar } from '../ui/SearchFilterBar'
import { ConfirmDialog, Modal } from '../ui/Modal'
import { FormInput, FormSelect } from '../ui/FormInput'
import { SearchableSelect } from '../ui/SearchableSelect'
import {
  CrudFormModal,
  RowActions,
  ViewDetailsModal,
} from '../ui/CrudHelpers'
import { formatPKR } from '../../utils/currency'
import { exportToCSV, exportToPrintPDF } from '../../utils/exportReport'

const MONTHS = ['Nov 2026', 'Dec 2026', 'Oct 2026']

export function UnitExpenseManager() {
  const {
    expenseProperties,
    units,
    expenses,
    addUnit,
    updateUnit,
    deleteUnit,
    addExpense,
    toggleExpenseStatus,
    deleteExpense,
  } = useExpenses()
  const { showToast } = useToast()

  const [selectedPropertyId, setSelectedPropertyId] = useState(
    expenseProperties[0]?.id || ''
  )
  const [selectedMonth, setSelectedMonth] = useState('Nov 2026')
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')

  // Unit CRUD state
  const [unitModal, setUnitModal] = useState({ open: false, item: null })
  const [deleteUnitTarget, setDeleteUnitTarget] = useState(null)

  // Expense Modal state
  const [expModalOpen, setExpModalOpen] = useState(false)
  const [viewExpense, setViewExpense] = useState(null)
  const [deleteExpTarget, setDeleteExpTarget] = useState(null)
  const [payExpenseTarget, setPayExpenseTarget] = useState(null)
  const [generatedReceipt, setGeneratedReceipt] = useState(null)

  // Expense form state
  const [expForm, setExpForm] = useState({
    expenseGroup: 'House Maintenance',
    category: HOUSE_MAINTENANCE_CATEGORIES[0],
    title: '',
    month: 'Nov 2026',
    amount: '',
    scope: 'Individual',
    unitId: '',
    splitType: 'Equal',
    status: 'Unpaid',
  })
  const [splitInputs, setSplitInputs] = useState({})
  const [expError, setExpError] = useState('')

  const propertyUnits = useMemo(
    () => units.filter((u) => u.propertyId === selectedPropertyId),
    [units, selectedPropertyId]
  )

  const propertyExpenses = useMemo(() => {
    const q = search.toLowerCase()
    return expenses.filter((e) => {
      if (e.propertyId !== selectedPropertyId) return false
      if (selectedMonth !== 'all' && e.month !== selectedMonth) return false
      if (statusFilter !== 'all' && e.status.toLowerCase() !== statusFilter) {
        return false
      }
      return (
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.expenseGroup.toLowerCase().includes(q)
      )
    })
  }, [expenses, selectedPropertyId, selectedMonth, statusFilter, search])

  // Property-wise totals for selected month
  const propertyTotal = propertyExpenses.reduce((s, e) => s + e.amount, 0)
  const propertyPaid = propertyExpenses
    .filter((e) => e.status === 'Paid')
    .reduce((s, e) => s + e.amount, 0)
  const propertyUnpaid = propertyTotal - propertyPaid

  // Unit-wise monthly totals (individual + shared allocations)
  const unitSummaries = useMemo(() => {
    return propertyUnits.map((u) => {
      let individualTotal = 0
      let sharedTotal = 0
      let unpaidTotal = 0

      propertyExpenses.forEach((exp) => {
        const share = Number(exp.allocations?.[u.id] || 0)
        if (share <= 0) return
        if (exp.unitId === 'SHARED') {
          sharedTotal += share
        } else {
          individualTotal += share
        }
        if (exp.status === 'Unpaid') {
          unpaidTotal += share
        }
      })

      return {
        ...u,
        individualTotal,
        sharedTotal,
        totalExpense: individualTotal + sharedTotal,
        unpaidTotal,
      }
    })
  }, [propertyUnits, propertyExpenses])

  const selectedPropertyName =
    expenseProperties.find((p) => p.id === selectedPropertyId)?.name || 'Property'

  const openAddExpense = () => {
    const defaultUnitId = propertyUnits[0]?.id || ''
    const initialSplits = {}
    const equalPct = propertyUnits.length > 0 ? Math.floor(100 / propertyUnits.length) : 0
    propertyUnits.forEach((u, idx) => {
      initialSplits[u.id] =
        idx === 0
          ? String(100 - equalPct * (propertyUnits.length - 1))
          : String(equalPct)
    })
    setSplitInputs(initialSplits)
    setExpForm({
      expenseGroup: 'House Maintenance',
      category: HOUSE_MAINTENANCE_CATEGORIES[0],
      title: '',
      month: selectedMonth === 'all' ? 'Nov 2026' : selectedMonth,
      amount: '',
      scope: 'Individual',
      unitId: defaultUnitId,
      splitType: 'Equal',
      status: 'Unpaid',
    })
    setExpError('')
    setExpModalOpen(true)
  }

  const handleSaveExpense = (e) => {
    e.preventDefault()
    setExpError('')

    const totalAmt = Number(expForm.amount)
    if (!totalAmt || totalAmt <= 0) {
      const msg = 'Enter a valid amount greater than 0.'
      setExpError(msg)
      showToast(msg, 'error')
      return
    }

    const resolvedTitle =
      expForm.title.trim() || `${expForm.category} (${expForm.month})`

    let allocations = {}
    let unitId = expForm.unitId
    let splitType = 'Individual'

    if (expForm.scope === 'Individual') {
      if (!unitId) {
        const msg = 'Select a floor/unit for this expense.'
        setExpError(msg)
        showToast(msg, 'error')
        return
      }
      allocations = { [unitId]: totalAmt }
    } else {
      if (propertyUnits.length === 0) {
        const msg = 'Add at least one floor/unit to split shared expenses.'
        setExpError(msg)
        showToast(msg, 'error')
        return
      }
      unitId = 'SHARED'
      splitType = expForm.splitType

      if (splitType === 'Equal') {
        const base = Math.floor(totalAmt / propertyUnits.length)
        const remainder = totalAmt - base * propertyUnits.length
        propertyUnits.forEach((u, idx) => {
          allocations[u.id] = idx === 0 ? base + remainder : base
        })
      } else if (splitType === 'Percentage') {
        const totalPct = propertyUnits.reduce(
          (sum, u) => sum + Number(splitInputs[u.id] || 0),
          0
        )
        if (Math.abs(totalPct - 100) > 0.01) {
          const msg = `Percentages must total 100% (currently ${totalPct}%).`
          setExpError(msg)
          showToast(msg, 'error')
          return
        }
        let assigned = 0
        propertyUnits.forEach((u, idx) => {
          if (idx === propertyUnits.length - 1) {
            allocations[u.id] = totalAmt - assigned
          } else {
            const part = Math.round((totalAmt * Number(splitInputs[u.id] || 0)) / 100)
            allocations[u.id] = part
            assigned += part
          }
        })
      } else {
        const customSum = propertyUnits.reduce(
          (sum, u) => sum + Number(splitInputs[u.id] || 0),
          0
        )
        if (customSum !== totalAmt) {
          const msg = `Custom amounts must equal ${formatPKR(totalAmt)} (currently ${formatPKR(customSum)}).`
          setExpError(msg)
          showToast(msg, 'error')
          return
        }
        propertyUnits.forEach((u) => {
          allocations[u.id] = Number(splitInputs[u.id] || 0)
        })
      }
    }

    addExpense({
      propertyId: selectedPropertyId,
      unitId,
      expenseGroup: expForm.expenseGroup,
      category: expForm.category,
      title: resolvedTitle,
      month: expForm.month,
      amount: totalAmt,
      splitType,
      allocations,
      status: expForm.status,
    })

    if (selectedMonth !== 'all' && selectedMonth !== expForm.month) {
      setSelectedMonth(expForm.month)
    }
    setStatusFilter('all')
    setSearch('')
    setExpModalOpen(false)
    showToast('Monthly expense saved', 'success')
  }

  const getUnitLabel = (unitId) => {
    if (unitId === 'SHARED') return 'Shared (All Units)'
    const found = units.find((u) => u.id === unitId)
    return found ? `${found.floorName} · ${found.occupantName}` : unitId
  }

  const unitFields = [
    { name: 'floorName', label: 'Floor / Portion Name', required: true, placeholder: 'e.g. Ground Floor' },
    { name: 'occupantName', label: 'Occupant / Family Name', required: true, placeholder: 'e.g. Ahmed Family' },
    { name: 'contactPhone', label: 'Contact Phone', required: true, placeholder: '+92 300 0000000' },
    { name: 'monthlyRent', label: 'Monthly Rent (PKR)', type: 'number', required: true, defaultValue: '140000' },
    {
      name: 'status',
      label: 'Occupancy Status',
      type: 'select',
      defaultValue: 'Vacant',
      options: [
        { value: 'Vacant', label: 'Vacant' },
        { value: 'Occupied', label: 'Occupied' },
      ],
    },
  ]

  const expenseColumns = [
    {
      key: 'title',
      label: 'Expense',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-[#F1F0F9]">{r.title}</p>
          <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
            {r.expenseGroup} · {r.category}
          </p>
        </div>
      ),
    },
    {
      key: 'unitId',
      label: 'Unit / Scope',
      render: (r) => (
        <div>
          <p className="text-xs font-medium">{getUnitLabel(r.unitId)}</p>
          <p className="text-[10px] text-[#7C5DFA] dark:text-[#20E370]">
            {r.splitType}
          </p>
        </div>
      ),
    },
    { key: 'month', label: 'Month' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            toggleExpenseStatus(r.id)
            showToast(`Marked ${r.id} as ${r.status === 'Paid' ? 'Unpaid' : 'Paid'}`, 'info')
          }}
          title="Click to toggle Paid/Unpaid"
        >
          <StatusBadge label={r.status} />
        </button>
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      align: 'right',
      render: (r) => (
        <span className="tabular-nums font-bold">{formatPKR(r.amount)}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-1">
          {r.status !== 'Paid' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setPayExpenseTarget(r)
              }}
              title="Record Payment"
              className="inline-flex items-center gap-1 rounded-lg bg-[#20E370]/15 px-2 py-1 text-[10px] font-bold text-emerald-700 hover:bg-[#20E370]/25 dark:text-[#20E370]"
            >
              <Banknote className="h-3 w-3" />
              Pay
            </button>
          )}
          <RowActions
            onView={() => setViewExpense(r)}
            onDelete={() => setDeleteExpTarget(r)}
          />
        </div>
      ),
    },
  ]

  const activeCategories =
    expForm.expenseGroup === 'House Maintenance'
      ? HOUSE_MAINTENANCE_CATEGORIES
      : OTHER_EXPENSE_CATEGORIES

  return (
    <div className="space-y-4">
      {/* Property & Month Filter Bar */}
      <div className="dz-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C5DFA] dark:text-[#20E370]">
              Unit-Wise Monthly Expenses
            </span>
            <h2 className="mt-0.5 font-display text-base font-bold text-[#172033] sm:text-lg dark:text-[#F1F0F9]">
              {selectedPropertyName}
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
              Separate floor/portion expenses and split shared building costs
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedPropertyId}
              onChange={(e) => setSelectedPropertyId(e.target.value)}
              aria-label="Select property"
              className="rounded-xl border border-[#E5EAF2] bg-white px-3 py-2 text-xs font-semibold text-[#172033] focus:border-[#7C5DFA] focus:outline-none dark:border-[#353254] dark:bg-[#1A182B] dark:text-[#F1F0F9]"
            >
              {expenseProperties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              aria-label="Select month"
              className="rounded-xl border border-[#E5EAF2] bg-white px-3 py-2 text-xs font-semibold text-[#172033] focus:border-[#7C5DFA] focus:outline-none dark:border-[#353254] dark:bg-[#1A182B] dark:text-[#F1F0F9]"
            >
              <option value="all">All Months</option>
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                printTableReport({
                  title: 'Unit-Wise Monthly Expenses',
                  subtitle: selectedPropertyName,
                  meta: [
                    { label: 'Property', value: selectedPropertyName },
                    { label: 'Month', value: selectedMonth === 'all' ? 'All Months' : selectedMonth },
                  ],
                  summary: [
                    { label: 'Monthly Total', value: formatPKR(propertyTotal) },
                    { label: 'Paid', value: formatPKR(propertyPaid) },
                    { label: 'Unpaid Balance', value: formatPKR(Math.max(0, propertyTotal - propertyPaid)) },
                  ],
                  columns: [
                    { label: 'Expense', getValue: (r) => `${r.title} (${r.category})` },
                    { label: 'Property', getValue: () => selectedPropertyName },
                    { label: 'Unit / Scope', getValue: (r) => getUnitLabel(r.unitId) },
                    { label: 'Month', key: 'month' },
                    { label: 'Status', key: 'status' },
                    { label: 'Amount', align: 'right', getValue: (r) => formatPKR(r.amount) },
                  ],
                  rows: propertyExpenses,
                })
              }
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </Button>

            <Button size="sm" onClick={openAddExpense}>
              <Plus className="h-3.5 w-3.5" />
              Add Expense
            </Button>
          </div>
        </div>

        {/* Property-Wise Totals */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="dz-elevated rounded-xl p-3.5">
            <p className="text-[11px] font-medium text-slate-500 dark:text-[#9A96B8]">
              Property Monthly Total
            </p>
            <p className="tabular-nums mt-1 font-display text-lg font-bold text-[#172033] dark:text-[#F1F0F9]">
              {formatPKR(propertyTotal)}
            </p>
          </div>
          <div className="dz-elevated rounded-xl p-3.5">
            <p className="text-[11px] font-medium text-emerald-600 dark:text-[#20E370]">
              Paid Expenses
            </p>
            <p className="tabular-nums mt-1 font-display text-lg font-bold text-emerald-600 dark:text-[#20E370]">
              {formatPKR(propertyPaid)}
            </p>
          </div>
          <div className="dz-elevated rounded-xl p-3.5">
            <p className="text-[11px] font-medium text-amber-600 dark:text-[#F5B731]">
              Unpaid Balance
            </p>
            <p className="tabular-nums mt-1 font-display text-lg font-bold text-amber-600 dark:text-[#F5B731]">
              {formatPKR(propertyUnpaid)}
            </p>
          </div>
        </div>
      </div>

      {/* Floors / Units / Portions Breakdown */}
      <section className="dz-card rounded-2xl p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#7C5DFA]" />
            <div>
              <h3 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F1F0F9]">
                Floors / Units &amp; Occupant Totals
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
                Individual family expenses + divided shared expenses
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setUnitModal({ open: true, item: null })}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Floor / Unit
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {unitSummaries.map((u) => (
            <div key={u.id} className="dz-elevated rounded-xl p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-xs font-bold text-[#172033] dark:text-[#F1F0F9]">
                      {u.floorName}
                    </span>
                    <StatusBadge label={u.status} />
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#7C5DFA] dark:text-[#A58EFF]">
                    <User className="h-3 w-3" />
                    {u.occupantName}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500 dark:text-[#9A96B8]">
                    <Phone className="h-3 w-3" />
                    {u.contactPhone}
                  </p>
                </div>
                <RowActions
                  onEdit={() => setUnitModal({ open: true, item: u })}
                  onDelete={() => setDeleteUnitTarget(u)}
                />
              </div>

              <div className="mt-3 space-y-1 border-t border-[#E5EAF2] pt-2.5 text-[11px] dark:border-[#353254]">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-[#9A96B8]">Individual Expenses</span>
                  <span className="tabular-nums font-semibold">{formatPKR(u.individualTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-[#9A96B8]">Shared Split</span>
                  <span className="tabular-nums font-semibold">{formatPKR(u.sharedTotal)}</span>
                </div>
                <div className="flex justify-between pt-1 text-xs font-bold">
                  <span className="text-[#172033] dark:text-[#F1F0F9]">Unit Total</span>
                  <span className="tabular-nums text-[#20E370]">{formatPKR(u.totalExpense)}</span>
                </div>
                {u.unpaidTotal > 0 && (
                  <div className="flex justify-between text-[11px] text-amber-600 dark:text-[#F5B731]">
                    <span>Unpaid Share</span>
                    <span className="tabular-nums font-semibold">{formatPKR(u.unpaidTotal)}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Expense History Table */}
      <section className="dz-card rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F1F0F9]">
              Monthly Expense History
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
              Tap Paid/Unpaid badge to update payment status
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                exportToCSV(
                  `dizoora-unit-expenses-${selectedPropertyId}`,
                  ['ID', 'Title', 'Group', 'Category', 'Scope', 'Split', 'Month', 'Amount (PKR)', 'Status'],
                  propertyExpenses.map((e) => [
                    e.id,
                    e.title,
                    e.expenseGroup,
                    e.category,
                    getUnitLabel(e.unitId),
                    e.splitType,
                    e.month,
                    e.amount,
                    e.status,
                  ])
                )
                showToast('Unit expenses exported to CSV', 'success')
              }}
            >
              <Download className="h-3.5 w-3.5" />
              Excel (CSV)
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                exportToPrintPDF({
                  title: `Unit-Wise Monthly Expenses — ${selectedPropertyName}`,
                  subtitle: selectedMonth === 'all' ? 'All Months' : selectedMonth,
                  summaryCards: [
                    { label: 'Total', value: formatPKR(propertyTotal) },
                    { label: 'Paid', value: formatPKR(propertyPaid) },
                    { label: 'Unpaid', value: formatPKR(propertyUnpaid) },
                  ],
                  headers: ['Expense', 'Category', 'Unit / Scope', 'Split', 'Amount', 'Status'],
                  rows: propertyExpenses.map((e) => [
                    e.title,
                    e.category,
                    getUnitLabel(e.unitId),
                    e.splitType,
                    formatPKR(e.amount),
                    e.status,
                  ]),
                })
                showToast('PDF print preview opened', 'info')
              }}
            >
              <FileText className="h-3.5 w-3.5" />
              PDF
            </Button>
          </div>
        </div>

        <div className="mb-4">
          <SearchFilterBar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search AC repair, security, plumbing..."
            filters={[
              { label: 'All', value: 'all' },
              { label: 'Paid', value: 'paid' },
              { label: 'Unpaid', value: 'unpaid' },
            ]}
            activeFilter={statusFilter}
            onFilterChange={setStatusFilter}
          />
        </div>

        <DataTable columns={expenseColumns} data={propertyExpenses} />
      </section>

      {/* Add / Edit Floor or Unit Modal */}
      <CrudFormModal
        open={unitModal.open}
        onClose={() => setUnitModal({ open: false, item: null })}
        title={unitModal.item ? 'Edit Floor / Unit' : 'Add Floor / Unit'}
        subtitle={selectedPropertyName}
        fields={unitFields}
        initialValues={unitModal.item}
        submitLabel={unitModal.item ? 'Update Unit' : 'Add Unit'}
        onSubmit={(vals) => {
          if (unitModal.item) {
            updateUnit(unitModal.item.id, vals)
            showToast('Floor/Unit updated', 'success')
          } else {
            addUnit({ propertyId: selectedPropertyId, ...vals })
            showToast('Floor/Unit added', 'success')
          }
          setUnitModal({ open: false, item: null })
        }}
      />

      {/* Add Monthly Expense Modal (Individual or Shared Split) */}
      <Modal
        open={expModalOpen}
        onClose={() => setExpModalOpen(false)}
        title="Add Monthly Expense"
        subtitle={`${selectedPropertyName} · House Maintenance & Other Expenses`}
      >
        <form onSubmit={handleSaveExpense} noValidate className="space-y-3">
          {expError && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {expError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormSelect
              id="exp-group"
              label="Expense Group"
              value={expForm.expenseGroup}
              onChange={(e) => {
                const group = e.target.value
                const firstCat =
                  group === 'House Maintenance'
                    ? HOUSE_MAINTENANCE_CATEGORIES[0]
                    : OTHER_EXPENSE_CATEGORIES[0]
                setExpForm((prev) => ({
                  ...prev,
                  expenseGroup: group,
                  category: firstCat,
                }))
              }}
              options={[
                { value: 'House Maintenance', label: 'House Maintenance' },
                { value: 'Other Expenses', label: 'Other Expenses' },
              ]}
            />
            <FormSelect
              id="exp-cat"
              label="Category"
              value={expForm.category}
              onChange={(e) =>
                setExpForm((prev) => ({ ...prev, category: e.target.value }))
              }
              options={activeCategories.map((c) => ({ value: c, label: c }))}
            />
          </div>

          <FormInput
            id="exp-title"
            label="Description"
            value={expForm.title}
            onChange={(e) => setExpForm((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="e.g. Monthly Lift Service or AC Repair"
          />

          <div className="grid grid-cols-3 gap-2.5">
            <FormSelect
              id="exp-month"
              label="Month"
              value={expForm.month}
              onChange={(e) => setExpForm((prev) => ({ ...prev, month: e.target.value }))}
              options={MONTHS.map((m) => ({ value: m, label: m }))}
            />
            <FormInput
              id="exp-amount"
              label="Amount (PKR)"
              type="number"
              value={expForm.amount}
              onChange={(e) => setExpForm((prev) => ({ ...prev, amount: e.target.value }))}
              placeholder="15000"
            />
            <FormSelect
              id="exp-status"
              label="Status"
              value={expForm.status}
              onChange={(e) => setExpForm((prev) => ({ ...prev, status: e.target.value }))}
              options={[
                { value: 'Unpaid', label: 'Unpaid' },
                { value: 'Paid', label: 'Paid' },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormSelect
              id="exp-scope"
              label="Expense Scope"
              value={expForm.scope}
              onChange={(e) => setExpForm((prev) => ({ ...prev, scope: e.target.value }))}
              options={[
                { value: 'Individual', label: 'Individual Floor / Unit' },
                { value: 'Shared', label: 'Shared Across Units' },
              ]}
            />

            {expForm.scope === 'Individual' ? (
              <SearchableSelect
                id="exp-unit"
                label="Select Unit Number & Floor"
                value={expForm.unitId}
                placeholder="Select unit..."
                searchPlaceholder="Search by unit number or floor..."
                onChange={(uid) =>
                  setExpForm((prev) => ({ ...prev, unitId: uid }))
                }
                options={propertyUnits.map((u) => ({
                  value: u.id,
                  label: `${u.unitNumber || u.id} – ${u.floorName}`,
                  sublabel: u.status === 'Vacant' ? 'Vacant' : u.occupantName,
                }))}
              />
            ) : (
              <FormSelect
                id="exp-split"
                label="Cost Split Method"
                value={expForm.splitType}
                onChange={(e) => {
                  const nextSplit = e.target.value
                  setExpForm((prev) => ({ ...prev, splitType: nextSplit }))
                  if (nextSplit === 'Custom' && propertyUnits.length > 0) {
                    const totalAmt = Number(expForm.amount || 0)
                    const base = Math.floor(totalAmt / propertyUnits.length)
                    const rem = totalAmt - base * propertyUnits.length
                    const customInit = {}
                    propertyUnits.forEach((u, idx) => {
                      customInit[u.id] = totalAmt > 0 ? String(idx === 0 ? base + rem : base) : ''
                    })
                    setSplitInputs(customInit)
                  }
                }}
                options={[
                  { value: 'Equal', label: 'Equal Split' },
                  { value: 'Percentage', label: 'Percentage (%)' },
                  { value: 'Custom', label: 'Custom PKR Amounts' },
                ]}
              />
            )}
          </div>

          {/* Shared Split Preview / Inputs */}
          {expForm.scope === 'Shared' && propertyUnits.length > 0 && (
            <div className="dz-elevated space-y-2 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#7C5DFA] dark:text-[#20E370]">
                <Split className="h-3.5 w-3.5" />
                <span>Unit Allocation ({expForm.splitType})</span>
              </div>
              {propertyUnits.map((u) => {
                const totalAmt = Number(expForm.amount || 0)
                const equalShare = Math.round(totalAmt / propertyUnits.length)
                return (
                  <div key={u.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-slate-600 dark:text-[#F1F0F9]">
                      {u.floorName} · {u.occupantName}
                    </span>
                    {expForm.splitType === 'Equal' ? (
                      <span className="tabular-nums font-bold">{formatPKR(equalShare)}</span>
                    ) : (
                      <input
                        type="number"
                        value={splitInputs[u.id] ?? ''}
                        onChange={(e) =>
                          setSplitInputs((prev) => ({ ...prev, [u.id]: e.target.value }))
                        }
                        placeholder={expForm.splitType === 'Percentage' ? '%' : 'PKR'}
                        className="w-24 rounded-lg border border-[#E5EAF2] bg-white px-2 py-1 text-right text-xs dark:border-[#353254] dark:bg-[#1A182B]"
                      />
                    )}
                  </div>
                )
              })}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setExpModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Save Expense
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Expense & Per-Unit Allocation Modal */}
      <ViewDetailsModal
        open={Boolean(viewExpense)}
        onClose={() => setViewExpense(null)}
        title={viewExpense?.title || 'Expense Details'}
        subtitle={viewExpense ? `${viewExpense.expenseGroup} · ${viewExpense.category}` : ''}
        details={
          viewExpense
            ? [
                { label: 'Expense ID', value: viewExpense.id },
                { label: 'Month', value: viewExpense.month },
                { label: 'Total Amount', value: formatPKR(viewExpense.amount) },
                { label: 'Split Type', value: viewExpense.splitType },
                { label: 'Status', value: <StatusBadge label={viewExpense.status} /> },
                { label: 'Date', value: viewExpense.date },
              ]
            : []
        }
        extraContent={
          viewExpense && (
            <div className="dz-elevated space-y-2 rounded-xl p-3">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
                <Building2 className="h-3.5 w-3.5" />
                Per-Unit Cost Breakdown
              </p>
              {Object.entries(viewExpense.allocations || {}).map(([uId, amt]) => (
                <div key={uId} className="flex justify-between text-xs">
                  <span>{getUnitLabel(uId)}</span>
                  <span className="tabular-nums font-bold text-[#20E370]">
                    {formatPKR(amt)}
                  </span>
                </div>
              ))}
            </div>
          )
        }
      />

      <ConfirmDialog
        open={Boolean(deleteUnitTarget)}
        onClose={() => setDeleteUnitTarget(null)}
        onConfirm={() => {
          if (deleteUnitTarget) {
            deleteUnit(deleteUnitTarget.id)
            showToast('Floor/Unit removed', 'info')
          }
        }}
        title="Remove Floor / Unit?"
        message="This removes the floor/unit from the property configuration."
        confirmLabel="Remove"
        variant="danger"
      />

      <ConfirmDialog
        open={Boolean(deleteExpTarget)}
        onClose={() => setDeleteExpTarget(null)}
        onConfirm={() => {
          if (deleteExpTarget) {
            deleteExpense(deleteExpTarget.id)
            showToast('Expense deleted', 'info')
          }
        }}
        title="Delete Monthly Expense?"
        message="This removes the selected expense record from history."
        confirmLabel="Delete"
        variant="danger"
      />

      <RecordPaymentModal
        open={Boolean(payExpenseTarget)}
        onClose={() => setPayExpenseTarget(null)}
        preset={
          payExpenseTarget
            ? {
                sourceType: 'Expense',
                sourceId: payExpenseTarget.id,
                propertyName: selectedPropertyName,
                unitName: getUnitLabel(payExpenseTarget.unitId),
                payerName: getUnitLabel(payExpenseTarget.unitId),
                purpose: payExpenseTarget.title,
                totalDue: payExpenseTarget.amount,
              }
            : undefined
        }
        onRecorded={(rcp) => setGeneratedReceipt(rcp)}
      />

      <ReceiptModal
        open={Boolean(generatedReceipt)}
        onClose={() => setGeneratedReceipt(null)}
        receipt={generatedReceipt}
      />
    </div>
  )
}

