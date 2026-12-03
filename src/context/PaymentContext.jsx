import { useEffect, useMemo, useState } from 'react'
import { useAuth } from './useAuth'
import { useMainCompany } from './useMainCompany'
import { useRoleWorkspace } from './useRoleWorkspace'
import { useExpenses } from './useExpenses'
import { useToast } from './useToast'
import { ROLES } from '../data/mockUsers'
import { formatPKR } from '../utils/currency'
import { PaymentContext } from './usePayments'

const PAY_STORAGE_KEY = 'dizoora_payments_v1'

const INITIAL_PAYMENTS = [
  {
    id: 'PAY-1001',
    receiptNumber: 'DZ-RCP-2026-1001',
    sourceType: 'Rent',
    sourceId: 'TEN-301',
    propertyName: 'Oakridge Apartments',
    unitName: 'Ground Floor · Unit 4B',
    payerName: 'Hamza Tariq',
    ownerName: 'Elena Vance',
    purpose: 'Monthly Rent — Nov 2026',
    totalDue: 145000,
    amountPaid: 145000,
    remainingBalance: 0,
    paymentMode: 'Full',
    method: 'Bank Transfer',
    paymentDate: '2026-11-26',
    referenceNumber: 'IBFT-884210',
    notes: 'Cleared on schedule',
    status: 'Paid',
    roleScope: [ROLES.MAIN_COMPANY, ROLES.OWNER],
    createdBy: 'Tariq Javed',
  },
  {
    id: 'PAY-1002',
    receiptNumber: 'DZ-RCP-2026-1002',
    sourceType: 'Rent',
    sourceId: 'TEN-303',
    propertyName: 'Harborview Townhomes',
    unitName: 'Townhome #03',
    payerName: 'Bilal Raza',
    ownerName: 'Elena Vance',
    purpose: 'Monthly Rent — Nov 2026',
    totalDue: 155000,
    amountPaid: 90000,
    remainingBalance: 65000,
    paymentMode: 'Partial',
    method: 'Online',
    paymentDate: '2026-11-28',
    referenceNumber: 'RAAST-44219',
    notes: 'First installment received; balance due Dec 03',
    status: 'Partially Paid',
    roleScope: [ROLES.MAIN_COMPANY, ROLES.OWNER],
    createdBy: 'Elena Vance',
  },
  {
    id: 'PAY-1003',
    receiptNumber: 'DZ-RCP-2026-1003',
    sourceType: 'Expense',
    sourceId: 'EXP-701',
    propertyName: 'Oakridge Apartments',
    unitName: 'Ground Floor',
    payerName: 'Chaudhry Tariq Family',
    ownerName: 'Elena Vance',
    purpose: 'Split AC Compressor & Gas Refill',
    totalDue: 14500,
    amountPaid: 14500,
    remainingBalance: 0,
    paymentMode: 'Full',
    method: 'Cash',
    paymentDate: '2026-11-12',
    referenceNumber: 'CASH-701',
    notes: 'Paid to technician on site',
    status: 'Paid',
    roleScope: [ROLES.MAIN_COMPANY, ROLES.OWNER, ROLES.COMPANY],
    createdBy: 'Marcus Sterling',
  },
  {
    id: 'PAY-1004',
    receiptNumber: 'DZ-RCP-2026-1004',
    sourceType: 'Bill',
    sourceId: 'BIL-403',
    propertyName: 'Harborview Townhomes',
    unitName: 'Building Wide',
    payerName: 'Dizoora Main Holdings',
    ownerName: 'Elena Vance',
    purpose: 'Fire Safety & Lift Compliance',
    totalDue: 54000,
    amountPaid: 54000,
    remainingBalance: 0,
    paymentMode: 'Full',
    method: 'Cheque',
    paymentDate: '2026-11-28',
    referenceNumber: 'CHQ-99104',
    notes: 'Annual compliance certificate settled',
    status: 'Paid',
    roleScope: [ROLES.MAIN_COMPANY, ROLES.OWNER, ROLES.COMPANY],
    createdBy: 'Tariq Javed',
  },
]

