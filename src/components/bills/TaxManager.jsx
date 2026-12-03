import { useMemo, useState } from 'react'
import { Landmark, Plus, Printer, Receipt } from 'lucide-react'
import { useMainCompany } from '../../context/useMainCompany'
import { useExpenses } from '../../context/useExpenses'
import { usePayments } from '../../context/usePayments'
import { useToast } from '../../context/useToast'
import { printTableReport } from '../../utils/printReport'
import { StatusBadge } from '../StatusBadge'
import { Button } from '../ui/Button'
import { DataTable } from '../ui/DataTable'
import { SearchFilterBar } from '../ui/SearchFilterBar'
import { ConfirmDialog, Modal } from '../ui/Modal'
import { FormInput, FormSelect } from '../ui/FormInput'
import { SearchableSelect } from '../ui/SearchableSelect'
import { RowActions, ViewDetailsModal } from '../ui/CrudHelpers'
import { RecordPaymentModal } from '../payments/RecordPaymentModal'
import { formatPKR } from '../../utils/currency'
import { getFourthOfMonthDueDate } from '../../utils/billDueDate'

const TAX_GROUPS = ['Shop Tax', 'Property Tax', 'Other Tax']
const TAX_TYPES = [
  'Shop / Commercial Tax',
  'Provincial Property Tax',
  'Municipal / Town Tax',
  'Withholding Tax',
  'Annual Land Tax',
]

