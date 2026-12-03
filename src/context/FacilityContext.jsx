import { useEffect, useState } from 'react'
import { useExpenses } from './useExpenses'
import { useMainCompany } from './useMainCompany'
import { useToast } from './useToast'
import { FacilityContext } from './useFacility'

const FAC_STORAGE_KEY = 'dizoora_facility_v1'

const INITIAL_METERS = [
  {
    id: 'MTR-101',
    propertyId: 'PRP-201',
    unitId: 'UNT-101',
    utilityType: 'Electricity',
    month: 'Nov 2026',
    previousReading: 14200,
    currentReading: 14680,
    ratePerUnit: 42,
    postedToExpense: true,
    recordedAt: 'Nov 28, 2026',
  },
  {
    id: 'MTR-102',
    propertyId: 'PRP-201',
    unitId: 'UNT-102',
    utilityType: 'Electricity',
    month: 'Nov 2026',
    previousReading: 9810,
    currentReading: 10190,
    ratePerUnit: 42,
    postedToExpense: false,
    recordedAt: 'Nov 29, 2026',
  },
  {
    id: 'MTR-103',
    propertyId: 'PRP-201',
    unitId: 'UNT-101',
    utilityType: 'Water',
    month: 'Nov 2026',
    previousReading: 320,
    currentReading: 348,
    ratePerUnit: 110,
    postedToExpense: false,
    recordedAt: 'Nov 29, 2026',
  },
]

const INITIAL_LEASES = [
  {
    id: 'LSE-201',
    propertyId: 'PRP-201',
    unitId: 'UNT-101',
    tenantName: 'Chaudhry Tariq Family',
    startDate: '2025-12-15',
    expiryDate: '2026-12-20',
    monthlyRent: 145000,
    securityDeposit: 290000,
    documentName: 'Oakridge-GroundFloor-Lease-2025.pdf',
    status: 'Expiring Soon',
  },
  {
    id: 'LSE-202',
    propertyId: 'PRP-201',
    unitId: 'UNT-102',
    tenantName: 'Dr. Kamran Siddiqui Family',
    startDate: '2026-03-01',
    expiryDate: '2027-02-28',
    monthlyRent: 135000,
    securityDeposit: 270000,
    documentName: 'Oakridge-FirstFloor-Lease-2026.pdf',
    status: 'Active',
  },
  {
    id: 'LSE-203',
    propertyId: 'PRP-203',
    unitId: 'UNT-301',
    tenantName: 'Sana Malik Family',
    startDate: '2025-11-15',
    expiryDate: '2027-11-15',
    monthlyRent: 280000,
    securityDeposit: 560000,
    documentName: 'CedarGrove-Villa-Agreement.pdf',
    status: 'Active',
  },
]

const INITIAL_RECURRING = [
  {
    id: 'REC-301',
    propertyId: 'PRP-201',
    title: '24/7 Gate Security Guard Salary',
    expenseGroup: 'Other Expenses',
    category: 'Security',
    amount: 45000,
    splitType: 'Equal',
    active: true,
  },
  {
    id: 'REC-302',
    propertyId: 'PRP-201',
    title: 'Backup Generator Monthly Servicing',
    expenseGroup: 'House Maintenance',
    category: 'Generator',
    amount: 30000,
    splitType: 'Percentage',
    active: true,
  },
  {
    id: 'REC-303',
    propertyId: 'PRP-202',
    title: 'Monthly Lift Maintenance Contract',
    expenseGroup: 'House Maintenance',
    category: 'Lift',
    amount: 28000,
    splitType: 'Equal',
    active: true,
  },
]

const INITIAL_INSPECTIONS = [
  {
    id: 'INS-401',
    propertyId: 'PRP-201',
    unitId: 'UNT-101',
    inspector: 'Devon Brooks',
    scheduledDate: '2026-12-02',
    status: 'Completed',
    checklist: {
      plumbing: true,
      electrical: true,
      hvac: false,
      paintAndWalls: true,
      safetyLocks: true,
    },
    damages: 'Master bedroom split AC needs coolant recharge & drain flush.',
    repairRequired: true,
    photos: [],
  },
  {
    id: 'INS-402',
    propertyId: 'PRP-202',
    unitId: 'UNT-202',
    inspector: 'Maya Lin',
    scheduledDate: '2026-12-04',
    status: 'Scheduled',
    checklist: {
      plumbing: true,
      electrical: true,
      hvac: true,
      paintAndWalls: false,
      safetyLocks: true,
    },
    damages: 'Pre-lease wall touch-up needed in hallway.',
    repairRequired: true,
    photos: [],
  },
]

