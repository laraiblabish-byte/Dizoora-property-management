import { useMemo, useState } from 'react'
import { Camera, ClipboardCheck, Plus, Trash2, Wrench } from 'lucide-react'
import { useExpenses } from '../../context/useExpenses'
import { useFacility } from '../../context/useFacility'
import { useAuth } from '../../context/useAuth'
import { ROLES } from '../../data/mockUsers'
import { StatusBadge } from '../StatusBadge'
import { Button } from '../ui/Button'
import { DataTable } from '../ui/DataTable'
import { ConfirmDialog, Modal } from '../ui/Modal'
import { FormInput, FormSelect } from '../ui/FormInput'
import { ViewDetailsModal } from '../ui/CrudHelpers'

const CHECKLIST_LABELS = [
  { key: 'plumbing', label: 'Plumbing & Leaks' },
  { key: 'electrical', label: 'Electrical Panel' },
  { key: 'hvac', label: 'HVAC & Cooling' },
  { key: 'paintAndWalls', label: 'Paint & Walls' },
  { key: 'safetyLocks', label: 'Safety & Locks' },
]

export function InspectionManager() {
  const { user } = useAuth()
  const { expenseProperties, units } = useExpenses()
  const {
    inspections,
    addInspection,
    createRepairFromInspection,
    deleteInspection,
  } = useFacility()

  const [propertyFilter, setPropertyFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [viewItem, setViewItem] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const [form, setForm] = useState({
    propertyId: expenseProperties[0]?.id || '',
    unitId: units[0]?.id || '',
    inspector: user?.name || 'Devon Brooks',
    scheduledDate: new Date().toISOString().slice(0, 10),
    status: 'Completed',
    damages: '',
    repairRequired: false,
    photos: [],
    checklist: {
      plumbing: true,
      electrical: true,
      hvac: true,
      paintAndWalls: true,
      safetyLocks: true,
    },
  })

  const propUnits = useMemo(
    () => units.filter((u) => u.propertyId === form.propertyId),
    [units, form.propertyId]
  )

  const getPropName = (id) =>
    expenseProperties.find((p) => p.id === id)?.name || id
  const getUnitName = (id) =>
    units.find((u) => u.id === id)?.floorName || id

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 4)
    files.forEach((file) => {
      const reader = new FileReader()
      reader.onload = () => {
        setForm((prev) => ({
          ...prev,
          photos: [
            ...prev.photos,
            { name: file.name, url: String(reader.result || '') },
          ],
        }))
      }
      reader.readAsDataURL(file)
    })
  }

  const handleSave = (e) => {
    e.preventDefault()
    addInspection(form)
    setModalOpen(false)
  }

  const columns = [
    {
      key: 'id',
      label: 'Inspection',
      render: (r) => (
        <span className="font-bold text-[#7C5DFA] dark:text-[#A58EFF]">{r.id}</span>
      ),
    },
    {
      key: 'propertyId',
      label: 'Property & Floor',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-[#F1F0F9]">
            {getPropName(r.propertyId)}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
            {getUnitName(r.unitId)} · {r.inspector}
          </p>
        </div>
      ),
    },
    { key: 'scheduledDate', label: 'Date' },
    {
      key: 'damages',
      label: 'Findings',
      render: (r) => (
        <span className="line-clamp-1 max-w-[200px] text-xs">
          {r.damages || 'All checks passed'}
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
      label: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          {r.repairRequired && user?.role !== ROLES.STAFF && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => createRepairFromInspection(r)}
            >
              <Wrench className="h-3 w-3" />
              Create Repair
            </Button>
          )}
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            aria-label="Delete inspection"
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
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-4 w-4 text-[#20E370]" />
          <div>
            <h3 className="font-display text-base font-bold text-[#172033] dark:text-[#F1F0F9]">
              Property Inspections &amp; Checklists
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
              Schedule inspections, upload site photos, and log damages
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            aria-label="Filter inspections by property"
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
                }))
              }
              setModalOpen(true)
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            New Inspection
          </Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={
          propertyFilter === 'all'
            ? inspections
            : inspections.filter((i) => i.propertyId === propertyFilter)
        }
        onRowClick={(r) => setViewItem(r)}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Property Inspection"
      >
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormSelect
              id="ins-prop"
              label="Property"
              value={form.propertyId}
              onChange={(e) => {
                const pid = e.target.value
                const firstUnit = units.find((u) => u.propertyId === pid)?.id || ''
                setForm((p) => ({ ...p, propertyId: pid, unitId: firstUnit }))
              }}
              options={expenseProperties.map((p) => ({ value: p.id, label: p.name }))}
            />
            <FormSelect
              id="ins-unit"
              label="Floor / Unit"
              value={form.unitId}
              onChange={(e) => setForm((p) => ({ ...p, unitId: e.target.value }))}
              options={propUnits.map((u) => ({ value: u.id, label: u.floorName }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormInput
              id="ins-date"
              label="Inspection Date"
              type="date"
              value={form.scheduledDate}
              onChange={(e) => setForm((p) => ({ ...p, scheduledDate: e.target.value }))}
            />
            <FormSelect
              id="ins-status"
              label="Status"
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              options={[
                { value: 'Scheduled', label: 'Scheduled' },
                { value: 'In Progress', label: 'In Progress' },
                { value: 'Completed', label: 'Completed' },
              ]}
            />
          </div>

          <div className="dz-elevated space-y-2 rounded-xl p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
              Checklist
            </p>
            <div className="grid grid-cols-2 gap-2">
              {CHECKLIST_LABELS.map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center gap-2 text-xs"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(form.checklist[item.key])}
                    onChange={() =>
                      setForm((p) => ({
                        ...p,
                        checklist: {
                          ...p.checklist,
                          [item.key]: !p.checklist[item.key],
                        },
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-[#7C5DFA]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          <FormInput
            id="ins-dmg"
            label="Damages / Repair Notes"
            value={form.damages}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                damages: e.target.value,
                repairRequired: Boolean(e.target.value.trim()),
              }))
            }
            placeholder="Describe any leaks, cracks, or appliance issues..."
          />

          <div className="dz-elevated rounded-xl p-3">
            <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-semibold">
              <span className="flex items-center gap-2">
                <Camera className="h-4 w-4 text-[#7C5DFA]" />
                Upload Inspection Photos
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handlePhotoUpload}
              />
              <span className="rounded-lg bg-[#7C5DFA]/15 px-2 py-1 text-[10px] text-[#7C5DFA]">
                Add Photos
              </span>
            </label>
            {form.photos.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {form.photos.map((ph, idx) => (
                  <img
                    key={idx}
                    src={ph.url}
                    alt={ph.name}
                    className="h-14 w-14 rounded-lg border border-[#353254] object-cover"
                  />
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Save Inspection
            </Button>
          </div>
        </form>
      </Modal>

      <ViewDetailsModal
        open={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={`Inspection ${viewItem?.id || ''}`}
        details={
          viewItem
            ? [
                { label: 'Property', value: getPropName(viewItem.propertyId) },
                { label: 'Floor / Unit', value: getUnitName(viewItem.unitId) },
                { label: 'Inspector', value: viewItem.inspector },
                { label: 'Date', value: viewItem.scheduledDate },
                { label: 'Status', value: <StatusBadge label={viewItem.status} /> },
                { label: 'Damages', value: viewItem.damages || 'None reported' },
              ]
            : []
        }
        extraContent={
          viewItem?.photos?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {viewItem.photos.map((ph, idx) => (
                <img
                  key={idx}
                  src={ph.url}
                  alt={ph.name}
                  className="h-20 w-20 rounded-xl border border-[#353254] object-cover"
                />
              ))}
            </div>
          )
        }
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteInspection(deleteTarget.id)
        }}
        title="Delete Inspection?"
        message="This removes the inspection report from history."
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  )
}