export function TaxManager() {
  const { taxes, addTax, updateTax, deleteTax, owners, tenants } = useMainCompany()
  const { expenseProperties, units } = useExpenses()
  const { payments } = usePayments()
  const { showToast } = useToast()

  const [taxGroupTab, setTaxGroupTab] = useState('all')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [propertyFilter, setPropertyFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTax, setEditingTax] = useState(null)
  const [viewTax, setViewTax] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [payTarget, setPayTarget] = useState(null)

  const allowedPropIds = useMemo(
    () => new Set(expenseProperties.map((p) => p.id)),
    [expenseProperties]
  )

  const getPropName = (id) =>
    expenseProperties.find((p) => p.id === id)?.name || id

  const resolveDefaultPayer = (propId, unitId) => {
    const prop = expenseProperties.find((p) => p.id === propId)
    const unit = unitId && unitId !== 'BUILDING' ? units.find((u) => u.id === unitId) : null
    if (unit) {
      const tenant = tenants.find(
        (t) => t.unitId === unit.id || (t.propertyId === propId && t.unit === unit.unitNumber)
      )
      if (tenant?.name) return tenant.name
      if (unit.occupantName && !/^vacant/i.test(String(unit.occupantName).trim())) {
        return unit.occupantName
      }
    }
    const owner = owners.find((o) => o.id === prop?.ownerId)
    return owner?.name || 'Property Owner'
  }

  const [form, setForm] = useState({
    title: '',
    taxGroup: 'Shop Tax',
    taxType: 'Shop / Commercial Tax',
    propertyId: expenseProperties[0]?.id || '',
    unitId: 'BUILDING',
    payerName: resolveDefaultPayer(expenseProperties[0]?.id || '', 'BUILDING'),
    amount: '',
    dueDate: getFourthOfMonthDueDate(),
    status: 'Pending',
  })

  const scopedTaxes = useMemo(
    () => taxes.filter((t) => allowedPropIds.has(t.propertyId)),
    [taxes, allowedPropIds]
  )

  const summary = useMemo(() => {
    let total = 0
    let shopTotal = 0
    let propertyTotal = 0
    let paidTotal = 0
    scopedTaxes.forEach((t) => {
      const amt = Number(t.amount || 0)
      total += amt
      if (t.taxGroup === 'Shop Tax') shopTotal += amt
      else propertyTotal += amt
      if (t.status === 'Paid') paidTotal += amt
    })
    return { total, shopTotal, propertyTotal, paidTotal }
  }, [scopedTaxes])

  const filteredTaxes = useMemo(() => {
    const q = search.trim().toLowerCase()
    return scopedTaxes.filter((t) => {
      if (taxGroupTab !== 'all' && t.taxGroup !== taxGroupTab) return false
      if (propertyFilter !== 'all' && t.propertyId !== propertyFilter) return false
      if (statusFilter !== 'all' && t.status.toLowerCase() !== statusFilter) return false
      if (!q) return true
      return (
        t.title.toLowerCase().includes(q) ||
        (t.taxType || '').toLowerCase().includes(q) ||
        getPropName(t.propertyId).toLowerCase().includes(q) ||
        (t.unitNumber || '').toLowerCase().includes(q) ||
        (t.payerName || '').toLowerCase().includes(q)
      )
    })
  }, [scopedTaxes, taxGroupTab, propertyFilter, statusFilter, search, expenseProperties])

  const propUnits = useMemo(
    () => units.filter((u) => u.propertyId === form.propertyId),
    [units, form.propertyId]
  )

  const openAddModal = () => {
    const initialPropId =
      propertyFilter !== 'all' ? propertyFilter : expenseProperties[0]?.id || ''
    const firstUnit = units.find((u) => u.propertyId === initialPropId)
    const defaultGroup = taxGroupTab !== 'all' ? taxGroupTab : 'Shop Tax'
    const defaultUnitId = defaultGroup === 'Shop Tax' && firstUnit ? firstUnit.id : 'BUILDING'
    setEditingTax(null)
    setForm({
      title: '',
      taxGroup: defaultGroup,
      taxType: defaultGroup === 'Shop Tax' ? 'Shop / Commercial Tax' : 'Provincial Property Tax',
      propertyId: initialPropId,
      unitId: defaultUnitId,
      payerName: resolveDefaultPayer(initialPropId, defaultUnitId),
      amount: '',
      dueDate: getFourthOfMonthDueDate(),
      status: 'Pending',
    })
    setModalOpen(true)
  }

  const openEditModal = (tax) => {
    setEditingTax(tax)
    setForm({
      title: tax.title || '',
      taxGroup: tax.taxGroup || 'Property Tax',
      taxType: tax.taxType || 'Provincial Property Tax',
      propertyId: tax.propertyId || expenseProperties[0]?.id || '',
      unitId: tax.unitId || 'BUILDING',
      payerName: tax.payerName || resolveDefaultPayer(tax.propertyId, tax.unitId || 'BUILDING'),
      amount: String(tax.amount ?? ''),
      dueDate: tax.dueDate || getFourthOfMonthDueDate(),
      status: tax.status || 'Pending',
    })
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.propertyId || !form.amount) {
      showToast('Please fill in Tax Title, Property, and Amount', 'error')
      return
    }
    const cleanUnitId = form.unitId && form.unitId !== 'BUILDING' ? form.unitId : ''
    const unit = cleanUnitId ? units.find((u) => u.id === cleanUnitId) : null
    const payload = {
      title: form.title.trim(),
      taxGroup: form.taxGroup,
      taxType: form.taxType,
      propertyId: form.propertyId,
      unitId: cleanUnitId,
      unitNumber: unit?.unitNumber || '',
      floorName: unit?.floorName || 'Building Wide',
      payerName: form.payerName.trim() || resolveDefaultPayer(form.propertyId, cleanUnitId),
      amount: Number(form.amount),
      dueDate: form.dueDate.trim() || getFourthOfMonthDueDate(),
      status: form.status,
    }
    if (editingTax) {
      updateTax(editingTax.id, payload)
      showToast('Tax record updated', 'success')
    } else {
      addTax(payload)
      showToast('Tax record added', 'success')
    }
    setModalOpen(false)
  }

  const getReceiptForTax = (taxId) =>
    payments.find((p) => p.sourceType === 'Tax' && p.sourceId === taxId)

  const columns = [
    {
      key: 'title',
      label: 'Tax Description',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-[#F1F0F9]">{r.title}</p>
          <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">{r.taxType}</p>
        </div>
      ),
    },
    {
      key: 'taxGroup',
      label: 'Tax Scope',
      render: (r) => <StatusBadge label={r.taxGroup} />,
    },
    {
      key: 'propertyId',
      label: 'Property & Unit',
      render: (r) => {
        const unit = r.unitId ? units.find((u) => u.id === r.unitId) : null
        return (
          <div>
            <p className="font-medium text-[#172033] dark:text-[#F1F0F9]">
              {getPropName(r.propertyId)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
              {unit ? `${unit.unitNumber} · ${unit.floorName}` : r.floorName || 'Entire Property'}
              {r.payerName ? ` · ${r.payerName}` : ''}
            </p>
          </div>
        )
      },
    },
    { key: 'dueDate', label: 'Due Date' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => {
        const receipt = getReceiptForTax(r.id)
        return (
          <div>
            <StatusBadge label={r.status} />
            {receipt && (
              <p className="mt-0.5 text-[10px] font-medium text-[#20E370]">
                {receipt.receiptNumber}
              </p>
            )}
          </div>
        )
      },
    },
    {
      key: 'amount',
      label: 'Amount',
      align: 'right',
      render: (r) => <span className="tabular-nums font-bold">{formatPKR(r.amount)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          {r.status !== 'Paid' && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setPayTarget(r)}
            >
              <Receipt className="h-3 w-3" />
              Pay
            </Button>
          )}
          <RowActions
            onView={() => setViewTax(r)}
            onEdit={() => openEditModal(r)}
            onDelete={() => setDeleteTarget(r)}
          />
        </div>
      ),
    },
  ]

  return (
    <div className="dz-card space-y-4 rounded-2xl p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#7C5DFA] dark:text-[#20E370]">
            <Landmark className="h-3.5 w-3.5" />
            Property &amp; Commercial Taxes
          </span>
          <h3 className="mt-0.5 font-display text-base font-bold text-[#172033] dark:text-[#F1F0F9]">
            Shop Taxes &amp; Property Taxes
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
            Manage shop taxes and property-level taxes linked to existing properties, units, and payment receipts
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            aria-label="Filter taxes by property"
            className="rounded-xl border border-[#E5EAF2] bg-white px-3 py-2 text-xs font-medium text-[#172033] focus:border-[#7C5DFA] focus:outline-none dark:border-[#353254] dark:bg-[#1A182B] dark:text-[#F1F0F9]"
          >
            <option value="all">All Properties</option>
            {expenseProperties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              printTableReport({
                title: 'Property & Shop Taxes',
                subtitle: 'Shop taxes and property-related tax records',
                meta: [
                  {
                    label: 'Property',
                    value: propertyFilter === 'all' ? 'All Properties' : getPropName(propertyFilter),
                  },
                  { label: 'Scope', value: taxGroupTab === 'all' ? 'All Taxes' : taxGroupTab },
                ],
                summary: [
                  { label: 'Total Taxes', value: formatPKR(summary.total) },
                  { label: 'Shop Taxes', value: formatPKR(summary.shopTotal) },
                  { label: 'Property Taxes', value: formatPKR(summary.propertyTotal) },
                  { label: 'Paid Taxes', value: formatPKR(summary.paidTotal) },
                ],
                columns: [
                  { label: 'Description', getValue: (r) => `${r.title} (${r.taxType})` },
                  { label: 'Scope', key: 'taxGroup' },
                  { label: 'Property', getValue: (r) => getPropName(r.propertyId) },
                  {
                    label: 'Unit / Floor',
                    getValue: (r) =>
                      r.unitNumber ? `${r.unitNumber} · ${r.floorName}` : r.floorName || 'Entire Property',
                  },
                  { label: 'Due Date', key: 'dueDate' },
                  { label: 'Status', key: 'status' },
                  { label: 'Amount', align: 'right', getValue: (r) => formatPKR(r.amount) },
                ],
                rows: filteredTaxes,
              })
            }
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </Button>
          <Button size="sm" onClick={openAddModal}>
            <Plus className="h-3.5 w-3.5" />
            Add Tax
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="dz-elevated rounded-xl p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
            Total Taxes
          </p>
          <p className="mt-1 font-display text-sm font-bold tabular-nums text-[#172033] dark:text-[#F1F0F9]">
            {formatPKR(summary.total)}
          </p>
        </div>
        <div className="dz-elevated rounded-xl p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
            Shop Taxes
          </p>
          <p className="mt-1 font-display text-sm font-bold tabular-nums text-[#7C5DFA] dark:text-[#A58EFF]">
            {formatPKR(summary.shopTotal)}
          </p>
        </div>
        <div className="dz-elevated rounded-xl p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
            Property Taxes
          </p>
          <p className="mt-1 font-display text-sm font-bold tabular-nums text-[#172033] dark:text-[#F1F0F9]">
            {formatPKR(summary.propertyTotal)}
          </p>
        </div>
        <div className="dz-elevated rounded-xl p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
            Paid Taxes
          </p>
          <p className="mt-1 font-display text-sm font-bold tabular-nums text-[#20E370]">
            {formatPKR(summary.paidTotal)}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E5EAF2] bg-[#F7F9FC] p-1 dark:border-[#353254] dark:bg-[#19182B]">
          {[
            ['all', 'All Taxes'],
            ['Shop Tax', 'Shop Taxes'],
            ['Property Tax', 'Property Taxes'],
            ['Other Tax', 'Other Taxes'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTaxGroupTab(key)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                taxGroupTab === key
                  ? 'bg-[#7C5DFA] text-white'
                  : 'text-slate-600 hover:text-[#172033] dark:text-[#9A96B8] dark:hover:text-[#F1F0F9]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search tax title, type, property, unit..."
        filters={[
          { label: 'All', value: 'all' },
          { label: 'Pending', value: 'pending' },
          { label: 'Due Soon', value: 'due soon' },
          { label: 'Overdue', value: 'overdue' },
          { label: 'Paid', value: 'paid' },
        ]}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
      />

      <DataTable columns={columns} data={filteredTaxes} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTax ? 'Edit Tax Record' : 'Add Tax Record'}
        subtitle="Link shop or property tax to existing property and unit records"
      >
        <form onSubmit={handleSave} className="space-y-3">
          <FormInput
            id="tax-title"
            label="Tax Description"
            required
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g. Shop #02 Commercial Tax / Q4 Property Tax"
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormSelect
              id="tax-group"
              label="Tax Scope"
              value={form.taxGroup}
              onChange={(e) => {
                const nextGroup = e.target.value
                setForm((p) => ({
                  ...p,
                  taxGroup: nextGroup,
                  taxType:
                    nextGroup === 'Shop Tax'
                      ? 'Shop / Commercial Tax'
                      : 'Provincial Property Tax',
                }))
              }}
              options={TAX_GROUPS.map((g) => ({ value: g, label: g }))}
            />
            <FormSelect
              id="tax-type"
              label="Tax Type"
              value={form.taxType}
              onChange={(e) => setForm((p) => ({ ...p, taxType: e.target.value }))}
              options={TAX_TYPES.map((t) => ({ value: t, label: t }))}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <SearchableSelect
              id="tax-prop"
              label="Property"
              value={form.propertyId}
              onChange={(pid) =>
                setForm((p) => ({
                  ...p,
                  propertyId: pid,
                  unitId: 'BUILDING',
                  payerName: resolveDefaultPayer(pid, 'BUILDING'),
                }))
              }
              options={expenseProperties.map((p) => ({
                value: p.id,
                label: p.name,
                sublabel: `${p.propertyType || 'Property'} · ${p.location}`,
              }))}
            />
            <SearchableSelect
              id="tax-unit"
              label="Unit / Shop (Optional)"
              value={form.unitId}
              onChange={(uid) =>
                setForm((p) => ({
                  ...p,
                  unitId: uid,
                  payerName: resolveDefaultPayer(p.propertyId, uid),
                }))
              }
              options={[
                {
                  value: 'BUILDING',
                  label: 'Entire Property / Building',
                  sublabel: getPropName(form.propertyId),
                },
                ...propUnits.map((u) => ({
                  value: u.id,
                  label: `${u.unitNumber || u.id} · ${u.floorName}`,
                  sublabel: u.status === 'Vacant' ? 'Vacant' : u.occupantName,
                })),
              ]}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormInput
              id="tax-payer"
              label="Taxpayer / Linked Party"
              value={form.payerName}
              onChange={(e) => setForm((p) => ({ ...p, payerName: e.target.value }))}
              placeholder="Auto-filled from Property / Unit"
            />
            <FormInput
              id="tax-amount"
              label="Tax Amount (PKR)"
              type="number"
              required
              value={form.amount}
              onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
              placeholder="45000"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormInput
              id="tax-due"
              label="Due Date"
              required
              value={form.dueDate}
              onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
              placeholder="Dec 10, 2026"
            />
            <FormSelect
              id="tax-status"
              label="Payment Status"
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              options={[
                { value: 'Pending', label: 'Pending' },
                { value: 'Due Soon', label: 'Due Soon' },
                { value: 'Overdue', label: 'Overdue' },
                { value: 'Paid', label: 'Paid' },
              ]}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              {editingTax ? 'Update Tax' : 'Save Tax'}
            </Button>
          </div>
        </form>
      </Modal>

      <ViewDetailsModal
        open={Boolean(viewTax)}
        onClose={() => setViewTax(null)}
        title="Tax Record Details"
        details={
          viewTax
            ? [
                { label: 'Tax ID', value: viewTax.id },
                { label: 'Description', value: viewTax.title },
                { label: 'Tax Scope', value: <StatusBadge label={viewTax.taxGroup} /> },
                { label: 'Tax Type', value: viewTax.taxType },
                { label: 'Property', value: getPropName(viewTax.propertyId) },
                {
                  label: 'Unit / Floor',
                  value: viewTax.unitNumber
                    ? `${viewTax.unitNumber} · ${viewTax.floorName}`
                    : 'Entire Property',
                },
                { label: 'Taxpayer', value: viewTax.payerName || '—' },
                { label: 'Due Date', value: viewTax.dueDate },
                { label: 'Amount', value: formatPKR(viewTax.amount) },
                { label: 'Status', value: <StatusBadge label={viewTax.status} /> },
              ]
            : []
        }
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteTax(deleteTarget.id)
            showToast('Tax record deleted', 'success')
          }
        }}
        title="Delete Tax Record?"
        message={`This will remove ${deleteTarget?.title || 'this tax record'} from Taxes.`}
        confirmLabel="Delete"
        variant="danger"
      />

      <RecordPaymentModal
        open={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        preset={
          payTarget
            ? {
                sourceType: 'Tax',
                sourceId: payTarget.id,
                propertyId: payTarget.propertyId,
                unitId: payTarget.unitId || '',
                payerName: payTarget.payerName || getPropName(payTarget.propertyId),
                totalDue: payTarget.amount,
                description: `${payTarget.title} (${payTarget.taxType})`,
              }
            : null
        }
      />
    </div>
  )
}