function loadStoredFacility() {
  try {
    const raw = localStorage.getItem(FAC_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // Ignore storage errors
  }
  return null
}

export function FacilityProvider({ children }) {
  const cached = loadStoredFacility()
  const { units, addExpense } = useExpenses()
  const { createMaintenanceRequest } = useMainCompany()
  const { showToast } = useToast()

  const [meterReadings, setMeterReadings] = useState(
    cached?.meterReadings || INITIAL_METERS
  )
  const [leases, setLeases] = useState(cached?.leases || INITIAL_LEASES)
  const [recurringTemplates, setRecurringTemplates] = useState(
    cached?.recurringTemplates || INITIAL_RECURRING
  )
  const [generatedKeys, setGeneratedKeys] = useState(
    cached?.generatedKeys || {}
  )
  const [inspections, setInspections] = useState(
    cached?.inspections || INITIAL_INSPECTIONS
  )

  useEffect(() => {
    try {
      localStorage.setItem(
        FAC_STORAGE_KEY,
        JSON.stringify({
          meterReadings,
          leases,
          recurringTemplates,
          generatedKeys,
          inspections,
        })
      )
    } catch {
      // Ignore
    }
  }, [meterReadings, leases, recurringTemplates, generatedKeys, inspections])

  // 1. Utility Meter Readings
  const addMeterReading = (input) => {
    const prevVal = Number(input.previousReading || 0)
    const currVal = Number(input.currentReading || 0)
    if (currVal < prevVal) {
      throw new Error('Current reading cannot be less than previous reading.')
    }
    const rateVal = Number(input.ratePerUnit || 0)
    const computedBill = Math.round(Math.max(0, currVal - prevVal) * rateVal)
    const hasManualFinal = input.finalBill !== undefined && String(input.finalBill).trim() !== ''
    const finalBill = hasManualFinal ? Number(input.finalBill) : computedBill
    if (Number.isNaN(finalBill) || finalBill < 0) {
      throw new Error('Final bill amount must be 0 or greater.')
    }
    const newReading = {
      id: `MTR-${Date.now().toString().slice(-5)}`,
      ...input,
      previousReading: prevVal,
      currentReading: currVal,
      ratePerUnit: rateVal,
      finalBill,
      postedToExpense: false,
      recordedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
    }
    setMeterReadings((prev) => [newReading, ...prev])
    showToast('Meter reading recorded', 'success')
    return newReading
  }

  const postMeterToExpense = (reading) => {
    if (reading.postedToExpense) {
      showToast('Already posted to unit expenses', 'info')
      return
    }
    const consumption = Math.max(0, reading.currentReading - reading.previousReading)
    const amount =
      reading.finalBill !== undefined && reading.finalBill !== ''
        ? Number(reading.finalBill)
        : Math.round(consumption * reading.ratePerUnit)
    addExpense({
      propertyId: reading.propertyId,
      unitId: reading.unitId,
      expenseGroup: 'Other Expenses',
      category: 'Emergency Expenses',
      title: `${reading.utilityType} Bill${consumption > 0 ? ` (${consumption} units)` : ''}`,
      month: reading.month,
      amount,
      splitType: 'Individual',
      allocations: { [reading.unitId]: amount },
      status: 'Unpaid',
    })
    setMeterReadings((prev) =>
      prev.map((m) => (m.id === reading.id ? { ...m, postedToExpense: true } : m))
    )
    showToast('Bill posted to Unit-wise Expenses', 'success')
  }

  const deleteMeterReading = (id) => {
    setMeterReadings((prev) => prev.filter((m) => m.id !== id))
    showToast('Meter reading deleted', 'info')
  }

  // 2. Lease Management
  const addLease = (input) => {
    const newLease = {
      id: `LSE-${Date.now().toString().slice(-5)}`,
      ...input,
      monthlyRent: Number(input.monthlyRent),
      securityDeposit: Number(input.securityDeposit || 0),
    }
    setLeases((prev) => [newLease, ...prev])
    showToast('Rental lease agreement saved', 'success')
    return newLease
  }

  const renewLease = (id) => {
    setLeases((prev) =>
      prev.map((l) => {
        if (l.id !== id) return l
        const exp = new Date(l.expiryDate)
        exp.setFullYear(exp.getFullYear() + 1)
        return {
          ...l,
          expiryDate: exp.toISOString().slice(0, 10),
          status: 'Active',
        }
      })
    )
    showToast('Lease renewed for 12 months', 'success')
  }

  const deleteLease = (id) => {
    setLeases((prev) => prev.filter((l) => l.id !== id))
    showToast('Lease record deleted', 'info')
  }

  // 3. Recurring Expense Automation
  const addRecurringTemplate = (input) => {
    const item = {
      id: `REC-${Date.now().toString().slice(-5)}`,
      active: true,
      ...input,
      amount: Number(input.amount),
    }
    setRecurringTemplates((prev) => [item, ...prev])
    showToast('Recurring expense template added', 'success')
  }

  const toggleRecurringTemplate = (id) => {
    setRecurringTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, active: !t.active } : t))
    )
  }

  const generateRecurringForMonth = (month) => {
    let createdCount = 0
    const nextKeys = { ...generatedKeys }

    recurringTemplates.forEach((tpl) => {
      if (!tpl.active) return
      const key = `${tpl.id}::${month}`
      if (nextKeys[key]) return

      const propUnits = units.filter((u) => u.propertyId === tpl.propertyId)
      if (propUnits.length === 0) return

      const allocations = {}
      const base = Math.floor(tpl.amount / propUnits.length)
      const rem = tpl.amount - base * propUnits.length
      propUnits.forEach((u, idx) => {
        allocations[u.id] = idx === 0 ? base + rem : base
      })

      addExpense({
        propertyId: tpl.propertyId,
        unitId: 'SHARED',
        expenseGroup: tpl.expenseGroup,
        category: tpl.category,
        title: `${tpl.title} (Auto-Recurring)`,
        month,
        amount: tpl.amount,
        splitType: tpl.splitType === 'Percentage' ? 'Equal' : tpl.splitType,
        allocations,
        status: 'Unpaid',
      })

      nextKeys[key] = new Date().toISOString()
      createdCount += 1
    })

    if (createdCount > 0) {
      setGeneratedKeys(nextKeys)
      showToast(
        `Generated ${createdCount} recurring expense${createdCount > 1 ? 's' : ''} for ${month}`,
        'success'
      )
    } else {
      showToast(`All active recurring expenses already generated for ${month}`, 'info')
    }
  }

  // 4. Property Inspections
  const addInspection = (input) => {
    const newIns = {
      id: `INS-${Date.now().toString().slice(-5)}`,
      ...input,
      photos: input.photos || [],
    }
    setInspections((prev) => [newIns, ...prev])
    showToast('Property inspection recorded', 'success')
    return newIns
  }

  const createRepairFromInspection = (ins) => {
    createMaintenanceRequest({
      title: `Inspection Repair: ${ins.damages || 'Reported issue'}`,
      propertyId: ins.propertyId,
      priority: 'High',
      assignedCompanyId: '',
      estimatedCost: 25000,
    })
    showToast('Maintenance request created from inspection', 'success')
  }

  const deleteInspection = (id) => {
    setInspections((prev) => prev.filter((i) => i.id !== id))
    showToast('Inspection record deleted', 'info')
  }

  return (
    <FacilityContext.Provider
      value={{
        meterReadings,
        leases,
        recurringTemplates,
        generatedKeys,
        inspections,
        addMeterReading,
        postMeterToExpense,
        deleteMeterReading,
        addLease,
        renewLease,
        deleteLease,
        addRecurringTemplate,
        toggleRecurringTemplate,
        generateRecurringForMonth,
        addInspection,
        createRepairFromInspection,
        deleteInspection,
      }}
    >
      {children}
    </FacilityContext.Provider>
  )
}

