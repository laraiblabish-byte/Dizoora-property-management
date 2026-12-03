import { useEffect, useMemo, useState } from 'react'
import { initialMainCompanyData } from '../data/mainCompanyData'
import { MainCompanyContext } from './useMainCompany'
import {
  formatRecurringDueDate,
  getFourthOfMonthDueDate,
  resolveBillStatus,
} from '../utils/billDueDate'

const MC_STORAGE_KEY = 'dizoora_main_company_v1'

function loadStoredState() {
  try {
    const raw = localStorage.getItem(MC_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // Ignore storage errors
  }
  return null
}

const DEFAULT_AUDIT = [
  { id: 'AUD-1', actor: 'Tariq Javed', action: 'Initialized Main Company portfolio workspace', time: 'Today, 08:30 AM' },
  { id: 'AUD-2', actor: 'Tariq Javed', action: 'Approved maintenance report MR-504 (PKR 52,000)', time: 'Yesterday' },
]

const DEFAULT_TECHNICIANS = [
  {
    id: 'TECH-101',
    name: 'Usman Akram',
    phone: '+92 300 4411220',
    workType: 'HVAC Technician',
    companyId: 'MC-01',
  },
  {
    id: 'TECH-102',
    name: 'Kashif Mehmood',
    phone: '+92 321 7788991',
    workType: 'Plumber',
    companyId: 'MC-01',
  },
  {
    id: 'TECH-103',
    name: 'Imran Qureshi',
    phone: '+92 333 9900112',
    workType: 'Electrician',
    companyId: 'MC-02',
  },
]

const DEFAULT_TAXES = [
  {
    id: 'TAX-101',
    title: 'Shop #01 Commercial Trade & Property Tax',
    taxGroup: 'Shop Tax',
    taxType: 'Shop / Commercial Tax',
    propertyId: 'PRP-201',
    unitId: 'UNT-101',
    unitNumber: 'Unit 4B',
    floorName: 'Ground Floor',
    payerName: 'Hamza Tariq',
    amount: 45000,
    dueDate: 'Dec 10, 2026',
    status: 'Pending',
  },
  {
    id: 'TAX-102',
    title: 'Q4 Provincial Property Tax',
    taxGroup: 'Property Tax',
    taxType: 'Provincial Property Tax',
    propertyId: 'PRP-204',
    unitId: '',
    unitNumber: '',
    floorName: 'Building Wide',
    payerName: 'Property Owner',
    amount: 142000,
    dueDate: 'Dec 15, 2026',
    status: 'Due Soon',
  },
]

export function MainCompanyProvider({ children }) {
  const cached = loadStoredState()

  const [owners, setOwners] = useState(cached?.owners || initialMainCompanyData.owners)
  const [properties, setProperties] = useState(cached?.properties || initialMainCompanyData.properties)
  const [tenants, setTenants] = useState(cached?.tenants || initialMainCompanyData.tenants)
  const [bills, setBills] = useState(cached?.bills || initialMainCompanyData.bills)
  const [taxes, setTaxes] = useState(cached?.taxes || DEFAULT_TAXES)
  const [maintenanceCompanies, setMaintenanceCompanies] = useState(
    cached?.maintenanceCompanies || initialMainCompanyData.maintenanceCompanies
  )
  const [technicians, setTechnicians] = useState(
    cached?.technicians || DEFAULT_TECHNICIANS
  )
  const [maintenanceRequests, setMaintenanceRequests] = useState(
    cached?.maintenanceRequests || initialMainCompanyData.maintenanceRequests
  )
  const [notifications, setNotifications] = useState(
    cached?.notifications || initialMainCompanyData.notifications
  )
  const [auditLogs, setAuditLogs] = useState(cached?.auditLogs || DEFAULT_AUDIT)

  useEffect(() => {
    try {
      localStorage.setItem(
        MC_STORAGE_KEY,
        JSON.stringify({
          owners,
          properties,
          tenants,
          bills,
          taxes,
          maintenanceCompanies,
          technicians,
          maintenanceRequests,
          notifications,
          auditLogs,
        })
      )
    } catch {
      // Ignore storage quota errors
    }
  }, [owners, properties, tenants, bills, taxes, maintenanceCompanies, technicians, maintenanceRequests, notifications, auditLogs])

  const logAudit = (action) => {
    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now()}`,
        actor: 'Main Company',
        action,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 19),
    ])
  }

  // Owners CRUD
  const addOwner = (ownerInput) => {
    const { assignedPropertyIds, ...rest } = ownerInput
    const propIds = Array.isArray(assignedPropertyIds) ? assignedPropertyIds : []
    const newOwner = {
      id: `OWN-${Date.now().toString().slice(-4)}`,
      propertiesCount: propIds.length,
      status: 'Active',
      password: 'Password123!',
      ...rest,
    }
    setOwners((prev) => [newOwner, ...prev])
    if (propIds.length > 0) {
      const idSet = new Set(propIds)
      setProperties((prev) =>
        prev.map((p) => (idSet.has(p.id) ? { ...p, ownerId: newOwner.id } : p))
      )
    }
    logAudit(`Added property owner ${newOwner.name}`)
    return newOwner
  }
  const updateOwner = (id, updates) => {
    const { assignedPropertyIds, ...rest } = updates
    setOwners((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              ...rest,
              password: rest.password ? rest.password : o.password || 'Password123!',
              ...(Array.isArray(assignedPropertyIds)
                ? { propertiesCount: assignedPropertyIds.length }
                : {}),
            }
          : o
      )
    )
    if (Array.isArray(assignedPropertyIds)) {
      const idSet = new Set(assignedPropertyIds)
      setProperties((prev) =>
        prev.map((p) => {
          if (idSet.has(p.id)) return { ...p, ownerId: id }
          if (p.ownerId === id) return { ...p, ownerId: '' }
          return p
        })
      )
    }
    logAudit(`Updated owner ${id}`)
  }
  const deleteOwner = (id) => {
    setOwners((prev) => prev.filter((o) => o.id !== id))
    logAudit(`Removed owner ${id}`)
  }

  // Properties CRUD
  const addProperty = (propInput) => {
    const newProp = {
      id: `PRP-${Date.now().toString().slice(-4)}`,
      ...propInput,
      monthlyRent: Number(propInput.monthlyRent),
    }
    setProperties((prev) => [newProp, ...prev])
    setOwners((prev) =>
      prev.map((o) =>
        o.id === newProp.ownerId
          ? { ...o, propertiesCount: o.propertiesCount + 1 }
          : o
      )
    )
    logAudit(`Added property ${newProp.name} (${newProp.areaSize})`)
    return newProp
  }
  const updateProperty = (id, updates) => {
    setProperties((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, ...updates, monthlyRent: Number(updates.monthlyRent ?? p.monthlyRent) }
          : p
      )
    )
    logAudit(`Updated property ${id}`)
  }
  const deleteProperty = (id) => {
    setProperties((prev) => prev.filter((p) => p.id !== id))
    logAudit(`Deleted property ${id}`)
  }
  const linkPropertyToOwner = (propertyId, ownerId) => {
    setProperties((prev) =>
      prev.map((p) => (p.id === propertyId ? { ...p, ownerId } : p))
    )
    logAudit(`Linked property ${propertyId} to owner ${ownerId}`)
  }

  // Tenants / Rent CRUD
  const addTenant = (tenantInput) => {
    const newTenant = {
      id: `TEN-${300 + tenants.length + 1}`,
      ...tenantInput,
      monthlyRent: Number(tenantInput.monthlyRent),
    }
    setTenants((prev) => [newTenant, ...prev])
    logAudit(`Added tenant ${newTenant.name}`)
    return newTenant
  }
  const updateTenant = (id, updates) => {
    setTenants((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, ...updates, monthlyRent: Number(updates.monthlyRent ?? t.monthlyRent) }
          : t
      )
    )
    logAudit(`Updated tenant record ${id}`)
  }
  const deleteTenant = (id) => {
    setTenants((prev) => prev.filter((t) => t.id !== id))
    logAudit(`Removed tenant ${id}`)
  }

  // Bills CRUD
  const resolvedBills = useMemo(
    () => bills.map((b) => ({ ...b, status: resolveBillStatus(b) })),
    [bills]
  )

  const addBill = (billInput) => {
    const newBill = {
      id: billInput.id || `BIL-${Date.now().toString().slice(-5)}`,
      status: 'Pending',
      recurrence: 'One-Time',
      billedTo: billInput.unitId ? 'Tenant' : 'Owner',
      dueDate: billInput.dueDate || getFourthOfMonthDueDate(),
      ...billInput,
      amount: Number(billInput.amount),
    }
    setBills((prev) => [newBill, ...prev])
    logAudit(`Logged bill ${newBill.title} (PKR ${newBill.amount.toLocaleString()})`)
    return newBill
  }
  const updateBill = (id, updates) => {
    setBills((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, ...updates, amount: Number(updates.amount ?? b.amount) } : b
      )
    )
    logAudit(`Updated bill ${id}`)
  }
  const deleteBill = (id) => {
    setBills((prev) => prev.filter((b) => b.id !== id))
    logAudit(`Deleted bill ${id}`)
  }

  const generateRecurringBillsForMonth = (targetYm) => {
    const now = new Date()
    const fallbackYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    const ym = targetYm || fallbackYm

    const existingKeys = new Set(bills.map((b) => b.generatedKey).filter(Boolean))
    const seenGroups = new Set()
    const generated = []

    bills.forEach((b) => {
      if (b.recurrence !== 'Monthly') return
      const groupId = b.recurrenceGroupId || b.id
      if (seenGroups.has(groupId)) return
      seenGroups.add(groupId)

      const key = `${groupId}::${ym}`
      if (existingKeys.has(key)) return

      const sourceDue = new Date(b.dueDate)
      if (!Number.isNaN(sourceDue.getTime())) {
        const sourceYm = `${sourceDue.getFullYear()}-${String(sourceDue.getMonth() + 1).padStart(2, '0')}`
        if (sourceYm === ym && !b.generatedKey) return
      }

      generated.push({
        ...b,
        id: `BIL-${Date.now().toString().slice(-4)}${generated.length + 1}`,
        dueDate: formatRecurringDueDate(b.dueDate, ym, b.category),
        status: 'Pending',
        recurrence: 'Monthly',
        recurrenceGroupId: groupId,
        generatedKey: key,
      })
    })

    if (generated.length > 0) {
      setBills((prev) => {
        const prevKeys = new Set(prev.map((b) => b.generatedKey).filter(Boolean))
        const uniqueNew = generated.filter((g) => !prevKeys.has(g.generatedKey))
        return uniqueNew.length > 0 ? [...uniqueNew, ...prev] : prev
      })
      logAudit(`Generated ${generated.length} recurring monthly bill(s) for ${ym}`)
    }
    return { createdCount: generated.length, month: ym }
  }

  // Taxes CRUD
  const resolvedTaxes = useMemo(
    () => taxes.map((t) => ({ ...t, status: resolveBillStatus(t) })),
    [taxes]
  )

  const addTax = (taxInput) => {
    const newTax = {
      id: taxInput.id || `TAX-${Date.now().toString().slice(-5)}`,
      status: 'Pending',
      taxGroup: 'Property Tax',
      ...taxInput,
      amount: Number(taxInput.amount || 0),
    }
    setTaxes((prev) => [newTax, ...prev])
    logAudit(`Recorded ${newTax.taxGroup}: ${newTax.title} (PKR ${newTax.amount.toLocaleString()})`)
    return newTax
  }
  const updateTax = (id, updates) => {
    setTaxes((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, ...updates, amount: Number(updates.amount ?? t.amount) } : t
      )
    )
    logAudit(`Updated tax record ${id}`)
  }
  const deleteTax = (id) => {
    setTaxes((prev) => prev.filter((t) => t.id !== id))
    logAudit(`Deleted tax record ${id}`)
  }

  // Maintenance Requests CRUD
  const createMaintenanceRequest = (reqInput) => {
    const newReq = {
      id: `MR-${500 + maintenanceRequests.length + 1}`,
      status: reqInput.assignedCompanyId ? 'Scheduled' : 'Pending',
      reportApproved: false,
      createdAt: 'Just now',
      ...reqInput,
      estimatedCost: Number(reqInput.estimatedCost || 0),
    }
    setMaintenanceRequests((prev) => [newReq, ...prev])
    logAudit(`Created maintenance request ${newReq.id}: ${newReq.title}`)
    return newReq
  }
  const updateMaintenanceRequest = (id, updates) => {
    setMaintenanceRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, ...updates, estimatedCost: Number(updates.estimatedCost ?? r.estimatedCost) }
          : r
      )
    )
    logAudit(`Updated maintenance request ${id}`)
  }
  const deleteMaintenanceRequest = (id) => {
    setMaintenanceRequests((prev) => prev.filter((r) => r.id !== id))
    logAudit(`Deleted maintenance request ${id}`)
  }

  const assignMaintenanceCompany = (requestId, companyId) => {
    const compName = maintenanceCompanies.find((c) => c.id === companyId)?.name || companyId
    setMaintenanceRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, assignedCompanyId: companyId, status: r.status === 'Pending' ? 'Scheduled' : r.status }
          : r
      )
    )
    logAudit(`Assigned ${requestId} to ${compName}`)
  }

  const approveMaintenanceReport = (requestId) => {
    setMaintenanceRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, reportApproved: true, status: 'Completed' } : r
      )
    )
    logAudit(`Approved completed maintenance report ${requestId}`)
  }

  // Maintenance Companies CRUD
  const addMaintenanceCompany = (mcInput) => {
    const newMc = {
      id: `MC-0${maintenanceCompanies.length + 1}`,
      activeJobs: 0,
      slaRating: '95.0%',
      status: 'Active',
      ...mcInput,
    }
    setMaintenanceCompanies((prev) => [newMc, ...prev])
    logAudit(`Registered Maintenance Company ${newMc.name}`)
    return newMc
  }
  const updateMaintenanceCompany = (id, updates) => {
    setMaintenanceCompanies((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    )
    logAudit(`Updated Maintenance Company ${id}`)
  }
  const deleteMaintenanceCompany = (id) => {
    setMaintenanceCompanies((prev) => prev.filter((c) => c.id !== id))
    logAudit(`Removed Maintenance Company ${id}`)
  }

  // Technicians / Workers CRUD
  const addTechnician = (techInput) => {
    const newTech = {
      id: `TECH-${Date.now().toString().slice(-4)}`,
      ...techInput,
    }
    setTechnicians((prev) => [newTech, ...prev])
    logAudit(`Added technician ${newTech.name} (${newTech.workType})`)
    return newTech
  }
  const updateTechnician = (id, updates) => {
    setTechnicians((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    )
    logAudit(`Updated technician ${id}`)
  }
  const deleteTechnician = (id) => {
    setTechnicians((prev) => prev.filter((t) => t.id !== id))
    logAudit(`Removed technician ${id}`)
  }

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  const resetMainCompanyDemo = () => {
    localStorage.removeItem(MC_STORAGE_KEY)
    setOwners(initialMainCompanyData.owners)
    setProperties(initialMainCompanyData.properties)
    setTenants(initialMainCompanyData.tenants)
    setBills(initialMainCompanyData.bills)
    setTaxes(DEFAULT_TAXES)
    setMaintenanceCompanies(initialMainCompanyData.maintenanceCompanies)
    setTechnicians(DEFAULT_TECHNICIANS)
    setMaintenanceRequests(initialMainCompanyData.maintenanceRequests)
    setNotifications(initialMainCompanyData.notifications)
    setAuditLogs(DEFAULT_AUDIT)
  }

  return (
    <MainCompanyContext.Provider
      value={{
        owners,
        properties,
        tenants,
        bills: resolvedBills,
        taxes: resolvedTaxes,
        addTax,
        updateTax,
        deleteTax,
        maintenanceCompanies,
        technicians,
        maintenanceRequests,
        notifications,
        auditLogs,
        financialTrend: initialMainCompanyData.financialTrend,
        addOwner,
        updateOwner,
        deleteOwner,
        addProperty,
        updateProperty,
        deleteProperty,
        linkPropertyToOwner,
        addTenant,
        updateTenant,
        deleteTenant,
        addBill,
        updateBill,
        deleteBill,
        generateRecurringBillsForMonth,
        createMaintenanceRequest,
        updateMaintenanceRequest,
        deleteMaintenanceRequest,
        assignMaintenanceCompany,
        approveMaintenanceReport,
        addMaintenanceCompany,
        updateMaintenanceCompany,
        deleteMaintenanceCompany,
        addTechnician,
        updateTechnician,
        deleteTechnician,
        markAllNotificationsRead,
        logAudit,
        resetMainCompanyDemo,
      }}
    >
      {children}
    </MainCompanyContext.Provider>
  )
}
