import { useMemo, useState } from 'react'
import {
  Download,
  Lock,
  Pencil,
  Plus,
  Printer,
  Receipt,
  Trash2,
} from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { useExpenses } from '../../context/useExpenses'
import { usePayments } from '../../context/usePayments'
import { useToast } from '../../context/useToast'
import { ROLES } from '../../data/mockUsers'
import { printTableReport } from '../../utils/printReport'
import { StatusBadge } from '../StatusBadge'
import { Button } from '../ui/Button'
import { DataTable } from '../ui/DataTable'
import { SearchFilterBar } from '../ui/SearchFilterBar'
import { ConfirmDialog, Modal } from '../ui/Modal'
import { FormInput, FormSelect } from '../ui/FormInput'
import { RecordPaymentModal } from './RecordPaymentModal'
import { ReceiptModal } from './ReceiptModal'
import { formatPKR } from '../../utils/currency'
import { exportToCSV } from '../../utils/exportReport'

export function PaymentHistoryManager() {
  const { user } = useAuth()
  const { expenseProperties, assignedPropertyIds } = useExpenses()
  const { payments, summary, updatePayment, deletePayment } = usePayments()
  const { showToast } = useToast()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [propertyFilter, setPropertyFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')

  const [recordOpen, setRecordOpen] = useState(false)
  const [activeReceipt, setActiveReceipt] = useState(null)

  // Guarded Edit / Delete states
  const [editTarget, setEditTarget] = useState(null)
  const [editConfirmOpen, setEditConfirmOpen] = useState(false)
  const [editForm, setEditForm] = useState({ method: 'Bank Transfer', status: 'Paid', notes: '' })
  const [deleteTarget, setDeleteTarget] = useState(null)

  const propertyOptions = useMemo(
    () => [
      { value: 'all', label: 'All Properties' },
      ...expenseProperties.map((p) => ({ value: p.id, label: p.name })),
    ],
    [expenseProperties]
  )

  const roleScopedPayments = useMemo(() => {
    if (!assignedPropertyIds) return payments
    return payments.filter((p) => {
      const pid =
        p.propertyId ||
        expenseProperties.find((prop) => prop.name === p.propertyName)?.id ||
        ''
      return pid && assignedPropertyIds.has(pid)
    })
  }, [payments, assignedPropertyIds, expenseProperties])

  const propertyScopedPayments = useMemo(() => {
    if (propertyFilter === 'all') return roleScopedPayments
    return roleScopedPayments.filter(
      (p) =>
        (p.propertyId ||
          expenseProperties.find((prop) => prop.name === p.propertyName)?.id ||
          '') === propertyFilter
    )
  }, [roleScopedPayments, propertyFilter, expenseProperties])

  const displayedSummary = useMemo(() => {
    if (propertyFilter === 'all' && !assignedPropertyIds) return summary
    return {
      collected: propertyScopedPayments.reduce((s, p) => s + Number(p.amountPaid || 0), 0),
      pendingBalance: propertyScopedPayments
        .filter((p) => p.status !== 'Paid')
        .reduce((s, p) => s + Number(p.remainingBalance || 0), 0),
      overdueBalance: propertyScopedPayments
        .filter((p) => p.status === 'Overdue')
        .reduce((s, p) => s + Number(p.remainingBalance || 0), 0),
      receiptCount: propertyScopedPayments.length,
    }
  }, [propertyFilter, assignedPropertyIds, summary, propertyScopedPayments])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return propertyScopedPayments.filter((p) => {
      if (statusFilter !== 'all' && p.status.toLowerCase() !== statusFilter) return false
      if (typeFilter !== 'all' && p.sourceType !== typeFilter) return false
      if (dateFilter && p.paymentDate !== dateFilter) return false
      return (
        p.receiptNumber.toLowerCase().includes(q) ||
        p.payerName.toLowerCase().includes(q) ||
        p.purpose.toLowerCase().includes(q) ||
        p.propertyName.toLowerCase().includes(q) ||
        (p.unitName || '').toLowerCase().includes(q) ||
        (p.ownerName || '').toLowerCase().includes(q)
      )
    })
  }, [propertyScopedPayments, search, statusFilter, typeFilter, dateFilter])

  // Maintenance Staff has no access to confidential financial records
  if (user?.role === ROLES.STAFF) {
    return (
      <div className="dz-card flex flex-col items-center justify-center rounded-2xl p-8 text-center">
        <Lock className="h-8 w-8 text-rose-500" />
        <h3 className="mt-3 font-display text-sm font-bold text-[#172033] dark:text-[#F1F0F9]">
          Restricted Financial Records
        </h3>
        <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-[#9A96B8]">
          Maintenance Staff accounts do not have permission to view payment history or receipts.
        </p>
      </div>
    )
  }

  const columns = [
    {
      key: 'receiptNumber',
      label: 'Receipt',
      render: (r) => (
        <button
          type="button"
          onClick={() => setActiveReceipt(r)}
          className="font-bold text-[#7C5DFA] hover:underline dark:text-[#20E370]"
        >
          {r.receiptNumber}
        </button>
      ),
    },
    {
      key: 'purpose',
      label: 'Purpose & Property',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-[#F1F0F9]">{r.purpose}</p>
          <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
            {r.propertyName} · {r.unitName} · {r.payerName}
          </p>
        </div>
      ),
    },
    { key: 'method', label: 'Method' },
    { key: 'paymentDate', label: 'Date' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge label={r.status} />,
    },
    {
      key: 'amountPaid',
      label: 'Paid / Balance',
      align: 'right',
      render: (r) => (
        <div>
          <p className="tabular-nums font-bold text-emerald-600 dark:text-[#20E370]">
            {formatPKR(r.amountPaid)}
          </p>
          {r.remainingBalance > 0 && (
            <p className="tabular-nums text-[10px] text-amber-600 dark:text-[#F5B731]">
              Bal: {formatPKR(r.remainingBalance)}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveReceipt(r)}
            title="View Digital Receipt"
            aria-label="View digital receipt"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#7C5DFA] dark:text-[#9A96B8] dark:hover:bg-[#2E2B4A] dark:hover:text-[#20E370]"
          >
            <Receipt className="h-3.5 w-3.5" />
          </button>
          {user?.role === ROLES.MAIN_COMPANY && (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditTarget(r)
                  setEditForm({
                    method: r.method,
                    status: r.status,
                    notes: r.notes || '',
                  })
                }}
                title="Edit Payment"
                aria-label="Edit payment"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#7C5DFA] dark:text-[#9A96B8] dark:hover:bg-[#2E2B4A]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(r)}
                title="Delete Payment"
                aria-label="Delete payment"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-500 dark:text-[#9A96B8] dark:hover:bg-rose-500/15"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      {/* Financial Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="dz-card rounded-2xl p-3.5">
          <p className="text-[11px] font-medium text-slate-500 dark:text-[#9A96B8]">
            Total Collected
          </p>
          <p className="tabular-nums mt-1 font-display text-lg font-bold text-[#20E370]">
            {formatPKR(displayedSummary.collected)}
          </p>
        </div>
        <div className="dz-card rounded-2xl p-3.5">
          <p className="text-[11px] font-medium text-slate-500 dark:text-[#9A96B8]">
            Pending Balances
          </p>
          <p className="tabular-nums mt-1 font-display text-lg font-bold text-[#F5B731]">
            {formatPKR(displayedSummary.pendingBalance)}
          </p>
        </div>
        <div className="dz-card rounded-2xl p-3.5">
          <p className="text-[11px] font-medium text-slate-500 dark:text-[#9A96B8]">
            Overdue Balances
          </p>
          <p className="tabular-nums mt-1 font-display text-lg font-bold text-rose-500">
            {formatPKR(displayedSummary.overdueBalance)}
          </p>
        </div>
        <div className="dz-card rounded-2xl p-3.5">
          <p className="text-[11px] font-medium text-slate-500 dark:text-[#9A96B8]">
            Digital Receipts
          </p>
          <p className="tabular-nums mt-1 font-display text-lg font-bold text-[#7C5DFA] dark:text-[#A58EFF]">
            {displayedSummary.receiptCount}
          </p>
        </div>
      </div>

      {/* Payment History Table */}
      <div className="dz-card rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-sm font-bold text-[#172033] sm:text-base dark:text-[#F1F0F9]">
              Payment History &amp; Digital Receipts
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
              Click any receipt number to view, download, or print PDF
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                printTableReport({
                  title: 'Payments & Receipts',
                  subtitle: 'Verified payment ledger and receipt history',
                  meta: [
                    { label: 'Category', value: typeFilter === 'all' ? 'All Categories' : typeFilter },
                    { label: 'Status', value: statusFilter === 'all' ? 'All' : statusFilter },
                  ],
                  columns: [
                    { label: 'Receipt', key: 'receiptNumber' },
                    { label: 'Type', key: 'sourceType' },
                    { label: 'Property', key: 'propertyName' },
                    { label: 'Unit', key: 'unitName' },
                    { label: 'Payer', key: 'payerName' },
                    { label: 'Date', key: 'paymentDate' },
                    { label: 'Status', key: 'status' },
                    { label: 'Paid', align: 'right', getValue: (r) => formatPKR(r.amountPaid) },
                    { label: 'Balance', align: 'right', getValue: (r) => formatPKR(r.remainingBalance) },
                  ],
                  rows: filtered,
                })
              }
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                exportToCSV(
                  'dizoora-payment-history',
                  ['Receipt', 'Type', 'Property', 'Unit', 'Payer', 'Purpose', 'Date', 'Method', 'Paid (PKR)', 'Balance (PKR)', 'Status'],
                  filtered.map((p) => [
                    p.receiptNumber,
                    p.sourceType,
                    p.propertyName,
                    p.unitName,
                    p.payerName,
                    p.purpose,
                    p.paymentDate,
                    p.method,
                    p.amountPaid,
                    p.remainingBalance,
                    p.status,
                  ])
                )
                showToast('Payment history CSV exported', 'success')
              }}
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
            <Button size="sm" onClick={() => setRecordOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              {user?.role === ROLES.COMPANY ? 'Submit Expense Claim' : 'Record Payment'}
            </Button>
          </div>
        </div>

        <div className="mb-4 space-y-2.5">
          <SearchFilterBar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search receipt, tenant, owner, property..."
            filters={[
              { label: 'All', value: 'all' },
              { label: 'Paid', value: 'paid' },
              { label: 'Partially Paid', value: 'partially paid' },
              { label: 'Pending', value: 'pending' },
              { label: 'Overdue', value: 'overdue' },
            ]}
            activeFilter={statusFilter}
            onFilterChange={setStatusFilter}
            dropdownOptions={propertyOptions}
            dropdownValue={propertyFilter}
            onDropdownChange={setPropertyFilter}
          />

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by payment type"
              className="rounded-xl border border-[#E5EAF2] bg-white px-3 py-1.5 text-xs font-medium text-[#172033] focus:border-[#7C5DFA] focus:outline-none dark:border-[#353254] dark:bg-[#1A182B] dark:text-[#F1F0F9]"
            >
              <option value="all">All Categories</option>
              <option value="Rent">Rent</option>
              <option value="Bill">Monthly Bills</option>
              <option value="Tax">Property &amp; Shop Taxes</option>
              <option value="Expense">Unit Expenses</option>
              <option value="Claim">Maintenance Claims</option>
            </select>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter by payment date"
              className="rounded-xl border border-[#E5EAF2] bg-white px-3 py-1.5 text-xs font-medium text-[#172033] focus:border-[#7C5DFA] focus:outline-none dark:border-[#353254] dark:bg-[#1A182B] dark:text-[#F1F0F9]"
            />

            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="text-xs font-semibold text-[#7C5DFA] hover:underline"
              >
                Clear date
              </button>
            )}
          </div>
        </div>

        <DataTable columns={columns} data={filtered} />
      </div>

      {/* Record Payment Modal */}
      <RecordPaymentModal
        open={recordOpen}
        onClose={() => setRecordOpen(false)}
        preset={
          user?.role === ROLES.COMPANY
            ? {
                sourceType: 'Claim',
                payerName: user.organization,
                ...(propertyFilter !== 'all' ? { propertyId: propertyFilter } : {}),
              }
            : propertyFilter !== 'all'
              ? { propertyId: propertyFilter }
              : undefined
        }
        onRecorded={(rcp) => setActiveReceipt(rcp)}
      />

      {/* Digital Receipt Viewer */}
      <ReceiptModal
        open={Boolean(activeReceipt)}
        onClose={() => setActiveReceipt(null)}
        receipt={activeReceipt}
      />

      {/* Edit Payment Modal */}
      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit Payment Record"
        subtitle={editTarget?.receiptNumber}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => setEditConfirmOpen(true)}>
              Review &amp; Save
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <FormSelect
            id="edit-pay-method"
            label="Payment Method"
            value={editForm.method}
            onChange={(e) => setEditForm((p) => ({ ...p, method: e.target.value }))}
            options={[
              { value: 'Bank Transfer', label: 'Bank Transfer' },
              { value: 'Cash', label: 'Cash' },
              { value: 'Online', label: 'Online' },
              { value: 'Cheque', label: 'Cheque' },
            ]}
          />
          <FormSelect
            id="edit-pay-status"
            label="Status"
            value={editForm.status}
            onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value }))}
            options={[
              { value: 'Paid', label: 'Paid' },
              { value: 'Partially Paid', label: 'Partially Paid' },
              { value: 'Pending', label: 'Pending' },
              { value: 'Overdue', label: 'Overdue' },
            ]}
          />
          <FormInput
            id="edit-pay-notes"
            label="Audit Note"
            value={editForm.notes}
            onChange={(e) => setEditForm((p) => ({ ...p, notes: e.target.value }))}
          />
        </div>
      </Modal>

      {/* Edit Confirmation */}
      <ConfirmDialog
        open={editConfirmOpen}
        onClose={() => setEditConfirmOpen(false)}
        onConfirm={() => {
          if (editTarget) {
            updatePayment(editTarget.id, editForm)
            setEditTarget(null)
          }
        }}
        title="Confirm Payment Modification?"
        message="Editing a financial receipt will be logged in the audit history."
        confirmLabel="Confirm Update"
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deletePayment(deleteTarget.id)
        }}
        title="Delete Payment Record?"
        message="Deleting a financial payment record is permanent for this session and will be recorded in the audit log."
        confirmLabel="Delete Payment"
        variant="danger"
      />
    </div>
  )
}

