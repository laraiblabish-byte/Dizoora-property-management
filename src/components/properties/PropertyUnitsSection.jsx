import { useMemo, useState } from 'react'
import { Layers, Plus } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { useExpenses } from '../../context/useExpenses'
import { useToast } from '../../context/useToast'
import { ROLES } from '../../data/mockUsers'
import { StatusBadge } from '../StatusBadge'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/Modal'
import { CrudFormModal, RowActions } from '../ui/CrudHelpers'
import { formatPKR } from '../../utils/currency'

export function PropertyUnitsSection({ propertyId, propertyName }) {
  const { user } = useAuth()
  const { units, addUnit, updateUnit, deleteUnit } = useExpenses()
  const { showToast } = useToast()

  const [formModal, setFormModal] = useState({ open: false, item: null })
  const [deleteTarget, setDeleteTarget] = useState(null)

  const canManage = user?.role === ROLES.MAIN_COMPANY

  const propertyUnits = useMemo(
    () => units.filter((u) => u.propertyId === propertyId),
    [units, propertyId]
  )

  const totalUnits = propertyUnits.length
  const occupiedUnits = propertyUnits.filter((u) => u.status === 'Occupied').length
  const vacantUnits = totalUnits - occupiedUnits

  const unitFields = [
    {
      name: 'unitNumber',
      label: 'Unit Number',
      required: true,
      placeholder: 'e.g. GF-01, 1F-02',
    },
    {
      name: 'floorName',
      label: 'Floor',
      type: 'select',
      defaultValue: 'Ground Floor',
      options: [
        { value: 'Basement', label: 'Basement' },
        { value: 'Ground Floor', label: 'Ground Floor' },
        { value: 'First Floor', label: 'First Floor' },
        { value: 'Second Floor', label: 'Second Floor' },
        { value: 'Third Floor', label: 'Third Floor' },
        { value: 'Penthouse', label: 'Penthouse' },
      ],
    },
    {
      name: 'unitType',
      label: 'Unit Type',
      type: 'select',
      defaultValue: 'Portion',
      options: [
        { value: 'Portion', label: 'Portion' },
        { value: 'Apartment', label: 'Apartment' },
        { value: 'Full House', label: 'Full House' },
        { value: 'Shop / Commercial', label: 'Shop / Commercial' },
      ],
    },
    {
      name: 'occupantName',
      label: 'Occupant / Tenant',
      defaultValue: 'Vacant',
      placeholder: 'e.g. Tariq Family or Vacant',
    },
    {
      name: 'contactPhone',
      label: 'Contact Phone',
      placeholder: '+92 300 0000000',
      defaultValue: '',
    },
    {
      name: 'monthlyRent',
      label: 'Monthly Rent (PKR)',
      type: 'number',
      required: true,
      defaultValue: '140000',
    },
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

  return (
    <div className="space-y-3 border-t border-[#E5EAF2] pt-4 dark:border-[#353254]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#7C5DFA]" />
          <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#172033] dark:text-[#F1F0F9]">
            Floors &amp; Units
          </h4>
        </div>
        {canManage && (
          <Button
            size="sm"
            onClick={() => setFormModal({ open: true, item: null })}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Unit
          </Button>
        )}
      </div>

      {/* Total / Occupied / Vacant Unit Counters */}
      <div className="grid grid-cols-3 gap-2">
        <div className="dz-elevated rounded-xl p-2.5 text-center">
          <p className="text-[10px] font-medium text-slate-500 dark:text-[#9A96B8]">
            Total Units
          </p>
          <p className="tabular-nums mt-0.5 font-display text-base font-bold text-[#172033] dark:text-[#F1F0F9]">
            {totalUnits}
          </p>
        </div>
        <div className="dz-elevated rounded-xl p-2.5 text-center">
          <p className="text-[10px] font-medium text-emerald-600 dark:text-[#20E370]">
            Occupied
          </p>
          <p className="tabular-nums mt-0.5 font-display text-base font-bold text-emerald-600 dark:text-[#20E370]">
            {occupiedUnits}
          </p>
        </div>
        <div className="dz-elevated rounded-xl p-2.5 text-center">
          <p className="text-[10px] font-medium text-amber-600 dark:text-[#F5B731]">
            Vacant
          </p>
          <p className="tabular-nums mt-0.5 font-display text-base font-bold text-amber-600 dark:text-[#F5B731]">
            {vacantUnits}
          </p>
        </div>
      </div>

      {/* Units List */}
      {propertyUnits.length === 0 ? (
        <div className="dz-elevated rounded-xl p-4 text-center text-xs text-slate-500 dark:text-[#9A96B8]">
          No floors or units added for this property yet.
        </div>
      ) : (
        <div className="space-y-2">
          {propertyUnits.map((u) => (
            <div
              key={u.id}
              className="dz-elevated flex items-center justify-between gap-2 rounded-xl p-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-[#7C5DFA]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#7C5DFA] dark:text-[#A58EFF]">
                    {u.unitNumber || u.id}
                  </span>
                  <span className="text-xs font-bold text-[#172033] dark:text-[#F1F0F9]">
                    {u.floorName}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-[#9A96B8]">
                    · {u.unitType || 'Portion'}
                  </span>
                  <StatusBadge label={u.status} />
                </div>
                <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-[#9A96B8]">
                  Occupant: {u.occupantName} ·{' '}
                  <span className="tabular-nums font-semibold text-[#172033] dark:text-[#F1F0F9]">
                    {formatPKR(u.monthlyRent)}
                  </span>
                </p>
              </div>
              {canManage && (
                <RowActions
                  onEdit={() => setFormModal({ open: true, item: u })}
                  onDelete={() => setDeleteTarget(u)}
                />
              )}
            </div>
          ))}
        </div>
      )}

      <CrudFormModal
        open={formModal.open}
        onClose={() => setFormModal({ open: false, item: null })}
        title={formModal.item ? 'Edit Floor / Unit' : 'Add Floor / Unit'}
        subtitle={propertyName}
        fields={unitFields}
        initialValues={formModal.item}
        submitLabel={formModal.item ? 'Update Unit' : 'Add Unit'}
        onSubmit={(vals) => {
          if (formModal.item) {
            updateUnit(formModal.item.id, vals)
            showToast('Unit updated', 'success')
          } else {
            addUnit({ propertyId, ...vals })
            showToast('Unit added to property', 'success')
          }
          setFormModal({ open: false, item: null })
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteUnit(deleteTarget.id)
            showToast('Unit deleted', 'info')
          }
        }}
        title="Delete Floor / Unit?"
        message="This removes the selected unit from this property."
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  )
}

