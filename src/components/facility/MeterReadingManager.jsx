import { useMemo, useState } from 'react'
import { Droplets, Flame, Plus, Printer, Send, Trash2, Zap } from 'lucide-react'
import { useExpenses } from '../../context/useExpenses'
import { useFacility } from '../../context/useFacility'
import { useToast } from '../../context/useToast'
import { printTableReport } from '../../utils/printReport'
import { StatusBadge } from '../StatusBadge'
import { Button } from '../ui/Button'
import { DataTable } from '../ui/DataTable'
import { SearchFilterBar } from '../ui/SearchFilterBar'
import { ConfirmDialog, Modal } from '../ui/Modal'
import { FormInput, FormSelect } from '../ui/FormInput'
import { SearchableSelect } from '../ui/SearchableSelect'
import { formatPKR } from '../../utils/currency'

export function MeterReadingManager() {
  const { expenseProperties, units } = useExpenses()
  const { meterReadings, addMeterReading, postMeterToExpense, deleteMeterReading } =
    useFacility()
  const { showToast } = useToast()

  const [search, setSearch] = useState('')
  const [propertyFilter, setPropertyFilter] = useState('all')
  const [utilityFilter, setUtilityFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const [form, setForm] = useState({
    propertyId: expenseProperties[0]?.id || '',
    unitId: units[0]?.id || '',
    utilityType: 'Electricity',
    month: 'Dec 2026',
    previousReading: '14680',
    currentReading: '',
    ratePerUnit: '42',
    finalBill: '',
  })
  const [error, setError] = useState('')

  const propUnits = useMemo(
    () => units.filter((u) => u.propertyId === form.propertyId),
    [units, form.propertyId]
  )

  const getUnitLabel = (id) => {
    const u = units.find((x) => x.id === id)
    return u ? `${u.floorName} (${u.occupantName})` : id
  }
  const getPropName = (id) =>
    expenseProperties.find((p) => p.id === id)?.name || id

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return meterReadings.filter((m) => {
      if (propertyFilter !== 'all' && m.propertyId !== propertyFilter) {
        return false
      }
      if (utilityFilter !== 'all' && m.utilityType.toLowerCase() !== utilityFilter) {
        return false
      }
      const u = units.find((x) => x.id === m.unitId)
      const uLabel = u ? `${u.floorName} (${u.occupantName})` : m.unitId
      const pName =
        expenseProperties.find((p) => p.id === m.propertyId)?.name || m.propertyId
      return (
        uLabel.toLowerCase().includes(q) ||
        pName.toLowerCase().includes(q) ||
        m.month.toLowerCase().includes(q)
      )
    })
  }, [meterReadings, propertyFilter, search, utilityFilter, units, expenseProperties])

  const liveConsumption = Math.max(
    0,
    Number(form.currentReading || 0) - Number(form.previousReading || 0)
  )
  const calculatedRefBill = Math.round(liveConsumption * Number(form.ratePerUnit || 0))

  const handleSave = (e) => {
    e.preventDefault()
    setError('')
    try {
      addMeterReading(form)
      setForm((p) => ({ ...p, currentReading: '', finalBill: '' }))
      setModalOpen(false)
    } catch (err) {
      setError(err.message)
      showToast(err.message, 'error')
    }
  }

  const columns = [
    {
      key: 'utilityType',
      label: 'Utility',
      render: (r) => (
        <span className="inline-flex items-center gap-1.5 font-semibold">
          {r.utilityType === 'Electricity' ? (
            <Zap className="h-3.5 w-3.5 text-[#F5B731]" />
          ) : r.utilityType === 'Gas' ? (
            <Flame className="h-3.5 w-3.5 text-orange-500" />
          ) : (
            <Droplets className="h-3.5 w-3.5 text-[#20BFAF]" />
          )}
          {r.utilityType}
        </span>
      ),
    },
    {
      key: 'unitId',
      label: 'Property & Unit',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-[#F1F0F9]">
            {getPropName(r.propertyId)}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
            {getUnitLabel(r.unitId)}
          </p>
        </div>
      ),
    },
    { key: 'month', label: 'Month' },
    {
      key: 'currentReading',
      label: 'Readings (Prev → Curr)',
      render: (r) => (
        <span className="tabular-nums text-xs">
          {r.previousReading.toLocaleString()} → {r.currentReading.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'consumption',
      label: 'Units Used',
      render: (r) => (
        <span className="tabular-nums font-semibold text-[#7C5DFA] dark:text-[#A58EFF]">
          {Math.max(0, r.currentReading - r.previousReading).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'bill',
      label: 'Final Bill (PKR)',
      align: 'right',
      render: (r) => {
        const bill =
          r.finalBill !== undefined && r.finalBill !== ''
            ? Number(r.finalBill)
            : Math.round(Math.max(0, r.currentReading - r.previousReading) * r.ratePerUnit)
        return <span className="tabular-nums font-bold">{formatPKR(bill)}</span>
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-1">
          {r.postedToExpense ? (
            <StatusBadge label="Paid" />
          ) : (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => postMeterToExpense(r)}
            >
              <Send className="h-3 w-3" />
              Post Bill
            </Button>
          )}
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            aria-label="Delete meter reading"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/15"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="dz-card space-y-4 rounded-2xl p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C5DFA] dark:text-[#20E370]">
            Utility Meter Reading
          </span>
          <h3 className="mt-0.5 font-display text-base font-bold text-[#172033] dark:text-[#F1F0F9]">
            Electricity, Water &amp; Gas Meters per Unit
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
            Record meter readings with manual final bill entry and post to Unit-wise Expenses
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            aria-label="Filter meter readings by property"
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
                title: 'Utility Meter Readings',
                subtitle: 'Electricity, Water & Gas Meters per Unit',
                meta: [
                  {
                    label: 'Property',
                    value: propertyFilter === 'all' ? 'All Properties' : getPropName(propertyFilter),
                  },
                  { label: 'Utility', value: utilityFilter === 'all' ? 'All' : utilityFilter },
                ],
                columns: [
                  { label: 'Utility', key: 'utilityType' },
                  { label: 'Property', getValue: (r) => getPropName(r.propertyId) },
                  { label: 'Unit & Floor', getValue: (r) => getUnitLabel(r.unitId) },
                  { label: 'Month', key: 'month' },
                  {
                    label: 'Readings',
                    getValue: (r) => `${r.previousReading} -> ${r.currentReading}`,
                  },
                  {
                    label: 'Units Used',
                    align: 'right',
                    getValue: (r) => Math.max(0, r.currentReading - r.previousReading),
                  },
                  {
                    label: 'Status',
                    getValue: (r) => (r.postedToExpense ? 'Posted' : 'Pending'),
                  },
                  {
                    label: 'Final Bill',
                    align: 'right',
                    getValue: (r) =>
                      formatPKR(
                        r.finalBill !== undefined && r.finalBill !== ''
                          ? Number(r.finalBill)
                          : Math.round(
                              Math.max(0, r.currentReading - r.previousReading) * r.ratePerUnit
                            )
                      ),
                  },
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
            onClick={() => {
              if (propertyFilter !== 'all') {
                const firstUnit = units.find((u) => u.propertyId === propertyFilter)
                setForm((p) => ({
                  ...p,
                  propertyId: propertyFilter,
                  unitId: firstUnit?.id || '',
                }))
              }
              setModalOpen(true)
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Record Meter Reading
          </Button>
        </div>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search property, floor, month..."
        filters={[
          { label: 'All', value: 'all' },
          { label: 'Electricity', value: 'electricity' },
          { label: 'Water', value: 'water' },
          { label: 'Gas', value: 'gas' },
        ]}
        activeFilter={utilityFilter}
        onFilterChange={setUtilityFilter}
      />

      <DataTable columns={columns} data={filtered} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Meter Reading"
        subtitle="Enter meter readings and manual final bill amount"
      >
        <form onSubmit={handleSave} className="space-y-3">
          {error && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <SearchableSelect
              id="mtr-prop"
              label="Property"
              value={form.propertyId}
              onChange={(pid) => {
                const firstUnit = units.find((u) => u.propertyId === pid)?.id || ''
                setForm((p) => ({ ...p, propertyId: pid, unitId: firstUnit }))
              }}
              options={expenseProperties.map((p) => ({
                value: p.id,
                label: p.name,
                sublabel: p.location,
              }))}
            />
            <SearchableSelect
              id="mtr-unit"
              label="Unit Number & Floor"
              value={form.unitId}
              onChange={(uid) => setForm((p) => ({ ...p, unitId: uid }))}
              options={propUnits.map((u) => ({
                value: u.id,
                label: `${u.unitNumber || u.id} · ${u.floorName}`,
                sublabel: u.status === 'Vacant' ? 'Vacant' : u.occupantName,
              }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormSelect
              id="mtr-type"
              label="Utility Type"
              value={form.utilityType}
              onChange={(e) => {
                const nextType = e.target.value
                const defaultRate =
                  nextType === 'Electricity' ? '42' : nextType === 'Water' ? '110' : '185'
                setForm((p) => ({
                  ...p,
                  utilityType: nextType,
                  ratePerUnit: defaultRate,
                }))
              }}
              options={[
                { value: 'Electricity', label: 'Electricity (kWh)' },
                { value: 'Water', label: 'Water (Units)' },
                { value: 'Gas', label: 'Gas (Units)' },
              ]}
            />
            <FormSelect
              id="mtr-month"
              label="Billing Month"
              value={form.month}
              onChange={(e) => setForm((p) => ({ ...p, month: e.target.value }))}
              options={[
                { value: 'Dec 2026', label: 'Dec 2026' },
                { value: 'Nov 2026', label: 'Nov 2026' },
                { value: 'Oct 2026', label: 'Oct 2026' },
              ]}
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <FormInput
              id="mtr-prev"
              label="Previous"
              type="number"
              value={form.previousReading}
              onChange={(e) =>
                setForm((p) => ({ ...p, previousReading: e.target.value }))
              }
            />
            <FormInput
              id="mtr-curr"
              label="Current"
              type="number"
              value={form.currentReading}
              onChange={(e) =>
                setForm((p) => ({ ...p, currentReading: e.target.value }))
              }
              placeholder="15100"
            />
            <FormInput
              id="mtr-rate"
              label="Rate (PKR)"
              type="number"
              value={form.ratePerUnit}
              onChange={(e) => setForm((p) => ({ ...p, ratePerUnit: e.target.value }))}
            />
          </div>

          <FormInput
            id="mtr-final-bill"
            label="Final Bill (PKR) — Manual Entry"
            type="number"
            required
            value={form.finalBill}
            onChange={(e) => setForm((p) => ({ ...p, finalBill: e.target.value }))}
            placeholder={calculatedRefBill > 0 ? `Calculated ref: ${calculatedRefBill}` : 'Enter final bill in PKR'}
          />

          <div className="dz-elevated flex items-center justify-between rounded-xl p-3 text-xs">
            <span>
              Consumption: <strong className="tabular-nums">{liveConsumption}</strong> units
              {calculatedRefBill > 0 ? ` (Ref: ${formatPKR(calculatedRefBill)})` : ''}
            </span>
            <span>
              Final Bill:{' '}
              <strong className="tabular-nums text-[#20E370]">
                {formatPKR(Number(form.finalBill || 0))}
              </strong>
            </span>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Save Reading
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteMeterReading(deleteTarget.id)
        }}
        title="Delete Meter Reading?"
        message="This removes the selected reading from history."
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  )
}
