import { useMemo, useState } from 'react'
import { usePayments } from '../../context/usePayments'
import { useExpenses } from '../../context/useExpenses'
import { useMainCompany } from '../../context/useMainCompany'
import { useToast } from '../../context/useToast'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { FormInput, FormSelect } from '../ui/FormInput'
import { SearchableSelect } from '../ui/SearchableSelect'
import { StatusBadge } from '../StatusBadge'
import { formatPKR } from '../../utils/currency'

const PAYMENT_METHODS = [
  { value: 'Bank Transfer', label: 'Bank Transfer' },
  { value: 'Cash', label: 'Cash' },
  { value: 'Online', label: 'Online (Raast / Card)' },
  { value: 'Cheque', label: 'Cheque' },
]

function RecordPaymentForm({ preset, onClose, onRecorded }) {
  const { recordPayment, getPaidForSource } = usePayments()
  const { expenseProperties, units } = useExpenses()
  const { owners } = useMainCompany()
  const { showToast } = useToast()

  const defaultProp =
    expenseProperties.find((p) =>
      preset?.propertyId ? p.id === preset.propertyId : p.name === preset?.propertyName
    ) || expenseProperties[0]
  const defaultUnits = units.filter((u) => u.propertyId === defaultProp?.id)
  const defaultUnit = defaultUnits[0]

  const alreadyPaid = preset?.sourceId ? getPaidForSource(preset.sourceId) : 0
  const presetDue = Number(preset?.totalDue || 0)
  const initialDue = presetDue > 0 ? presetDue : Number(defaultUnit?.monthlyRent || 0)
  const remainingBefore =
    presetDue > 0 ? Math.max(0, presetDue - alreadyPaid) : initialDue

  const [sourceType, setSourceType] = useState(preset?.sourceType || 'Rent')
  const [propertyId, setPropertyId] = useState(defaultProp?.id || '')
  const [unitId, setUnitId] = useState(defaultUnit?.id || '')
  const [payerName, setPayerName] = useState(
    preset?.payerName ||
      (defaultUnit?.status === 'Vacant' ? 'Vacant Unit' : defaultUnit?.occupantName || '')
  )
  const [purpose, setPurpose] = useState(
    preset?.purpose || (preset ? '' : 'Monthly Rent — Dec 2026')
  )
  const [paymentMode, setPaymentMode] = useState('Full')
  const [totalDueOverride, setTotalDueOverride] = useState(initialDue)
  const [amountPaid, setAmountPaid] = useState(
    remainingBefore > 0 ? String(remainingBefore) : ''
  )
  const [method, setMethod] = useState('Bank Transfer')
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().slice(0, 10)
  )
  const [referenceNumber, setReferenceNumber] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const selectedProp = expenseProperties.find((p) => p.id === propertyId)
  const propertyUnits = useMemo(
    () => units.filter((u) => u.propertyId === propertyId),
    [units, propertyId]
  )
  const selectedUnit = units.find((u) => u.id === unitId)

  const handlePropertyChange = (nextPropId) => {
    setPropertyId(nextPropId)
    const nextUnits = units.filter((u) => u.propertyId === nextPropId)
    const first = nextUnits[0]
    setUnitId(first?.id || '')
    if (!preset?.payerName) {
      setPayerName(
        first
          ? first.status === 'Vacant'
            ? 'Vacant Unit'
            : first.occupantName
          : ''
      )
    }
    if (!presetDue && first?.monthlyRent) {
      setTotalDueOverride(Number(first.monthlyRent))
      if (paymentMode === 'Full') {
        setAmountPaid(String(first.monthlyRent))
      }
    }
  }

  const handleUnitChange = (nextUnitId) => {
    setUnitId(nextUnitId)
    const u = units.find((x) => x.id === nextUnitId)
    if (!u) return
    if (!preset?.payerName) {
      setPayerName(u.status === 'Vacant' ? 'Vacant Unit' : u.occupantName)
    }
    if (!presetDue && u.monthlyRent) {
      setTotalDueOverride(Number(u.monthlyRent))
      if (paymentMode === 'Full') {
        setAmountPaid(String(u.monthlyRent))
      }
    }
  }

  const effectiveTotalDue =
    presetDue > 0 ? presetDue : Number(totalDueOverride || amountPaid || 0)
  const previewRemaining = Math.max(
    0,
    effectiveTotalDue - alreadyPaid - Number(amountPaid || 0)
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (!purpose.trim()) {
      setError('Payment purpose is required.')
      return
    }
    if (!payerName.trim()) {
      setError('Payer name is required.')
      return
    }
    if (!amountPaid || Number(amountPaid) <= 0) {
      setError('Enter a valid payment amount greater than 0.')
      return
    }

    const linkedOwner =
      owners.find((o) => o.id === selectedProp?.ownerId)?.name ||
      preset?.ownerName ||
      'Elena Vance'

    setSubmitting(true)
    try {
      const receipt = recordPayment({
        sourceType,
        sourceId: preset?.sourceId || '',
        propertyId: selectedProp?.id || preset?.propertyId || '',
        propertyName: selectedProp?.name || preset?.propertyName || 'Property',
        unitId: selectedUnit?.id || preset?.unitId || '',
        unitName: selectedUnit
          ? `${selectedUnit.unitNumber || selectedUnit.id} · ${selectedUnit.floorName}`
          : preset?.unitName || 'General',
        payerName: payerName.trim(),
        ownerName: linkedOwner,
        purpose: purpose.trim(),
        totalDue: effectiveTotalDue,
        amountPaid: Number(amountPaid),
        method,
        paymentDate,
        referenceNumber,
        notes,
      })
      onRecorded?.(receipt)
      onClose()
    } catch (err) {
      setError(err.message || 'Unable to record payment.')
      showToast(err.message || 'Payment validation failed', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      {error && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      )}

      {effectiveTotalDue > 0 && (
        <div className="dz-elevated grid grid-cols-3 gap-2 rounded-xl p-3 text-xs">
          <div>
            <p className="text-[10px] text-slate-500 dark:text-[#9A96B8]">Total Due</p>
            <p className="tabular-nums font-bold">{formatPKR(effectiveTotalDue)}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-500 dark:text-[#9A96B8]">Already Paid</p>
            <p className="tabular-nums font-bold text-[#20E370]">{formatPKR(alreadyPaid)}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-500 dark:text-[#9A96B8]">After Payment</p>
            <p className="tabular-nums font-bold text-[#F5B731]">{formatPKR(previewRemaining)}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormSelect
          id="pay-type"
          label="Payment Category"
          value={sourceType}
          onChange={(e) => setSourceType(e.target.value)}
          disabled={Boolean(preset?.sourceType)}
          options={[
            { value: 'Rent', label: 'Rent Payment' },
            { value: 'Bill', label: 'Monthly Bill' },
            { value: 'Tax', label: 'Property / Shop Tax' },
            { value: 'Expense', label: 'Unit-wise Expense' },
            { value: 'Claim', label: 'Maintenance Claim' },
          ]}
        />
        <FormSelect
          id="pay-mode"
          label="Payment Mode"
          value={paymentMode}
          onChange={(e) => {
            const mode = e.target.value
            setPaymentMode(mode)
            if (mode === 'Full' && effectiveTotalDue - alreadyPaid > 0) {
              setAmountPaid(String(effectiveTotalDue - alreadyPaid))
            }
          }}
          options={[
            { value: 'Full', label: 'Full Payment' },
            { value: 'Partial', label: 'Partial Payment' },
          ]}
        />
      </div>

      {!preset?.sourceId && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SearchableSelect
            id="pay-prop-select"
            label="Property"
            value={propertyId}
            onChange={handlePropertyChange}
            options={expenseProperties.map((p) => ({
              value: p.id,
              label: p.name,
              sublabel: p.location,
            }))}
          />
          <SearchableSelect
            id="pay-unit-select"
            label="Unit Number & Floor"
            value={unitId}
            onChange={handleUnitChange}
            placeholder="Select unit..."
            options={propertyUnits.map((u) => ({
              value: u.id,
              label: `${u.unitNumber || u.id} · ${u.floorName}`,
              sublabel:
                u.status === 'Vacant'
                  ? 'Vacant'
                  : `${u.occupantName} · ${formatPKR(u.monthlyRent)}`,
            }))}
          />
        </div>
      )}

      {selectedUnit?.status === 'Vacant' && !preset?.sourceId && (
        <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs">
          <span className="font-medium text-amber-600 dark:text-[#F5B731]">
            Selected unit is currently Vacant (no active tenant).
          </span>
          <StatusBadge label="Vacant" />
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormInput
          id="pay-payer"
          label="Payer / Occupant Name"
          value={payerName}
          onChange={(e) => setPayerName(e.target.value)}
          placeholder="Auto-filled from unit"
        />
        <FormInput
          id="pay-purpose"
          label="Payment Purpose"
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          placeholder="e.g. Monthly Rent — Dec 2026"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <FormInput
          id="pay-amt"
          label="Amount Paid (PKR)"
          type="number"
          value={amountPaid}
          onChange={(e) => setAmountPaid(e.target.value)}
          placeholder="50000"
        />
        <FormSelect
          id="pay-method"
          label="Method"
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          options={PAYMENT_METHODS}
        />
        <FormInput
          id="pay-date"
          label="Payment Date"
          type="date"
          value={paymentDate}
          onChange={(e) => setPaymentDate(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormInput
          id="pay-ref"
          label="Reference Number"
          value={referenceNumber}
          onChange={(e) => setReferenceNumber(e.target.value)}
          placeholder="IBFT / Cheque / Receipt Ref"
        />
        <FormInput
          id="pay-notes"
          label="Notes (Optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Installment or remarks"
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={submitting}>
          {submitting ? 'Recording...' : 'Record & Generate Receipt'}
        </Button>
      </div>
    </form>
  )
}

export function RecordPaymentModal({ open, onClose, preset, onRecorded }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Record Payment"
      subtitle="Linked to Properties & Units with automatic receipt generation"
    >
      {open && (
        <RecordPaymentForm
          key={preset?.sourceId || 'custom'}
          preset={preset}
          onClose={onClose}
          onRecorded={onRecorded}
        />
      )}
    </Modal>
  )
}
