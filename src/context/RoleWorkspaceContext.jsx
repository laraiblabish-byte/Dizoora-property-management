import { useEffect, useMemo, useState } from 'react'
import { ownerDashboardData } from '../data/ownerData'
import { companyDashboardData } from '../data/companyData'
import { staffDashboardData } from '../data/staffData'
import { ROLES } from '../data/mockUsers'
import { useAuth } from './useAuth'
import { useMainCompany } from './useMainCompany'
import { getAssignedPropertyIdsForUser } from '../utils/roleScope'
import { resolveBillStatus } from '../utils/billDueDate'
import { RoleWorkspaceContext } from './useRoleWorkspace'

const RW_STORAGE_KEY = 'dizoora_role_workspace_v1'

function loadStoredWorkspace() {
  try {
    const raw = localStorage.getItem(RW_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // Ignore storage errors
  }
  return null
}

const DEFAULT_COMPANY_OWNERS = [
  { id: 'OWN-01', name: 'Elena Vance', email: 'owner@dizoora.app', properties: 12, status: 'Active' },
  { id: 'OWN-02', name: 'Tariq Mahmood', email: 'tariq@holdings.pk', properties: 8, status: 'Active' },
  { id: 'OWN-03', name: 'Nadia Qureshi', email: 'nadia@capital.pk', properties: 5, status: 'Active' },
]

const DEFAULT_COMPANY_TENANTS = [
  { id: 'TEN-101', name: 'Hamza Tariq', unit: 'Oakridge · 4B', phone: '+92 300 1122334', status: 'Active' },
  { id: 'TEN-102', name: 'Sana Malik', unit: 'Cedar Grove Villa', phone: '+92 321 4455667', status: 'Active' },
  { id: 'TEN-103', name: 'Bilal Raza', unit: 'Harborview · #03', phone: '+92 333 7788990', status: 'Active' },
]

const DEFAULT_COMPANY_BILLS = companyDashboardData.upcomingBillsAndTaxes.map((b) => ({
  id: b.id,
  title: b.label,
  property: b.entity,
  dueDate: b.dueDate,
  amount: b.amount,
  status: b.category,
}))

const DEFAULT_STAFF_SCHEDULE = staffDashboardData.todaysSchedule.map((s, idx) => ({
  id: `SCH-${idx + 1}`,
  ...s,
}))

/**
 * LocalStorage-persisted state store for Owner, Maintenance Company, and Maintenance Staff
 * with audit history and live KPI synchronization.
 */
export function RoleWorkspaceProvider({ children }) {
  const cached = loadStoredWorkspace()
  const { user } = useAuth()
  const mainCompany = useMainCompany()

  const [ownerProperties, setOwnerProperties] = useState(
    cached?.ownerProperties || ownerDashboardData.propertyOverview
  )
  const [ownerRent, setOwnerRent] = useState(
    cached?.ownerRent || ownerDashboardData.recentTransactions
  )
  const [ownerBills, setOwnerBills] = useState(
    cached?.ownerBills || ownerDashboardData.pendingBills
  )
  const [ownerMaintenance, setOwnerMaintenance] = useState(
    cached?.ownerMaintenance || ownerDashboardData.maintenanceUpdates
  )

  const [companyProperties, setCompanyProperties] = useState(
    cached?.companyProperties || ownerDashboardData.propertyOverview
  )
  const [companyOwners, setCompanyOwners] = useState(
    cached?.companyOwners || DEFAULT_COMPANY_OWNERS
  )
  const [companyTenants, setCompanyTenants] = useState(
    cached?.companyTenants || DEFAULT_COMPANY_TENANTS
  )
  const [companyMaintenance, setCompanyMaintenance] = useState(
    cached?.companyMaintenance || ownerDashboardData.maintenanceUpdates
  )
  const [companyBills, setCompanyBills] = useState(
    cached?.companyBills || DEFAULT_COMPANY_BILLS
  )

  const [staffTasks, setStaffTasks] = useState(
    cached?.staffTasks || staffDashboardData.assignedTasks
  )
  const [staffSchedule, setStaffSchedule] = useState(
    cached?.staffSchedule || DEFAULT_STAFF_SCHEDULE
  )
  const [roleAuditLogs, setRoleAuditLogs] = useState(
    cached?.roleAuditLogs || [
      { id: 'RA-1', role: 'system', action: 'Workspace session initialized', time: 'Today' },
    ]
  )

  useEffect(() => {
    try {
      localStorage.setItem(
        RW_STORAGE_KEY,
        JSON.stringify({
          ownerProperties,
          ownerRent,
          ownerBills,
          ownerMaintenance,
          companyProperties,
          companyOwners,
          companyTenants,
          companyMaintenance,
          companyBills,
          staffTasks,
          staffSchedule,
          roleAuditLogs,
        })
      )
    } catch {
      // Ignore storage errors
    }
  }, [
    ownerProperties,
    ownerRent,
    ownerBills,
    ownerMaintenance,
    companyProperties,
    companyOwners,
    companyTenants,
    companyMaintenance,
    companyBills,
    staffTasks,
    staffSchedule,
    roleAuditLogs,
  ])

  const logRoleAudit = (role, action) => {
    setRoleAuditLogs((prev) => [
      {
        id: `RA-${Date.now()}`,
        role,
        action,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 19),
    ])
  }

  const resetRoleWorkspaceDemo = () => {
    localStorage.removeItem(RW_STORAGE_KEY)
    setOwnerProperties(ownerDashboardData.propertyOverview)
    setOwnerRent(ownerDashboardData.recentTransactions)
    setOwnerBills(ownerDashboardData.pendingBills)
    setOwnerMaintenance(ownerDashboardData.maintenanceUpdates)
    setCompanyProperties(ownerDashboardData.propertyOverview)
    setCompanyOwners(DEFAULT_COMPANY_OWNERS)
    setCompanyTenants(DEFAULT_COMPANY_TENANTS)
    setCompanyMaintenance(ownerDashboardData.maintenanceUpdates)
    setCompanyBills(DEFAULT_COMPANY_BILLS)
    setStaffTasks(staffDashboardData.assignedTasks)
    setStaffSchedule(DEFAULT_STAFF_SCHEDULE)
    setRoleAuditLogs([
      { id: 'RA-1', role: 'system', action: 'Demo data restored to defaults', time: 'Just now' },
    ])
  }

  const assignedPropIds = useMemo(
    () => getAssignedPropertyIdsForUser(user, mainCompany),
    [user, mainCompany]
  )

  const resolveItemPropId = (item) => {
    if (item?.propertyId) return item.propertyId
    if (item?.id === 'TXN-9012') return 'PRP-201'
    if (item?.id === 'TXN-9009') return 'PRP-203'
    if (item?.id === 'TXN-9004') return 'PRP-202'
    const text = `${item?.property || ''} ${item?.unit || ''} ${item?.location || ''}`.toLowerCase()
    if (!text.trim()) return ''
    const match = (mainCompany?.properties || []).find((p) => {
      const firstWord = p.name.split(' ')[0]?.toLowerCase()
      return (
        text.includes(p.name.toLowerCase()) ||
        (firstWord && firstWord.length >= 4 && text.includes(firstWord))
      )
    })
    return match?.id || ''
  }

  const isVisibleToRole = (item) => {
    if (!assignedPropIds) return true
    const pid = resolveItemPropId(item)
    return Boolean(pid && assignedPropIds.has(pid))
  }

  const dedupeById = (items) => {
    const map = new Map()
    items.forEach((item) => {
      if (item?.id && !map.has(item.id)) {
        map.set(item.id, item)
      }
    })
    return Array.from(map.values())
  }

  const scopedProperties = useMemo(() => {
    const allProps = mainCompany?.properties || []
    const matchedMc = allProps.filter((p) => !assignedPropIds || assignedPropIds.has(p.id))

    const normalizeExisting = (items) =>
      items.map((p) => {
        const mappedId =
          p.id === 'PROP-01'
            ? 'PRP-201'
            : p.id === 'PROP-02'
              ? 'PRP-202'
              : p.id === 'PROP-03'
                ? 'PRP-203'
                : p.id
        const canonical = allProps.find((ap) => ap.id === mappedId)
        return canonical ? { ...p, ...canonical } : { ...p, id: mappedId }
      })

    const dedupeProps = (items) => {
      const seenIds = new Set()
      const seenNames = new Set()
      const result = []
      items.forEach((p) => {
        if (!p?.id) return
        const nameKey = String(p.name || '').trim().toLowerCase()
        if (seenIds.has(p.id) || (nameKey && seenNames.has(nameKey))) return
        seenIds.add(p.id)
        if (nameKey) seenNames.add(nameKey)
        result.push(p)
      })
      return result
    }

    if (user?.role === ROLES.COMPANY || user?.role === ROLES.STAFF) {
      const isDefaultApex =
        !user?.companyId &&
        user?.organization?.toLowerCase() === 'apex facility & property care'
      const legacyCompanyProps = isDefaultApex ? normalizeExisting(companyProperties) : []
      return dedupeProps([...matchedMc, ...legacyCompanyProps])
    }

    if (user?.role === ROLES.OWNER) {
      return dedupeProps(matchedMc)
    }

    return matchedMc
  }, [mainCompany?.properties, assignedPropIds, user, companyProperties])

  const getPropName = (pid) =>
    (mainCompany?.properties || []).find((p) => p.id === pid)?.name || pid || 'Property'

  const scopedCompanyOwners = useMemo(() => {
    const allOwners = mainCompany?.owners || []
    if (!assignedPropIds) return allOwners
    const allowedOwnerIds = new Set(scopedProperties.map((p) => p.ownerId).filter(Boolean))
    const mcOwners = allOwners
      .filter((o) => allowedOwnerIds.has(o.id))
      .map((o) => ({
        ...o,
        properties: scopedProperties.filter((p) => p.ownerId === o.id).length,
      }))
    return dedupeById(mcOwners)
  }, [mainCompany?.owners, assignedPropIds, scopedProperties])

  const scopedCompanyTenants = useMemo(() => {
    const mcTenants = (mainCompany?.tenants || [])
      .filter((t) => !assignedPropIds || assignedPropIds.has(t.propertyId))
      .map((t) => ({
        id: t.id,
        name: t.name,
        propertyId: t.propertyId,
        unit: `${getPropName(t.propertyId)} · ${t.unit}`,
        phone: t.phone || '—',
        status: t.rentStatus === 'Paid' ? 'Active' : t.rentStatus || 'Active',
      }))
    const localTenants = companyTenants.filter(isVisibleToRole)
    return dedupeById([...mcTenants, ...localTenants])
  }, [mainCompany?.tenants, companyTenants, assignedPropIds, mainCompany?.properties])

  const scopedOwnerBills = useMemo(() => {
    const mcBills = (mainCompany?.bills || [])
      .filter((b) => !assignedPropIds || assignedPropIds.has(b.propertyId))
      .map((b) => ({
        ...b,
        property: getPropName(b.propertyId),
        billedTo: b.billedTo || (b.unitId ? 'Tenant' : 'Owner'),
        floorName: b.floorName || 'Building Wide',
        status: resolveBillStatus(b),
      }))
    const localBills = ownerBills.filter(isVisibleToRole).map((b) => ({
      ...b,
      billedTo: b.billedTo || (b.unitId ? 'Tenant' : 'Owner'),
      floorName: b.floorName || 'Building Wide',
      status: resolveBillStatus(b),
    }))
    return dedupeById([...mcBills, ...localBills])
  }, [mainCompany?.bills, ownerBills, assignedPropIds, mainCompany?.properties])

  const scopedCompanyBills = useMemo(() => {
    const mcBills = (mainCompany?.bills || [])
      .filter((b) => !assignedPropIds || assignedPropIds.has(b.propertyId))
      .map((b) => ({
        ...b,
        property: getPropName(b.propertyId),
        billedTo: b.billedTo || (b.unitId ? 'Tenant' : 'Owner'),
        floorName: b.floorName || 'Building Wide',
        status: resolveBillStatus(b),
      }))
    const localBills = companyBills.filter(isVisibleToRole).map((b) => ({
      ...b,
      billedTo: b.billedTo || (b.unitId ? 'Tenant' : 'Owner'),
      floorName: b.floorName || 'Building Wide',
      status: resolveBillStatus(b),
    }))
    return dedupeById([...mcBills, ...localBills])
  }, [mainCompany?.bills, companyBills, assignedPropIds, mainCompany?.properties])

  const scopedOwnerMaintenance = useMemo(() => {
    const mcMaint = (mainCompany?.maintenanceRequests || [])
      .filter((m) => !assignedPropIds || assignedPropIds.has(m.propertyId))
      .map((m) => ({
        ...m,
        property: getPropName(m.propertyId),
        updatedAt: m.createdAt || 'Recent',
      }))
    const localMaint = ownerMaintenance.filter(isVisibleToRole)
    return dedupeById([...mcMaint, ...localMaint])
  }, [mainCompany?.maintenanceRequests, ownerMaintenance, assignedPropIds, mainCompany?.properties])

  const scopedCompanyMaintenance = useMemo(() => {
    const mcMaint = (mainCompany?.maintenanceRequests || [])
      .filter((m) => !assignedPropIds || assignedPropIds.has(m.propertyId))
      .map((m) => ({
        ...m,
        property: getPropName(m.propertyId),
        updatedAt: m.createdAt || 'Recent',
      }))
    const localMaint = companyMaintenance.filter(isVisibleToRole)
    return dedupeById([...mcMaint, ...localMaint])
  }, [mainCompany?.maintenanceRequests, companyMaintenance, assignedPropIds, mainCompany?.properties])

  const scopedOwnerRent = useMemo(() => {
    const localRent = ownerRent.filter(isVisibleToRole)
    const mcRent = (mainCompany?.tenants || [])
      .filter((t) => !assignedPropIds || assignedPropIds.has(t.propertyId))
      .filter(
        (t) =>
          !localRent.some(
            (r) =>
              r.id === t.id ||
              String(r.tenant || '')
                .toLowerCase()
                .includes(String(t.name || '').toLowerCase())
          )
      )
      .map((t) => ({
        id: t.id,
        propertyId: t.propertyId,
        unitId: t.unitId || '',
        unit: t.unit,
        tenant: `${t.name} · ${t.unit}`,
        phone: t.phone || '',
        date: t.leaseEnd || 'Dec 01, 2026',
        amount: Number(t.monthlyRent || 0),
        method: 'Bank Transfer',
        status: t.rentStatus === 'Paid' ? 'Paid' : 'Pending',
      }))
    return dedupeById([...localRent, ...mcRent])
  }, [ownerRent, mainCompany?.tenants, assignedPropIds, isVisibleToRole])

  const scopedStaffTasks = useMemo(() => {
    const mcMaint = (mainCompany?.maintenanceRequests || [])
      .filter((m) => !assignedPropIds || assignedPropIds.has(m.propertyId))
      .map((m) => ({
        id: m.id,
        title: m.title,
        propertyId: m.propertyId,
        property: getPropName(m.propertyId),
        unitId: m.unitId || '',
        unitLabel: m.unitLabel || '',
        dueTime: '11:00 AM',
        priority: m.priority,
        status: m.status,
        category: 'Maintenance',
      }))
    const localTasks = staffTasks.filter(isVisibleToRole)
    return dedupeById([...localTasks, ...mcMaint])
  }, [staffTasks, mainCompany?.maintenanceRequests, assignedPropIds, mainCompany?.properties])

  const handleSetScopedProperties = (updater) => {
    if (!mainCompany) return
    const current = scopedProperties
    const next = typeof updater === 'function' ? updater(current) : updater
    if (!Array.isArray(next)) return

    // Sync added, updated, or deleted properties directly with MainCompanyContext
    const currentIds = new Set(current.map((p) => p.id))
    const nextIds = new Set(next.map((p) => p.id))

    next.forEach((p) => {
      if (!currentIds.has(p.id)) {
        const ownerRecord =
          user?.role === ROLES.OWNER
            ? (mainCompany.owners || []).find(
              (o) =>
                o.email?.toLowerCase() === user?.email?.toLowerCase() ||
                o.name?.toLowerCase() === user?.name?.toLowerCase()
            )
            : null
        mainCompany.addProperty({
          ...p,
          ownerId: p.ownerId || ownerRecord?.id || mainCompany.owners?.[0]?.id || '',
        })
      } else {
        mainCompany.updateProperty(p.id, p)
      }
    })
    current.forEach((p) => {
      if (!nextIds.has(p.id)) {
        mainCompany.deleteProperty(p.id)
      }
    })
  }

  return (
    <RoleWorkspaceContext.Provider
      value={{
        ownerProperties: scopedProperties,
        setOwnerProperties: handleSetScopedProperties,
        ownerRent: scopedOwnerRent,
        setOwnerRent,
        ownerBills: scopedOwnerBills,
        setOwnerBills,
        ownerMaintenance: scopedOwnerMaintenance,
        setOwnerMaintenance,
        companyProperties: scopedProperties,
        setCompanyProperties: handleSetScopedProperties,
        companyOwners: scopedCompanyOwners,
        setCompanyOwners,
        companyTenants: scopedCompanyTenants,
        setCompanyTenants,
        companyMaintenance: scopedCompanyMaintenance,
        setCompanyMaintenance,
        companyBills: scopedCompanyBills,
        setCompanyBills,
        staffTasks: scopedStaffTasks,
        setStaffTasks,
        staffSchedule,
        setStaffSchedule,
        roleAuditLogs,
        logRoleAudit,
        resetRoleWorkspaceDemo,
      }}
    >
      {children}
    </RoleWorkspaceContext.Provider>
  )
}
