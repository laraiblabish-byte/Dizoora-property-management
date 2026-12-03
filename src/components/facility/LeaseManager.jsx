import { useMemo, useState } from 'react'
import { FileCheck2, Plus, RefreshCw, Trash2, Upload } from 'lucide-react'
import { useExpenses } from '../../context/useExpenses'
import { useFacility } from '../../context/useFacility'
import { StatusBadge } from '../StatusBadge'
import { Button } from '../ui/Button'
import { DataTable } from '../ui/DataTable'
import { SearchFilterBar } from '../ui/SearchFilterBar'
import { ConfirmDialog, Modal } from '../ui/Modal'
import { FormInput } from '../ui/FormInput'
import { SearchableSelect } from '../ui/SearchableSelect'
import { ViewDetailsModal } from '../ui/CrudHelpers'
import { formatPKR } from '../../utils/currency'

export function LeaseManager() {
  const { expenseProperties, units } = useExpenses()
  const { leases, addLease, renewLease, deleteLease } = useFacility()

  const [search, setSearch] = useState('')
  const [propertyFilter, setPropertyFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [viewItem, setViewItem] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const [form, setForm] = useState({
    propertyId: expenseProperties[0]?.id || '',
    unitId: units[0]?.id || '',
    tenantName: '',
    startDate: '2026-12-01',
    expiryDate: '2027-11-30',
    monthlyRent: '145000',
    securityDeposit: '290000',
    documentName: '',
  })

  const propUnits = useMemo(
    () => units.filter((u) => u.propertyId === form.propertyId),
    [units, form.propertyId]
  )

  const getPropName = (id) =>
    expenseProperties.find((p) => p.id === id)?.name || id
  const getUnitName = (id) =>
    units.find((u) => u.id === id)?.floorName || id

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return leases.filter((l) => {
      if (propertyFilter !== 'all' && l.propertyId !== propertyFilter) {
        return false
      }
      if (
        statusFilter !== 'all' &&
        l.status.toLowerCase() !== statusFilter.toLowerCase()
      ) {
        return false
      }
      const propName =
        expenseProperties.find((p) => p.id === l.propertyId)?.name || l.propertyId
      return (
        l.tenantName.toLowerCase().includes(q) ||
        propName.toLowerCase().includes(q) ||
        (l.documentName || '').toLowerCase().includes(q)
      )
    })
  }, [leases, propertyFilter, search, statusFilter, expenseProperties])

  const handleSave = (e) => {
    e.preventDefault()
    if (!form.tenantName.trim()) return
    addLease({
      ...form,
      status: 'Active',
      documentName: form.documentName || 'Signed-Lease-Agreement.pdf',
    })
    setModalOpen(false)
  }

  const columns = [
    {
      key: 'tenantName',
      label: 'Tenant & Property',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-[#F1F0F9]">
            {r.tenantName}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
            {getPropName(r.propertyId)} · {getUnitName(r.unitId)}
          </p>
        </div>
      ),
    },
    {
      key: 'expiryDate',
      label: 'Term (Start → Expiry)',
      render: (r) => (
        <span className="tabular-nums text-xs">
          {r.startDate} → {r.expiryDate}
        </span>
      ),
    },
    {
      key: 'documentName',
      label: 'Document',
      render: (r) => (
        <span className="inline-flex items-center gap-1 text-[11px] text-[#7C5DFA] dark:text-[#A58EFF]">
          <FileCheck2 className="h-3.5 w-3.5" />
          {r.documentName}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <StatusBadge
          label={r.status === 'Expiring Soon' ? 'Due Soon' : r.status}
        />
      ),
    },
    {
      key: 'monthlyRent',
      label: 'Monthly Rent',
      align: 'right',
      render: (r) => (
        <span className="tabular-nums font-bold">{formatPKR(r.monthlyRent)}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-1">
          <Button size="sm" variant="secondary" onClick={() => renewLease(r.id)}>
            <RefreshCw className="h-3 w-3" />
            Renew
          </Button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            aria-label="Delete lease"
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
            Lease Management
          </span>
          <h3 className="mt-0.5 font-display text-base font-bold text-[#172033] dark:text-[#F1F0F9]">
            Tenant Rental Agreements &amp; Renewals
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
            Track start/expiry dates, upload agreement documents, and renew leases
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            aria-label="Filter leases by property"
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
            onClick={() => {
              if (propertyFilter !== 'all') {
                const firstUnit = units.find((u) => u.propertyId === propertyFilter)
                setForm((p) => ({
                  ...p,
                  propertyId: propertyFilter,
                  unitId: firstUnit?.id || '',
                  tenantName:
                    firstUnit && firstUnit.status !== 'Vacant'
                      ? firstUnit.occupantName
                      : '',
                  monthlyRent: firstUnit
                    ? String(firstUnit.monthlyRent)
                    : p.monthlyRent,
                }))
              }
              setModalOpen(true)
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            New Lease Agreement
          </Button>
        </div>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search tenant, property, document..."
        filters={[
          { label: 'All', value: 'all' },
          { label: 'Active', value: 'Active' },
          { label: 'Expiring Soon', value: 'Expiring Soon' },
        ]}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
      />

      <DataTable
        columns={columns}
        data={filtered}
        onRowClick={(r) => setViewItem(r)}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Rental Lease Agreement"
      >
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <SearchableSelect
              id="lse-prop"
              label="Property"
              value={form.propertyId}
              onChange={(pid) => {
                const firstUnit = units.find((u) => u.propertyId === pid)
                setForm((p) => ({
                  ...p,
                  propertyId: pid,
                  unitId: firstUnit?.id || '',
                  tenantName:
                    firstUnit?.status === 'Vacant'
                      ? 'Vacant Unit'
                      : firstUnit?.occupantName || '',
                  monthlyRent: String(firstUnit?.monthlyRent || p.monthlyRent),
                  securityDeposit: String((firstUnit?.monthlyRent || 0) * 2),
                }))
              }}
              options={expenseProperties.map((p) => ({
                value: p.id,
                label: p.name,
                sublabel: p.location,
              }))}
            />
            <SearchableSelect
              id="lse-unit"
              label="Unit Number & Floor"
              value={form.unitId}
              onChange={(uid) => {
                const u = units.find((x) => x.id === uid)
                setForm((p) => ({
                  ...p,
                  unitId: uid,
                  tenantName:
                    u?.status === 'Vacant'
                      ? 'Vacant Unit'
                      : u?.occupantName || p.tenantName,
                  monthlyRent: String(u?.monthlyRent || p.monthlyRent),
                  securityDeposit: String((u?.monthlyRent || 0) * 2),
                }))
              }}
              options={propUnits.map((u) => ({
                value: u.id,
                label: `${u.unitNumber || u.id} · ${u.floorName}`,
                sublabel: u.status === 'Vacant' ? 'Vacant' : u.occupantName,
              }))}
            />
          </div>

          <FormInput
            id="lse-tenant"
            label="Tenant / Family Name"
            required
            value={form.tenantName}
            onChange={(e) => setForm((p) => ({ ...p, tenantName: e.target.value }))}
            placeholder="e.g. Tariq Family"
          />

          <div className="grid grid-cols-2 gap-3">
            <FormInput
              id="lse-start"
              label="Start Date"
              type="date"
              value={form.startDate}
              onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
            />
            <FormInput
              id="lse-exp"
              label="Expiry Date"
              type="date"
              value={form.expiryDate}
              onChange={(e) => setForm((p) => ({ ...p, expiryDate: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormInput
              id="lse-rent"
              label="Monthly Rent (PKR)"
              type="number"
              value={form.monthlyRent}
              onChange={(e) => setForm((p) => ({ ...p, monthlyRent: e.target.value }))}
            />
            <FormInput
              id="lse-dep"
              label="Security Deposit (PKR)"
              type="number"
              value={form.securityDeposit}
              onChange={(e) =>
                setForm((p) => ({ ...p, securityDeposit: e.target.value }))
              }
            />
          </div>

          <div className="dz-elevated rounded-xl p-3">
            <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-semibold">
              <span className="flex items-center gap-2">
                <Upload className="h-4 w-4 text-[#7C5DFA]" />
                {form.documentName || 'Upload Lease Agreement (PDF / Image)'}
              </span>
              <input
                type="file"
                accept=".pdf,image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) setForm((p) => ({ ...p, documentName: file.name }))
                }}
              />
              <span className="rounded-lg bg-[#7C5DFA]/15 px-2 py-1 text-[10px] text-[#7C5DFA]">
                Browse
              </span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Save Lease
            </Button>
          </div>
        </form>
      </Modal>

      <ViewDetailsModal
        open={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title="Lease Agreement Details"
        details={
          viewItem
            ? [
                { label: 'Lease ID', value: viewItem.id },
                { label: 'Tenant', value: viewItem.tenantName },
                { label: 'Property', value: getPropName(viewItem.propertyId) },
                { label: 'Floor / Unit', value: getUnitName(viewItem.unitId) },
                { label: 'Start Date', value: viewItem.startDate },
                { label: 'Expiry Date', value: viewItem.expiryDate },
                { label: 'Monthly Rent', value: formatPKR(viewItem.monthlyRent) },
                { label: 'Security Deposit', value: formatPKR(viewItem.securityDeposit) },
                { label: 'Document', value: viewItem.documentName },
              ]
            : []
        }
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteLease(deleteTarget.id)
        }}
        title="Delete Lease Record?"
        message="This removes the selected rental agreement from history."
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  )
}