function loadStoredPayments() {
  try {
    const raw = localStorage.getItem(PAY_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // Ignore storage errors
  }
  return null
}

export function PaymentProvider({ children }) {
  const { user } = useAuth()
  const { showToast } = useToast()
  const mainCompany = useMainCompany()
  const roleWs = useRoleWorkspace()
  const { expenseProperties, expenses, updateExpense } = useExpenses()

  const [payments, setPayments] = useState(
    () => loadStoredPayments() || INITIAL_PAYMENTS
  )

  useEffect(() => {
    try {
      localStorage.setItem(PAY_STORAGE_KEY, JSON.stringify(payments))
    } catch {
      // Ignore
    }
  }, [payments])

  const getPaidForSource = (sourceId) =>
    payments
      .filter((p) => p.sourceId === sourceId)
      .reduce((sum, p) => sum + Number(p.amountPaid || 0), 0)

  const recordPayment = (input) => {
    const amount = Number(input.amountPaid)
    const totalDue = Number(input.totalDue)

    if (!amount || amount <= 0) {
      throw new Error('Payment amount must be greater than 0.')
    }

    const alreadyPaid = input.sourceId ? getPaidForSource(input.sourceId) : 0
    const remainingBefore = Math.max(0, totalDue - alreadyPaid)

    if (input.sourceId && totalDue > 0 && remainingBefore === 0) {
      throw new Error('This record is already fully paid. Duplicate payment blocked.')
    }

    if (input.sourceId && totalDue > 0 && amount > remainingBefore) {
      throw new Error(
        `Amount exceeds remaining balance of ${formatPKR(remainingBefore)}.`
      )
    }

    // Duplicate reference or identical entry guard
    const duplicateRef =
      input.referenceNumber &&
      payments.some(
        (p) =>
          p.sourceId === input.sourceId &&
          p.referenceNumber.toLowerCase() === input.referenceNumber.trim().toLowerCase()
      )
    if (duplicateRef) {
      throw new Error('Duplicate payment reference number for this record.')
    }

    const newTotalPaid = alreadyPaid + amount
    const remainingBalance = Math.max(0, totalDue - newTotalPaid)
    const status = remainingBalance === 0 ? 'Paid' : 'Partially Paid'
    const receiptNumber = `DZ-RCP-2026-${String(1001 + payments.length)}`

    const newPayment = {
      id: `PAY-${Date.now().toString().slice(-5)}`,
      receiptNumber,
      sourceType: input.sourceType || 'Rent',
      sourceId: input.sourceId || '',
      propertyId:
        input.propertyId ||
        expenseProperties.find((p) => p.name === input.propertyName)?.id ||
        '',
      propertyName: input.propertyName || 'Oakridge Apartments',
      unitId: input.unitId || '',
      unitName: input.unitName || 'General',
      payerName: input.payerName || user?.name || 'Payer',
      ownerName: input.ownerName || 'Elena Vance',
      purpose: input.purpose,
      totalDue,
      amountPaid: amount,
      remainingBalance,
      paymentMode: remainingBalance === 0 ? 'Full' : 'Partial',
      method: input.method || 'Bank Transfer',
      paymentDate: input.paymentDate || new Date().toISOString().slice(0, 10),
      referenceNumber: input.referenceNumber?.trim() || `REF-${Date.now().toString().slice(-4)}`,
      notes: input.notes?.trim() || '',
      status,
      roleScope:
        input.sourceType === 'Claim' || input.sourceType === 'Expense'
          ? [ROLES.MAIN_COMPANY, ROLES.OWNER, ROLES.COMPANY]
          : [ROLES.MAIN_COMPANY, ROLES.OWNER],
      createdBy: user?.name || 'System',
    }

    setPayments((prev) => {
      const next = [newPayment, ...prev]
      try {
        localStorage.setItem(PAY_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignore
      }
      return next
    })

    // Automatically sync linked Rent, Bill, or Unit-wise Expense record
    if (input.sourceId) {
      if (input.sourceType === 'Expense') {
        const linkedExp = expenses.find((e) => e.id === input.sourceId)
        if (linkedExp) {
          updateExpense(linkedExp.id, { status })
        }
      } else if (input.sourceType === 'Bill') {
        if (mainCompany.bills.some((b) => b.id === input.sourceId)) {
          mainCompany.updateBill(input.sourceId, { status })
        }
        roleWs.setOwnerBills((prev) =>
          prev.map((b) => (b.id === input.sourceId ? { ...b, status } : b))
        )
        roleWs.setCompanyBills((prev) =>
          prev.map((b) => (b.id === input.sourceId ? { ...b, status } : b))
        )
      } else if (input.sourceType === 'Tax') {
        if (mainCompany.taxes.some((t) => t.id === input.sourceId)) {
          mainCompany.updateTax(input.sourceId, { status })
        }
      } else if (input.sourceType === 'Rent') {
        if (mainCompany.tenants.some((t) => t.id === input.sourceId)) {
          mainCompany.updateTenant(input.sourceId, { rentStatus: status })
        }
        roleWs.setOwnerRent((prev) =>
          prev.map((r) => (r.id === input.sourceId ? { ...r, status } : r))
        )
      }
    }

    mainCompany.logAudit(
      `Recorded ${newPayment.paymentMode.toLowerCase()} payment ${receiptNumber} (${formatPKR(amount)})`
    )
    roleWs.logRoleAudit(
      user?.role || 'system',
      `Recorded ${receiptNumber} — ${formatPKR(amount)}`
    )

    showToast(
      `Receipt ${receiptNumber} generated (${status})`,
      status === 'Paid' ? 'success' : 'info'
    )

    return newPayment
  }

  const updatePayment = (id, updates) => {
    setPayments((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p
        const nextPaid = Number(updates.amountPaid ?? p.amountPaid)
        const nextRem = Math.max(0, p.totalDue - nextPaid)
        const nextStatus =
          updates.status || (nextRem === 0 ? 'Paid' : 'Partially Paid')
        return {
          ...p,
          ...updates,
          amountPaid: nextPaid,
          remainingBalance: nextRem,
          status: nextStatus,
        }
      })
    )
    mainCompany.logAudit(`Updated payment record ${id}`)
    roleWs.logRoleAudit(user?.role || 'system', `Edited payment ${id}`)
    showToast('Payment record updated', 'success')
  }

  const deletePayment = (id) => {
    setPayments((prev) => prev.filter((p) => p.id !== id))
    mainCompany.logAudit(`Deleted payment record ${id}`)
    roleWs.logRoleAudit(user?.role || 'system', `Deleted payment ${id}`)
    showToast('Payment record deleted', 'info')
  }

  const visiblePayments = useMemo(() => {
    if (!user) return []
    if (user.role === ROLES.STAFF) return []
    return payments.filter(
      (p) => !p.roleScope || p.roleScope.includes(user.role)
    )
  }, [payments, user])

  const summary = useMemo(() => {
    const collected = visiblePayments.reduce((s, p) => s + Number(p.amountPaid || 0), 0)
    const pendingBalance = visiblePayments
      .filter((p) => p.status === 'Partially Paid' || p.status === 'Pending')
      .reduce((s, p) => s + Number(p.remainingBalance || 0), 0)
    const overdueBalance = visiblePayments
      .filter((p) => p.status === 'Overdue')
      .reduce((s, p) => s + Number(p.remainingBalance || p.totalDue || 0), 0)
    return {
      collected,
      pendingBalance,
      overdueBalance,
      receiptCount: visiblePayments.length,
    }
  }, [visiblePayments])

  return (
    <PaymentContext.Provider
      value={{
        payments: visiblePayments,
        summary,
        getPaidForSource,
        recordPayment,
        updatePayment,
        deletePayment,
      }}
    >
      {children}
    </PaymentContext.Provider>
  )
}

