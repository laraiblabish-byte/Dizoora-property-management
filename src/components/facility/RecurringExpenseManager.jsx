import { useState } from 'react'
import { Play, Plus, Printer, Repeat } from 'lucide-react'
import { useExpenses } from '../../context/useExpenses'
import { useFacility } from '../../context/useFacility'
import { StatusBadge } from '../StatusBadge'
import { Button } from '../ui/Button'
import { DataTable } from '../ui/DataTable'
import { Modal } from '../ui/Modal'
import { FormInput, FormSelect } from '../ui/FormInput'
import { formatPKR } from '../../utils/currency'
import { printTableReport } from '../../utils/printReport'

export function RecurringExpenseManager() {
  const { expenseProperties } = useExpenses()
  const {
    recurringTemplates,
    generatedKeys,
    addRecurringTemplate,
    toggleRecurringTemplate,
    generateRecurringForMonth,
  } = useFacility()

  const [month, setMonth] = useState('Dec 2026')
  const [propertyFilter, setPropertyFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    propertyId: expenseProperties[0]?.id || '',
    title: '',
    expenseGroup: 'Other Expenses',
    category: 'Security',
    amount: '35000',
    splitType: 'Equal',
  })

  const getPropName = (id) =>
    expenseProperties.find((p) => p.id === id)?.name || id

  const handleAdd = (e) => {
    e.preventDefault()
    if (!form.title.trim() || Number(form.amount) <= 0) return
    addRecurringTemplate(form)
    setModalOpen(false)
  }

  const columns = [
    {
      key: 'title',
      label: 'Recurring Template',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-[#F1F0F9]">{r.title}</p>
          <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
            {getPropName(r.propertyId)} · {r.category}
          </p>
        </div>
      ),
    },
    { key: 'splitType', label: 'Allocation' },
    {
      key: 'amount',
      label: 'Monthly Amount',
      align: 'right',
      render: (r) => <span className="tabular-nums font-bold">{formatPKR(r.amount)}</span>,
    },
    {
      key: 'generated',
      label: `${month} Status`,
      render: (r) => (
        <StatusBadge label={generatedKeys[`${r.id}::${month}`] ? 'Paid' : 'Pending'} />
      ),
    },
    {
      key: 'active',
      label: 'Automation',
      align: 'right',
      render: (r) => (
        <Button
          size="sm"
          variant={r.active ? 'secondary' : 'ghost'}
          onClick={() => toggleRecurringTemplate(r.id)}
        >
          {r.active ? 'Active' : 'Paused'}
        </Button>
      ),
    },
  ]

  return (
    <div className="dz-card space-y-4 rounded-2xl p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Repeat className="h-4 w-4 text-[#20E370]" />
          <div>
            <h3 className="font-display text-base font-bold text-[#172033] dark:text-[#F1F0F9]">
              Recurring Monthly Expense Automation
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
              Auto-generate Security, Lift, Generator &amp; Common-Area expenses with duplicate protection
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            aria-label="Filter recurring expenses by property"
            className="rounded-xl border border-[#E5EAF2] bg-white px-3 py-2 text-xs font-medium text-[#172033] focus:border-[#7C5DFA] focus:outline-none dark:border-[#353254] dark:bg-[#1A182B] dark:text-[#F1F0F9]"
          >
            <option value="all">All Properties</option>
            {expenseProperties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            aria-label="Select generation month"
            className="rounded-xl border border-[#E5EAF2] bg-white px-3 py-2 text-xs font-semibold text-[#172033] dark:border-[#353254] dark:bg-[#1A182B] dark:text-[#F1F0F9]"
          >
            <option value="Dec 2026">Dec 2026</option>
            <option value="Nov 2026">Nov 2026</option>
            <option value="Jan 2027">Jan 2027</option>
          </select>
          <Button size="sm" onClick={() => generateRecurringForMonth(month)}>
            <Play className="h-3.5 w-3.5" />
            Generate {month}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              const visibleRows =
                propertyFilter === 'all'
                  ? recurringTemplates
                  : recurringTemplates.filter((t) => t.propertyId === propertyFilter)
              printTableReport({
                title: 'Recurring Monthly Expense Automation',
                subtitle: 'Active & paused recurring monthly expense templates',
                meta: [
                  {
                    label: 'Property',
                    value: propertyFilter === 'all' ? 'All Properties' : getPropName(propertyFilter),
                  },
                  { label: 'Target Month', value: month },
                ],
                columns: [
                  { label: 'Template', key: 'title' },
                  { label: 'Property', getValue: (r) => getPropName(r.propertyId) },
                  { label: 'Category', key: 'category' },
                  { label: 'Split Type', key: 'splitType' },
                  { label: 'Status', getValue: (r) => (r.active ? 'Active' : 'Paused') },
                  { label: 'Monthly Amount', align: 'right', getValue: (r) => formatPKR(r.amount) },
                ],
                rows: visibleRows,
              })
            }}
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              if (propertyFilter !== 'all') {
                setForm((p) => ({ ...p, propertyId: propertyFilter }))
              }
              setModalOpen(true)
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            New Template
          </Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={
          propertyFilter === 'all'
            ? recurringTemplates
            : recurringTemplates.filter((t) => t.propertyId === propertyFilter)
        }
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Recurring Monthly Expense"
      >
        <form onSubmit={handleAdd} className="space-y-3">
          <FormSelect
            id="rec-prop"
            label="Property"
            value={form.propertyId}
            onChange={(e) => setForm((p) => ({ ...p, propertyId: e.target.value }))}
            options={expenseProperties.map((p) => ({ value: p.id, label: p.name }))}
          />
          <FormInput
            id="rec-title"
            label="Expense Title"
            required
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g. Common Area Corridor Cleaning"
          />
          <div className="grid grid-cols-2 gap-3">
            <FormSelect
              id="rec-cat"
              label="Category"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              options={[
                { value: 'Cleaning', label: 'Cleaning' },
                { value: 'Security', label: 'Security' },
                { value: 'Lift', label: 'Lift' },
                { value: 'Generator', label: 'Generator' },
                { value: 'Gardener', label: 'Common Area / Gardener' },
                { value: 'Maid Salary', label: 'Maid / Janitorial' },
              ]}
            />
            <FormInput
              id="rec-amt"
              label="Monthly Amount (PKR)"
              type="number"
              required
              value={form.amount}
              onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Save Template
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

