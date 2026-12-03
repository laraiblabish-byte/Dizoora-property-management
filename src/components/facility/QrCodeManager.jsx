import { useState } from 'react'
import { Printer, QrCode } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { useExpenses } from '../../context/useExpenses'
import { useFacility } from '../../context/useFacility'
import { ROLES } from '../../data/mockUsers'
import { StatusBadge } from '../StatusBadge'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { formatPKR } from '../../utils/currency'

/**
 * Deterministic 15x15 QR-style matrix SVG for a unique property/unit code.
 */
function UnitQrSvg({ code }) {
  const size = 15
  let hash = 2166136261
  for (let i = 0; i < code.length; i++) {
    hash ^= code.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  const cells = []
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const isFinder =
        (r < 4 && c < 4) ||
        (r < 4 && c >= size - 4) ||
        (r >= size - 4 && c < 4)
      const bit = ((hash >>> ((r * size + c) % 24)) ^ (r * 7 + c * 13)) & 1
      if (isFinder || bit === 1) {
        cells.push(<rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" rx="0.15" />)
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="h-24 w-24 rounded-lg bg-white p-2 text-[#101631]"
      aria-label={`QR code for ${code}`}
    >
      {cells}
    </svg>
  )
}

export function QrCodeManager() {
  const { user } = useAuth()
  const { expenseProperties, units } = useExpenses()
  const { leases, meterReadings } = useFacility()
  const [propertyFilter, setPropertyFilter] = useState('all')
  const [selectedUnit, setSelectedUnit] = useState(null)

  const canSeeFinancials = user?.role === ROLES.MAIN_COMPANY || user?.role === ROLES.OWNER

  const getProp = (pid) => expenseProperties.find((p) => p.id === pid)
  const visibleUnits =
    propertyFilter === 'all'
      ? units
      : units.filter((u) => u.propertyId === propertyFilter)

  return (
    <div className="dz-card space-y-4 rounded-2xl p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <QrCode className="h-4 w-4 text-[#7C5DFA]" />
          <div>
            <h3 className="font-display text-base font-bold text-[#172033] dark:text-[#F1F0F9]">
              Property &amp; Unit QR Code Registry
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#9A96B8]">
              Unique QR codes per floor/unit with role-scoped property &amp; occupant details
            </p>
          </div>
        </div>
        <select
          value={propertyFilter}
          onChange={(e) => setPropertyFilter(e.target.value)}
          aria-label="Filter QR codes by property"
          className="rounded-xl border border-[#E5EAF2] bg-white px-3 py-2 text-xs font-medium text-[#172033] focus:border-[#7C5DFA] focus:outline-none dark:border-[#353254] dark:bg-[#1A182B] dark:text-[#F1F0F9]"
        >
          <option value="all">All Properties</option>
          {expenseProperties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visibleUnits.map((u) => {
          const prop = getProp(u.propertyId)
          const qrCode = `DIZOORA:${u.propertyId}:${u.id}`
          return (
            <div key={u.id} className="dz-elevated flex items-center gap-3.5 rounded-xl p-3.5">
              <UnitQrSvg code={qrCode} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-bold text-[#172033] dark:text-[#F1F0F9]">
                    {prop?.name}
                  </span>
                  <StatusBadge label={u.status} />
                </div>
                <p className="mt-0.5 text-xs font-semibold text-[#7C5DFA] dark:text-[#A58EFF]">
                  {u.floorName}
                </p>
                <p className="truncate text-[11px] text-slate-500 dark:text-[#9A96B8]">
                  {u.occupantName}
                </p>
                <Button
                  size="sm"
                  variant="secondary"
                  className="mt-2"
                  onClick={() => setSelectedUnit(u)}
                >
                  Inspect QR
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      <Modal
        open={Boolean(selectedUnit)}
        onClose={() => setSelectedUnit(null)}
        title="Unit QR Pass & Authorized Details"
        subtitle={
          selectedUnit
            ? `DIZOORA:${selectedUnit.propertyId}:${selectedUnit.id}`
            : ''
        }
        footer={
          <Button size="sm" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" />
            Print QR Pass
          </Button>
        }
      >
        {selectedUnit && (
          <div className="flex flex-col items-center gap-4 text-center">
            <UnitQrSvg code={`DIZOORA:${selectedUnit.propertyId}:${selectedUnit.id}`} />
            <div className="w-full space-y-2 text-left text-xs">
              <div className="dz-elevated flex justify-between rounded-xl p-2.5">
                <span className="text-slate-500 dark:text-[#9A96B8]">Property</span>
                <span className="font-semibold">{getProp(selectedUnit.propertyId)?.name}</span>
              </div>
              <div className="dz-elevated flex justify-between rounded-xl p-2.5">
                <span className="text-slate-500 dark:text-[#9A96B8]">Floor / Portion</span>
                <span className="font-semibold">{selectedUnit.floorName}</span>
              </div>
              <div className="dz-elevated flex justify-between rounded-xl p-2.5">
                <span className="text-slate-500 dark:text-[#9A96B8]">Occupant</span>
                <span className="font-semibold">{selectedUnit.occupantName}</span>
              </div>
              {canSeeFinancials && (
                <div className="dz-elevated flex justify-between rounded-xl p-2.5">
                  <span className="text-slate-500 dark:text-[#9A96B8]">Monthly Rent</span>
                  <span className="tabular-nums font-bold text-[#20E370]">
                    {formatPKR(selectedUnit.monthlyRent)}
                  </span>
                </div>
              )}
              <div className="dz-elevated flex justify-between rounded-xl p-2.5">
                <span className="text-slate-500 dark:text-[#9A96B8]">Active Lease</span>
                <span className="font-semibold">
                  {leases.find((l) => l.unitId === selectedUnit.id)?.expiryDate || 'Standard'}
                </span>
              </div>
              <div className="dz-elevated flex justify-between rounded-xl p-2.5">
                <span className="text-slate-500 dark:text-[#9A96B8]">Latest Meter</span>
                <span className="tabular-nums font-semibold">
                  {meterReadings.find((m) => m.unitId === selectedUnit.id)?.currentReading || '—'}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

