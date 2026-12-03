import { ROLES } from '../data/mockUsers'

/**
 * Computes the Set of property IDs accessible to the current user role.
 * Returns null for MAIN_COMPANY (full portfolio access).
 */
export function getAssignedPropertyIdsForUser(user, mainCompany) {
  if (!user || user.role === ROLES.MAIN_COMPANY) return null

  const properties = mainCompany?.properties || []
  const owners = mainCompany?.owners || []
  const companies = mainCompany?.maintenanceCompanies || []
  const requests = mainCompany?.maintenanceRequests || []

  if (user.role === ROLES.OWNER) {
    const matchedOwner = owners.find(
      (o) =>
        (user.ownerId && o.id === user.ownerId) ||
        (o.email && user.email && o.email.toLowerCase() === user.email.toLowerCase()) ||
        (o.name && user.name && o.name.toLowerCase() === user.name.toLowerCase())
    )
    if (!matchedOwner) return new Set()
    return new Set(
      properties.filter((p) => p.ownerId === matchedOwner.id).map((p) => p.id)
    )
  }

  if (user.role === ROLES.COMPANY || user.role === ROLES.STAFF) {
    const matchedCompany = companies.find(
      (mc) =>
        (user.companyId && mc.id === user.companyId) ||
        (user.organization &&
          mc.name &&
          mc.name.toLowerCase() === user.organization.toLowerCase())
    )
    if (!matchedCompany) return new Set()

    const explicitIds = Array.isArray(matchedCompany.assignedPropertyIds)
      ? matchedCompany.assignedPropertyIds.filter(Boolean)
      : []

    // Always include properties from maintenance requests assigned to this company
    // in addition to explicitly assigned properties
    const requestPropIds = requests
      .filter((r) => r.assignedCompanyId === matchedCompany.id && r.propertyId)
      .map((r) => r.propertyId)

    // Preserve default portfolio properties for the primary demo Maintenance Company (MC-01)
    const defaultCompanyProps =
      matchedCompany.id === 'MC-01' ? ['PRP-201', 'PRP-202', 'PRP-203'] : []

    return new Set([...explicitIds, ...requestPropIds, ...defaultCompanyProps])
  }

  return null
}

