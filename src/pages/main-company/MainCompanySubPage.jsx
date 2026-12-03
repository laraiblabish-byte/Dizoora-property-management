import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Plus, Printer, RotateCcw } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { useTheme } from '../../context/useTheme'
import { useToast } from '../../context/useToast'
import { useMainCompany } from '../../context/useMainCompany'
import { useExpenses } from '../../context/useExpenses'
import { DataTable } from '../../components/ui/DataTable'
import { SearchFilterBar } from '../../components/ui/SearchFilterBar'
import { StatusBadge } from '../../components/StatusBadge'
import { StatusTimeline } from '../../components/ui/StatusTimeline'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog, Modal } from '../../components/ui/Modal'
import { FormInput, FormSelect } from '../../components/ui/FormInput'
import { RoleProfileView } from '../../components/profile/RoleProfileView'
import { UnitExpenseManager } from '../../components/expenses/UnitExpenseManager'
import { PaymentHistoryManager } from '../../components/payments/PaymentHistoryManager'
import { TaxManager } from '../../components/bills/TaxManager'
import { MeterReadingManager } from '../../components/facility/MeterReadingManager'
import { RecurringExpenseManager } from '../../components/facility/RecurringExpenseManager'
import { LeaseManager } from '../../components/facility/LeaseManager'
import { InspectionManager } from '../../components/facility/InspectionManager'
import { QrCodeManager } from '../../components/facility/QrCodeManager'
import { PropertyUnitsSection } from '../../components/properties/PropertyUnitsSection'
import { RentPropertyCards } from '../../components/rent/RentPropertyCards'
import { ReportsDashboard } from '../../components/reports/ReportsDashboard'
import { NotificationsCenterPage } from '../NotificationsCenterPage'
import { ReminderSettingsSection } from '../../components/notifications/ReminderSettingsSection'
import {
  CrudFormModal,
  RowActions,
  ViewDetailsModal,
} from '../../components/ui/CrudHelpers'
import { formatPKR } from '../../utils/currency'
import { printTableReport } from '../../utils/printReport'
import { FOURTH_DUE_CATEGORIES, getFourthOfMonthDueDate } from '../../utils/billDueDate'
import { PROPERTY_TYPE_OPTIONS } from '../../data/expenseData'

export function MainCompanySubPage({ title, description }) {
  const { user } = useAuth()
  const { theme, setTheme } = useTheme()
  const { showToast } = useToast()
  const { pathname } = useLocation()
  const {
    owners,
    properties,
    tenants,
    bills,
    maintenanceCompanies,
    technicians,
    maintenanceRequests,
    notifications,
    addOwner,
    updateOwner,
    deleteOwner,
    addProperty,
    updateProperty,
    deleteProperty,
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
    resetMainCompanyDemo,
  } = useMainCompany()
  const { units, updateUnit } = useExpenses()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [propertyFilter, setPropertyFilter] = useState('all')
  const [propertyTypeFilter, setPropertyTypeFilter] = useState('all')
  const [billsTab, setBillsTab] = useState('unit-expenses')
  const [billScopeFilter, setBillScopeFilter] = useState('all')
  const [billFloorFilter, setBillFloorFilter] = useState('all')
  const [billTargetMonth, setBillTargetMonth] = useState(() => {
    const d = new Date()
    d.setMonth(d.getMonth() + 1)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
  const [mcTab, setMcTab] = useState('companies')
  const [selectedRentPropertyId, setSelectedRentPropertyId] = useState(null)
  const [formModal, setFormModal] = useState({ open: false, item: null })
  const [viewItem, setViewItem] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [assignTarget, setAssignTarget] = useState(null)
  const [assignCompanyId, setAssignCompanyId] = useState('')
  const [savedBanner, setSavedBanner] = useState(false)

  const getOwnerName = (id) => owners.find((o) => o.id === id)?.name || 'Unassigned'
  const getPropName = (id) => properties.find((p) => p.id === id)?.name || id
  const getMcName = (id) =>
    maintenanceCompanies.find((c) => c.id === id)?.name || 'Unassigned'

  if (pathname.endsWith('/notifications')) {
    return <NotificationsCenterPage roleLabel="Main Company" />
  }

  if (pathname.endsWith('/profile')) {
    return (
      <div className="space-y-4">
        <RoleProfileView user={user} />
        <div className="dz-card rounded-2xl p-5">
          <h3 className="font-display text-sm font-bold text-[#172033] dark:text-[#F1F0F9]">
            Theme Preference
          </h3>
          <div className="mt-3 flex gap-2">
            <Button
              size="sm"
              variant={theme === 'dark' ? 'primary' : 'secondary'}
              onClick={() => setTheme('dark')}
            >
              Dark Mode
            </Button>
            <Button
              size="sm"
              variant={theme === 'light' ? 'primary' : 'secondary'}
              onClick={() => setTheme('light')}
            >
              Light Mode
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (pathname.endsWith('/settings')) {
    return (
      <div className="space-y-4">
        <RoleProfileView user={user} />
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setSavedBanner(true)
          }}
          className="dz-card space-y-4 rounded-2xl p-5"
        >
          <h3 className="font-display text-sm font-bold text-[#172033] dark:text-[#F1F0F9]">
            Main Company Settings
          </h3>
          {savedBanner && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              Main Company settings saved successfully.
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              id="mc-org"
              label="Holding Company Name"
              defaultValue={user?.organization}
            />
            <FormSelect
              id="mc-approval"
              label="Maintenance Report Approval"
              defaultValue="required"
              options={[
                { value: 'required', label: 'Require Main Company Sign-off' },
                { value: 'auto', label: 'Auto-approve under PKR 25,000' },
              ]}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                resetMainCompanyDemo()
                showToast('Default settings restored', 'info')
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restore Defaults
            </Button>
            <Button
              type="submit"
              size="sm"
              onClick={() => showToast('Main Company settings saved', 'success')}
            >
              Save Settings
            </Button>
          </div>
        </form>
        <ReminderSettingsSection />
      </div>
    )
  }

  if (pathname.endsWith('/reports')) {
    return <ReportsDashboard title={title} description={description} />
  }

  // Module-specific configuration
  let columns
  let rows
  let addLabel = ''
  let filters = []
  let formFields = []
  let onSave = () => {}
  let onDelete = () => {}
  let onFormFieldChange
  let getDetails = () => []

  const q = search.toLowerCase()

  if (pathname.endsWith('/properties')) {
    addLabel = 'Add Property'
    filters = [
      { label: 'All', value: 'all' },
      { label: 'Occupied', value: 'occupied' },
      { label: '1 Vacant', value: '1 vacant' },
    ]
    rows = properties.filter(
      (p) =>
        (p.name.toLowerCase().includes(q) || p.location.toLowerCase().includes(q)) &&
        (statusFilter === 'all' || p.status.toLowerCase() === statusFilter) &&
        (propertyTypeFilter === 'all' ||
          (p.propertyType || 'Residential') === propertyTypeFilter)
    )
    formFields = [
      { name: 'name', label: 'Property Name', required: true, placeholder: 'e.g. Pearl Residency' },
      {
        name: 'propertyType',
        label: 'Property Type',
        type: 'select',
        required: true,
        defaultValue: 'Residential',
        options: PROPERTY_TYPE_OPTIONS.map((t) => ({ value: t, label: t })),
      },
      { name: 'location', label: 'Location', required: true, placeholder: 'e.g. Gulberg III, Lahore' },
      {
        name: 'ownerId',
        label: 'Linked Property Owner',
        type: 'select',
        defaultValue: owners[0]?.id || '',
        options: owners.map((o) => ({ value: o.id, label: o.name })),
      },
      { name: 'areaSize', label: 'Area (Marla / Kanal)', required: true, defaultValue: '10 Marla', placeholder: 'e.g. 5 Marla, 10 Marla, 1 Kanal' },
      { name: 'monthlyRent', label: 'Monthly Rent (PKR)', type: 'number', required: true, defaultValue: '250000' },
      {
        name: 'status',
        label: 'Occupancy Status',
        type: 'select',
        defaultValue: 'Occupied',
        options: [
          { value: 'Occupied', label: 'Occupied' },
          { value: '1 Vacant', label: '1 Vacant' },
          { value: 'Vacant', label: 'Vacant' },
        ],
      },
    ]
    onSave = (vals, existing) =>
      existing ? updateProperty(existing.id, vals) : addProperty(vals)
    onDelete = (item) => deleteProperty(item.id)
    getDetails = (r) => [
      { label: 'Property ID', value: r.id },
      { label: 'Name', value: r.name },
      { label: 'Property Type', value: r.propertyType || 'Residential' },
      { label: 'Location', value: r.location },
      { label: 'Linked Owner', value: getOwnerName(r.ownerId) },
      { label: 'Area (Marla / Kanal)', value: r.areaSize },
      { label: 'Monthly Rent', value: formatPKR(r.monthlyRent) },
      { label: 'Status', value: <StatusBadge label={r.status} /> },
    ]
    columns = [
      { key: 'name', label: 'Property' },
      {
        key: 'propertyType',
        label: 'Property Type',
        render: (r) => <StatusBadge label={r.propertyType || 'Residential'} />,
      },
      { key: 'location', label: 'Location' },
      { key: 'areaSize', label: 'Area (Marla/Kanal)' },
      {
        key: 'ownerId',
        label: 'Linked Owner',
        render: (r) => (
          <span className="font-semibold text-[#7C5DFA] dark:text-[#A58EFF]">
            {getOwnerName(r.ownerId)}
          </span>
        ),
      },
      {
        key: 'status',
        label: 'Status',
        render: (r) => <StatusBadge label={r.status} />,
      },
      {
        key: 'monthlyRent',
        label: 'Monthly Rent',
        align: 'right',
        render: (r) => <span className="tabular-nums font-semibold">{formatPKR(r.monthlyRent)}</span>,
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        render: (r) => (
          <RowActions
            onView={() => setViewItem(r)}
            onEdit={() => setFormModal({ open: true, item: r })}
            onDelete={() => setDeleteTarget(r)}
          />
        ),
      },
    ]
  } else if (pathname.endsWith('/owners')) {
    addLabel = 'Add Owner'
    filters = [
      { label: 'All', value: 'all' },
      { label: 'Active', value: 'active' },
    ]
    rows = owners.filter(
      (o) =>
        (o.name.toLowerCase().includes(q) || o.email.toLowerCase().includes(q)) &&
        (statusFilter === 'all' || o.status.toLowerCase() === statusFilter)
    )
    const getOwnerProps = (ownerId) => properties.filter((p) => p.ownerId === ownerId)
    formFields = [
      { name: 'name', label: 'Full Name', required: true, placeholder: 'e.g. Tariq Mahmood' },
      { name: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'owner@domain.pk' },
      {
        name: 'password',
        label: 'Login Password',
        type: 'text',
        required: true,
        defaultValue: 'Password123!',
        placeholder: 'Password for owner login',
      },
      { name: 'phone', label: 'Phone Number', required: true, placeholder: '+92 300 0000000' },
      { name: 'organization', label: 'Holdings / Company Name', placeholder: 'e.g. Mahmood Holdings (optional)' },
      {
        name: 'assignedPropertyIds',
        label: 'Assigned Properties',
        type: 'multi-select',
        defaultValue: [],
        options: properties.map((p) => ({
          value: p.id,
          label: p.name,
          sublabel: p.location,
        })),
      },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        defaultValue: 'Active',
        options: [
          { value: 'Active', label: 'Active' },
          { value: 'Pending', label: 'Pending' },
          { value: 'Inactive', label: 'Inactive' },
        ],
      },
    ]
    onSave = (vals, existing) => {
      const emailLower = String(vals.email || '').trim().toLowerCase()
      const duplicate = owners.some(
        (o) => o.email?.toLowerCase() === emailLower && o.id !== existing?.id
      )
      if (duplicate) {
        showToast('An owner account with this email already exists.', 'error')
        return false
      }
      if (existing) {
        updateOwner(existing.id, vals)
      } else {
        addOwner(vals)
      }
      return true
    }
    onDelete = (item) => deleteOwner(item.id)
    getDetails = (r) => {
      const owned = getOwnerProps(r.id)
      return [
        { label: 'Owner ID', value: r.id },
        { label: 'Name', value: r.name },
        { label: 'Email', value: r.email },
        { label: 'Phone', value: r.phone },
        { label: 'Holdings', value: r.organization || '—' },
        {
          label: 'Assigned Properties',
          value: owned.length > 0 ? owned.map((p) => p.name).join(', ') : 'None assigned',
        },
        { label: 'Status', value: <StatusBadge label={r.status} /> },
      ]
    }
    columns = [
      { key: 'id', label: 'ID' },
      { key: 'name', label: 'Owner Name' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      {
        key: 'propertiesCount',
        label: 'Assigned Properties',
        render: (r) => {
          const count = getOwnerProps(r.id).length
          return (
            <span className="font-semibold text-[#7C5DFA] dark:text-[#A58EFF]">
              {count} {count === 1 ? 'Property' : 'Properties'}
            </span>
          )
        },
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
          <RowActions
            onView={() => setViewItem(r)}
            onEdit={() =>
              setFormModal({
                open: true,
                item: {
                  ...r,
                  password: r.password || 'Password123!',
                  assignedPropertyIds: getOwnerProps(r.id).map((p) => p.id),
                },
              })
            }
            onDelete={() => setDeleteTarget(r)}
          />
        ),
      },
    ]
  } else if (pathname.endsWith('/tenants') || pathname.endsWith('/rent')) {
    const isRentRoute = pathname.endsWith('/rent')
    const activeRentProperty = isRentRoute
      ? properties.find((p) => p.id === selectedRentPropertyId) || null
      : null
    const getUnitParts = (r) => {
      const linkedUnit = r.unitId ? units.find((u) => u.id === r.unitId) : null
      if (linkedUnit) {
        return {
          unitNumber: linkedUnit.unitNumber || linkedUnit.id,
          floorName: linkedUnit.floorName || '—',
        }
      }
      const raw = String(r.unit || '')
      const sep = raw.includes('–') ? '–' : raw.includes('·') ? '·' : null
      if (sep) {
        const [uNum, ...rest] = raw.split(sep)
        return {
          unitNumber: uNum.trim() || raw,
          floorName: rest.join(sep).trim() || '—',
        }
      }
      return { unitNumber: raw || '—', floorName: '—' }
    }

    addLabel = pathname.endsWith('/tenants') ? 'Add Tenant' : 'Record Rent'
    filters = [
      { label: 'All', value: 'all' },
      { label: 'Paid', value: 'paid' },
      { label: 'Pending', value: 'pending' },
      ...(isRentRoute ? [{ label: 'Overdue', value: 'overdue' }] : []),
    ]
    rows = tenants.filter(
      (t) =>
        (activeRentProperty
          ? t.propertyId === activeRentProperty.id
          : propertyFilter === 'all' || t.propertyId === propertyFilter) &&
        (t.name.toLowerCase().includes(q) ||
          String(t.unit || '').toLowerCase().includes(q)) &&
        (statusFilter === 'all' || t.rentStatus.toLowerCase() === statusFilter)
    )
    const isTenantRoute = pathname.endsWith('/tenants')
    const isUnitAlreadyLinkedToTenant = (u, excludeTenantId) =>
      tenants.some((t) => {
        if (t.id === excludeTenantId) return false
        return Boolean(t.unitId && t.unitId === u.id)
      })
    const isUnitAvailable = (u, excludeTenantId) => {
      if (excludeTenantId && u.id === formModal.item?.unitId) return true
      return !isUnitAlreadyLinkedToTenant(u, excludeTenantId)
    }
    const matchesSelectedProp = (u, propVal) =>
      !propVal ||
      propVal === 'all' ||
      u.propertyId === propVal ||
      u.propertyId === getPropName(propVal)
    const allAvailableTenantUnits = units.filter((u) =>
      isUnitAvailable(u, formModal.item?.id)
    )
    const filteredPropHasAvailable =
      propertyFilter !== 'all' &&
      allAvailableTenantUnits.some((u) => matchesSelectedProp(u, propertyFilter))
    const firstPropId = isTenantRoute
      ? filteredPropHasAvailable
        ? propertyFilter
        : 'all'
      : activeRentProperty?.id ||
        (propertyFilter !== 'all' ? propertyFilter : properties[0]?.id || '')
    const firstUnit = isTenantRoute
      ? allAvailableTenantUnits.find((u) => matchesSelectedProp(u, firstPropId)) || null
      : units.find((u) => u.propertyId === firstPropId)

    formFields = isTenantRoute
      ? [
          {
            name: 'propertyId',
            label: 'Property',
            type: 'select',
            defaultValue: firstPropId,
            options: [
              {
                value: 'all',
                label: 'All Properties',
              },
              ...properties.map((p) => ({
                value: p.id,
                label: p.name,
              })),
            ],
          },
          {
            name: 'unitId',
            label: 'Select Unit',
            type: 'select',
            required: true,
            defaultValue: formModal.item?.unitId || '',
            getOptions: (vals) => {
              const propertyUnitsList = units.filter(
                (u) =>
                  isUnitAvailable(u, formModal.item?.id) &&
                  matchesSelectedProp(u, vals.propertyId)
              )
              return [
                {
                  value: '',
                  label:
                    propertyUnitsList.length > 0
                      ? 'Select Unit'
                      : 'No units added for this property yet',
                },
                ...propertyUnitsList.map((u) => ({
                  value: u.id,
                  label: `${u.unitNumber || u.id} – ${getPropName(u.propertyId)} (${u.floorName}${u.unitType ? ` · ${u.unitType}` : ''})`,
                })),
              ]
            },
          },
          {
            name: 'floorAndPortion',
            label: 'Floor & Portion',
            readOnly: true,
            placeholder: 'Auto-filled from selected unit',
          },
          {
            name: 'name',
            label: 'Tenant / Resident Name',
            required: true,
            placeholder: 'Auto-filled from unit or enter tenant name',
          },
          {
            name: 'phone',
            label: 'Phone Number',
            required: true,
            placeholder: 'Auto-filled from unit or enter phone',
          },
          {
            name: 'monthlyRent',
            label: 'Monthly Rent (PKR)',
            type: 'number',
            required: true,
            defaultValue: String(firstUnit?.monthlyRent || 150000),
          },
          {
            name: 'leaseEnd',
            label: 'Lease End Date',
            required: true,
            defaultValue: 'Dec 31, 2027',
          },
          {
            name: 'rentStatus',
            label: 'Rent Status',
            type: 'select',
            defaultValue: 'Pending',
            options: [
              { value: 'Paid', label: 'Paid' },
              { value: 'Pending', label: 'Pending' },
              { value: 'Overdue', label: 'Overdue' },
            ],
          },
        ]
      : [
          {
            name: 'propertyId',
            label: 'Property',
            type: 'searchable-select',
            required: true,
            defaultValue: firstPropId,
            options: properties.map((p) => ({
              value: p.id,
              label: p.name,
              sublabel: p.location,
            })),
          },
          {
            name: 'unitId',
            label: 'Select Unit',
            type: 'searchable-select',
            required: true,
            defaultValue: firstUnit?.id || '',
            getOptions: (vals) =>
              units
                .filter((u) => u.propertyId === vals.propertyId)
                .map((u) => ({
                  value: u.id,
                  label: `${u.unitNumber || u.id} – ${u.floorName}`,
                  sublabel:
                    u.status === 'Vacant'
                      ? 'Vacant'
                      : `${u.occupantName} · ${formatPKR(u.monthlyRent)}`,
                })),
          },
          {
            name: 'name',
            label: 'Tenant / Occupant Name',
            required: true,
            defaultValue:
              firstUnit?.status === 'Vacant'
                ? 'Vacant Unit'
                : firstUnit?.occupantName || '',
            placeholder: 'Auto-filled from selected unit',
          },
          {
            name: 'phone',
            label: 'Phone Number',
            defaultValue: firstUnit?.contactPhone || '',
            placeholder: 'Auto-filled from selected unit',
          },
          {
            name: 'monthlyRent',
            label: 'Monthly Rent (PKR)',
            type: 'number',
            required: true,
            defaultValue: String(firstUnit?.monthlyRent || 150000),
          },
          { name: 'leaseEnd', label: 'Lease End Date', required: true, defaultValue: 'Dec 31, 2027' },
          {
            name: 'rentStatus',
            label: 'Rent Status',
            type: 'select',
            defaultValue: firstUnit?.status === 'Vacant' ? 'Pending' : 'Paid',
            options: [
              { value: 'Paid', label: 'Paid' },
              { value: 'Pending', label: 'Pending' },
              { value: 'Overdue', label: 'Overdue' },
            ],
          },
        ]
    onFormFieldChange = (fieldName, value, nextValues) => {
      if (isTenantRoute) {
        if (fieldName === 'propertyId') {
          const u = units.find(
            (item) =>
              isUnitAvailable(item, formModal.item?.id) &&
              matchesSelectedProp(item, value)
          )
          return {
            ...nextValues,
            unitId: '',
            floorAndPortion: '',
            monthlyRent: u ? String(u.monthlyRent) : nextValues.monthlyRent,
          }
        }
        if (fieldName === 'unitId') {
          const u = units.find((item) => item.id === value)
          if (!u) return nextValues
          const resident =
            u.occupantName && !/^vacant/i.test(String(u.occupantName).trim())
              ? u.occupantName
              : ''
          const contact =
            u.contactPhone && u.contactPhone !== '—' ? u.contactPhone : ''
          return {
            ...nextValues,
            propertyId: u.propertyId,
            floorAndPortion: `${u.floorName}${u.unitType ? ` · ${u.unitType}` : ''}`,
            name: resident || nextValues.name,
            phone: contact || nextValues.phone,
            monthlyRent: String(u.monthlyRent || nextValues.monthlyRent),
            rentStatus: u.status === 'Vacant' ? 'Pending' : 'Paid',
          }
        }
        return nextValues
      }

      if (fieldName === 'propertyId') {
        const u = units.find((item) => item.propertyId === value)
        return {
          ...nextValues,
          unitId: u?.id || '',
          name: u
            ? u.status === 'Vacant'
              ? 'Vacant Unit'
              : u.occupantName
            : '',
          phone: u?.contactPhone || '',
          monthlyRent: u ? String(u.monthlyRent) : nextValues.monthlyRent,
          rentStatus: u?.status === 'Vacant' ? 'Pending' : nextValues.rentStatus,
        }
      }
      if (fieldName === 'unitId') {
        const u = units.find((item) => item.id === value)
        if (!u) return nextValues
        return {
          ...nextValues,
          name: u.status === 'Vacant' ? 'Vacant Unit' : u.occupantName,
          phone: u.contactPhone || '',
          monthlyRent: String(u.monthlyRent),
          rentStatus: u.status === 'Vacant' ? 'Pending' : nextValues.rentStatus,
        }
      }
      return nextValues
    }
    onSave = (vals, existing) => {
      const selectedUnit = units.find((u) => u.id === vals.unitId)
      const resolvedPropId =
        selectedUnit?.propertyId ||
        (vals.propertyId && vals.propertyId !== 'all' ? vals.propertyId : existing?.propertyId || '')
      const payload = {
        ...vals,
        propertyId: resolvedPropId,
        unitId: selectedUnit?.id || vals.unitId || '',
        unit: selectedUnit
          ? `${selectedUnit.unitNumber || selectedUnit.id} – ${selectedUnit.floorName}`
          : existing?.unit || '',
      }
      if (existing) {
        if (
          isTenantRoute &&
          existing.unitId &&
          selectedUnit &&
          existing.unitId !== selectedUnit.id
        ) {
          updateUnit(existing.unitId, {
            status: 'Vacant',
            occupantName: 'Vacant Unit',
            contactPhone: '—',
          })
        }
        if (selectedUnit && isTenantRoute) {
          updateUnit(selectedUnit.id, {
            status: 'Occupied',
            occupantName: vals.name || selectedUnit.occupantName,
            contactPhone: vals.phone || selectedUnit.contactPhone || '',
          })
        }
        return updateTenant(existing.id, payload)
      }
      const created = addTenant(payload)
      if (selectedUnit && isTenantRoute) {
        updateUnit(selectedUnit.id, {
          status: 'Occupied',
          occupantName: vals.name || selectedUnit.occupantName,
          contactPhone: vals.phone || selectedUnit.contactPhone || '',
        })
      }
      return created
    }
    onDelete = (item) => {
      if (isTenantRoute && item?.unitId) {
        updateUnit(item.unitId, {
          status: 'Vacant',
          occupantName: 'Vacant Unit',
          contactPhone: '—',
        })
      }
      deleteTenant(item.id)
    }
    getDetails = (r) => [
      { label: 'Tenant ID', value: r.id },
      { label: 'Name', value: r.name },
      { label: 'Phone', value: r.phone || '—' },
      { label: 'Property', value: getPropName(r.propertyId) },
      { label: 'Unit', value: r.unit },
      { label: 'Monthly Rent', value: formatPKR(r.monthlyRent) },
      { label: 'Lease End', value: r.leaseEnd },
      { label: 'Rent Status', value: <StatusBadge label={r.rentStatus} /> },
    ]
    columns = pathname.endsWith('/rent')
      ? [
          {
            key: 'unit',
            label: 'Unit Number',
            render: (r) => (
              <span className="font-semibold">{getUnitParts(r).unitNumber}</span>
            ),
          },
          {
            key: 'floor',
            label: 'Floor',
            render: (r) => getUnitParts(r).floorName,
          },
          { key: 'name', label: 'Tenant Name' },
          {
            key: 'monthlyRent',
            label: 'Monthly Rent',
            align: 'right',
            render: (r) => (
              <span className="tabular-nums font-semibold">{formatPKR(r.monthlyRent)}</span>
            ),
          },
          { key: 'leaseEnd', label: 'Lease Dates' },
          {
            key: 'rentStatus',
            label: 'Rent Status',
            render: (r) => <StatusBadge label={r.rentStatus} />,
          },
          {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (r) => (
              <RowActions
                onView={() => setViewItem(r)}
                onEdit={() => setFormModal({ open: true, item: r })}
                onDelete={() => setDeleteTarget(r)}
              />
            ),
          },
        ]
      : [
          { key: 'name', label: 'Tenant' },
          {
            key: 'propertyId',
            label: 'Property & Unit',
            render: (r) => `${getPropName(r.propertyId)} · ${r.unit}`,
          },
          { key: 'leaseEnd', label: 'Lease End' },
          {
            key: 'rentStatus',
            label: 'Rent Status',
            render: (r) => <StatusBadge label={r.rentStatus} />,
          },
          {
            key: 'monthlyRent',
            label: 'Monthly Rent',
            align: 'right',
            render: (r) => (
              <span className="tabular-nums font-semibold">{formatPKR(r.monthlyRent)}</span>
            ),
          },
          {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (r) => (
              <RowActions
                onView={() => setViewItem(r)}
                onEdit={() => setFormModal({ open: true, item: r })}
                onDelete={() => setDeleteTarget(r)}
              />
            ),
          },
        ]
  } else if (pathname.endsWith('/bills')) {
    const getPropUnits = (propId) => units.filter((u) => u.propertyId === propId)
    const isHouseProp = (prop, propUnits) =>
      ['Villa', 'House', 'Single House', 'Residential'].includes(prop?.propertyType) ||
      propUnits.length <= 1
    const getFloorsForProp = (propId) => {
      const propUnits = getPropUnits(propId)
      const unique = []
      propUnits.forEach((u) => {
        if (u.floorName && !unique.includes(u.floorName)) unique.push(u.floorName)
      })
      return unique.length > 0 ? unique : ['Ground Floor']
    }
    const resolveBillParty = (propId, unitId, billedTo) => {
      const prop = properties.find((p) => p.id === propId)
      const propUnits = getPropUnits(propId)
      const owner = owners.find((o) => o.id === prop?.ownerId)
      const unit = unitId && unitId !== 'BUILDING' ? units.find((u) => u.id === unitId) : null
      const matchedTenant =
        tenants.find(
          (t) =>
            (unit && t.unitId === unit.id) ||
            (unit && t.propertyId === propId && t.unit === unit.unitNumber)
        ) ||
        (isHouseProp(prop, propUnits) ? tenants.find((t) => t.propertyId === propId) : null)
      const unitOccupant =
        unit?.occupantName && !/^vacant/i.test(String(unit.occupantName).trim())
          ? unit.occupantName
          : ''
      if (billedTo === 'Owner') {
        return {
          partyLabel: owner?.name ? `${owner.name} (Owner)` : 'Property Owner',
          ownerId: owner?.id || '',
          ownerName: owner?.name || 'Property Owner',
          tenantId: '',
          tenantName: '',
        }
      }
      const tenantName = matchedTenant?.name || unitOccupant
      return {
        partyLabel:
          tenantName ||
          (unit ? `${unit.unitNumber} (Vacant Unit)` : isHouseProp(prop, propUnits) ? 'House Occupant / Vacant' : 'Select a unit'),
        tenantId: matchedTenant?.id || '',
        tenantName,
        ownerId: owner?.id || '',
        ownerName: owner?.name || '',
      }
    }

    const defaultBillPropId = propertyFilter !== 'all' ? propertyFilter : properties[0]?.id || ''
    const defaultFloors = getFloorsForProp(defaultBillPropId)
    const defaultFloor = defaultFloors[0] || 'Ground Floor'
    const defaultUnit = getPropUnits(defaultBillPropId).find((u) => u.floorName === defaultFloor) || getPropUnits(defaultBillPropId)[0]
    const defaultParty = resolveBillParty(defaultBillPropId, defaultUnit?.id || '', 'Tenant')

    addLabel = 'Add Bill'
    filters = [
      { label: 'All', value: 'all' },
      { label: 'Pending', value: 'pending' },
      { label: 'Due Soon', value: 'due soon' },
      { label: 'Overdue', value: 'overdue' },
      { label: 'Paid', value: 'paid' },
    ]
    rows = bills.filter((b) => {
      const scope = b.billedTo || (b.unitId ? 'Tenant' : 'Owner')
      const matchesScope = billScopeFilter === 'all' || scope === billScopeFilter
      const matchesFloor =
        billFloorFilter === 'all' || (b.floorName || 'Building Wide') === billFloorFilter
      const matchesSearch =
        b.title.toLowerCase().includes(q) ||
        (b.floorName || '').toLowerCase().includes(q) ||
        (b.tenantName || '').toLowerCase().includes(q) ||
        (b.ownerName || '').toLowerCase().includes(q) ||
        (b.category || '').toLowerCase().includes(q)
      return (
        (propertyFilter === 'all' || b.propertyId === propertyFilter) &&
        matchesScope &&
        matchesFloor &&
        matchesSearch &&
        (statusFilter === 'all' || b.status.toLowerCase() === statusFilter)
      )
    })
    formFields = [
      {
        name: 'title',
        label: 'Bill Description',
        required: true,
        placeholder: 'e.g. Water Bill · 1st Floor / LESCO Electricity',
      },
      {
        name: 'billedTo',
        label: 'Bill Scope (Tenant / Owner)',
        type: 'select',
        defaultValue: 'Tenant',
        options: [
          { value: 'Tenant', label: 'Tenant Bill (Unit / Floor)' },
          { value: 'Owner', label: 'Owner Bill / Property Expense' },
        ],
      },
      {
        name: 'propertyId',
        label: 'Property',
        type: 'searchable-select',
        required: true,
        defaultValue: defaultBillPropId,
        options: properties.map((p) => ({
          value: p.id,
          label: p.name,
          sublabel: `${p.propertyType || 'Property'} · ${p.location}`,
        })),
      },
      {
        name: 'floorName',
        label: 'Floor / Level',
        type: 'select',
        defaultValue: defaultFloor,
        getOptions: (vals) => {
          const propFloors = getFloorsForProp(vals.propertyId)
          const opts = propFloors.map((fl) => ({ value: fl, label: fl }))
          opts.push({ value: 'Building Wide', label: 'Building Wide / All Floors' })
          return opts
        },
      },
      {
        name: 'unitId',
        label: 'Unit / House (Auto-linked)',
        type: 'searchable-select',
        defaultValue: defaultUnit?.id || 'BUILDING',
        getOptions: (vals) => {
          const prop = properties.find((p) => p.id === vals.propertyId)
          const propUnits = getPropUnits(vals.propertyId)
          const filtered =
            vals.floorName && vals.floorName !== 'Building Wide'
              ? propUnits.filter((u) => u.floorName === vals.floorName)
              : propUnits
          const list = (filtered.length > 0 ? filtered : propUnits).map((u) => ({
            value: u.id,
            label: `${u.unitNumber || u.id} · ${u.floorName}`,
            sublabel: u.status === 'Vacant' ? 'Vacant' : u.occupantName || 'Occupied',
          }))
          if (vals.billedTo === 'Owner' || vals.floorName === 'Building Wide' || list.length === 0) {
            list.unshift({
              value: 'BUILDING',
              label: isHouseProp(prop, propUnits) ? 'Entire House' : 'Building Wide / Shared',
              sublabel: prop?.name || 'Property Level',
            })
          }
          return list
        },
      },
      {
        name: 'linkedParty',
        label: 'Linked Tenant / Owner (Auto-filled)',
        readOnly: true,
        defaultValue: defaultParty.partyLabel,
      },
      {
        name: 'category',
        label: 'Bill Category',
        type: 'select',
        defaultValue: 'Electricity',
        options: [
          { value: 'Water', label: 'Water' },
          { value: 'Electricity', label: 'Electricity' },
          { value: 'Gas', label: 'Gas' },
          { value: 'Cleaning', label: 'Cleaning' },
          { value: 'Utility', label: 'Utility (General)' },
          { value: 'Maintenance', label: 'Maintenance' },
          { value: 'Compliance', label: 'Compliance' },
        ],
      },
      {
        name: 'recurrence',
        label: 'Recurrence',
        type: 'select',
        defaultValue: 'One-Time',
        options: [
          { value: 'One-Time', label: 'One-Time Bill' },
          { value: 'Monthly', label: 'Monthly Recurring' },
        ],
      },
      { name: 'dueDate', label: 'Due Date (Last Date to Pay)', required: true, defaultValue: getFourthOfMonthDueDate() },
      { name: 'amount', label: 'Amount (PKR)', type: 'number', required: true, defaultValue: '15000' },
      {
        name: 'status',
        label: 'Payment Status',
        type: 'select',
        defaultValue: 'Pending',
        options: [
          { value: 'Pending', label: 'Pending' },
          { value: 'Due Soon', label: 'Due Soon' },
          { value: 'Paid', label: 'Paid' },
          { value: 'Overdue', label: 'Overdue' },
        ],
      },
    ]
    onFormFieldChange = (fieldName, value, nextValues) => {
      if (fieldName === 'propertyId') {
        const floors = getFloorsForProp(value)
        const nextFloor = nextValues.billedTo === 'Owner' ? 'Building Wide' : floors[0] || 'Ground Floor'
        const propUnits = getPropUnits(value)
        const nextUnit =
          nextFloor === 'Building Wide'
            ? null
            : propUnits.find((u) => u.floorName === nextFloor) || propUnits[0]
        const nextUnitId = nextUnit?.id || 'BUILDING'
        const party = resolveBillParty(value, nextUnitId, nextValues.billedTo || 'Tenant')
        return {
          ...nextValues,
          floorName: nextFloor,
          unitId: nextUnitId,
          linkedParty: party.partyLabel,
        }
      }
      if (fieldName === 'floorName') {
        const propUnits = getPropUnits(nextValues.propertyId)
        const nextUnit =
          value === 'Building Wide'
            ? null
            : propUnits.find((u) => u.floorName === value)
        const nextUnitId = nextUnit?.id || 'BUILDING'
        const party = resolveBillParty(
          nextValues.propertyId,
          nextUnitId,
          nextValues.billedTo || 'Tenant'
        )
        return {
          ...nextValues,
          unitId: nextUnitId,
          linkedParty: party.partyLabel,
        }
      }
      if (fieldName === 'unitId') {
        const unit = units.find((u) => u.id === value)
        const nextFloor = unit?.floorName || nextValues.floorName || 'Building Wide'
        const party = resolveBillParty(
          nextValues.propertyId,
          value,
          nextValues.billedTo || 'Tenant'
        )
        return {
          ...nextValues,
          floorName: nextFloor,
          linkedParty: party.partyLabel,
        }
      }
      if (fieldName === 'category' && FOURTH_DUE_CATEGORIES.includes(value) && !formModal.item) {
        return {
          ...nextValues,
          dueDate: getFourthOfMonthDueDate(),
        }
      }
      if (fieldName === 'billedTo') {
        const nextUnitId = value === 'Owner' ? 'BUILDING' : nextValues.unitId
        const nextFloor = value === 'Owner' ? 'Building Wide' : nextValues.floorName
        const party = resolveBillParty(nextValues.propertyId, nextUnitId, value)
        return {
          ...nextValues,
          floorName: nextFloor,
          unitId: nextUnitId,
          linkedParty: party.partyLabel,
        }
      }
      return nextValues
    }
    onSave = (vals, existing) => {
      const cleanUnitId = vals.unitId && vals.unitId !== 'BUILDING' ? vals.unitId : ''
      const unit = cleanUnitId ? units.find((u) => u.id === cleanUnitId) : null
      const party = resolveBillParty(vals.propertyId, cleanUnitId, vals.billedTo || 'Tenant')
      const payload = {
        ...vals,
        unitId: cleanUnitId,
        unitNumber: unit?.unitNumber || '',
        floorName: unit?.floorName || vals.floorName || 'Building Wide',
        billedTo: vals.billedTo || (cleanUnitId ? 'Tenant' : 'Owner'),
        tenantId: party.tenantId,
        tenantName: party.tenantName,
        ownerId: party.ownerId,
        ownerName: party.ownerName,
        recurrence: vals.recurrence || 'One-Time',
      }
      delete payload.linkedParty
      return existing ? updateBill(existing.id, payload) : addBill(payload)
    }
    onDelete = (item) => deleteBill(item.id)
    getDetails = (r) => {
      const unit = r.unitId ? units.find((u) => u.id === r.unitId) : null
      const scope = r.billedTo || (r.unitId ? 'Tenant' : 'Owner')
      return [
        { label: 'Bill ID', value: r.id },
        { label: 'Description', value: r.title },
        { label: 'Property', value: getPropName(r.propertyId) },
        { label: 'Floor / Unit', value: `${r.floorName || 'Building Wide'}${unit ? ` · ${unit.unitNumber}` : ''}` },
        { label: 'Billed To', value: `${scope}${scope === 'Tenant' && r.tenantName ? ` (${r.tenantName})` : r.ownerName ? ` (${r.ownerName})` : ''}` },
        { label: 'Category', value: <StatusBadge label={r.category} /> },
        { label: 'Recurrence', value: r.recurrence || 'One-Time' },
        { label: 'Due Date', value: r.dueDate },
        { label: 'Amount', value: formatPKR(r.amount) },
        { label: 'Status', value: <StatusBadge label={r.status} /> },
      ]
    }
    columns = [
      {
        key: 'title',
        label: 'Bill Description',
        render: (r) => (
          <div>
            <p className="font-semibold text-[#172033] dark:text-[#F1F0F9]">{r.title}</p>
            {r.recurrence === 'Monthly' && (
              <span className="mt-0.5 inline-block rounded bg-[#7C5DFA]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#7C5DFA] dark:bg-[#7C5DFA]/20 dark:text-[#A58EFF]">
                Monthly Recurring
              </span>
            )}
          </div>
        ),
      },
      {
        key: 'propertyId',
        label: 'Property & Floor / Unit',
        render: (r) => {
          const unit = r.unitId ? units.find((u) => u.id === r.unitId) : null
          return (
            <div>
              <p className="font-medium text-[#172033] dark:text-[#F1F0F9]">{getPropName(r.propertyId)}</p>
              <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
                {r.floorName || 'Building Wide'}
                {unit ? ` · ${unit.unitNumber}` : r.unitNumber ? ` · ${r.unitNumber}` : ''}
              </p>
            </div>
          )
        },
      },
      {
        key: 'billedTo',
        label: 'Billed To',
        render: (r) => {
          const scope = r.billedTo || (r.unitId ? 'Tenant' : 'Owner')
          const party = scope === 'Tenant' ? r.tenantName : r.ownerName
          return (
            <div>
              <StatusBadge label={scope} />
              {party && <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#9A96B8]">{party}</p>}
            </div>
          )
        },
      },
      { key: 'category', label: 'Category', render: (r) => <StatusBadge label={r.category} /> },
      { key: 'dueDate', label: 'Due Date' },
      { key: 'status', label: 'Status', render: (r) => <StatusBadge label={r.status} /> },
      {
        key: 'amount',
        label: 'Amount',
        align: 'right',
        render: (r) => <span className="tabular-nums font-semibold">{formatPKR(r.amount)}</span>,
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        render: (r) => (
          <RowActions
            onView={() => setViewItem(r)}
            onEdit={() => setFormModal({ open: true, item: r })}
            onDelete={() => setDeleteTarget(r)}
          />
        ),
      },
    ]
  } else if (pathname.endsWith('/maintenance')) {
    addLabel = 'Create Request'
    filters = [
      { label: 'All', value: 'all' },
      { label: 'Pending', value: 'pending' },
      { label: 'In Progress', value: 'in progress' },
      { label: 'Completed', value: 'completed' },
    ]
    rows = maintenanceRequests.filter(
      (m) =>
        (propertyFilter === 'all' || m.propertyId === propertyFilter) &&
        m.title.toLowerCase().includes(q) &&
        (statusFilter === 'all' || m.status.toLowerCase() === statusFilter)
    )
    const firstMaintPropId =
      propertyFilter !== 'all' ? propertyFilter : properties[0]?.id || ''
    const firstMaintUnit = units.find((u) => u.propertyId === firstMaintPropId)
    const getMaintUnitDisplay = (r) => {
      const linked = r.unitId ? units.find((u) => u.id === r.unitId) : null
      if (linked) {
        const occ = linked.status === 'Vacant' ? 'Vacant' : linked.occupantName
        return `${linked.unitNumber || linked.id} – ${linked.floorName} (${occ})`
      }
      return r.unitLabel || 'General / Building Wide'
    }
    formFields = [
      { name: 'title', label: 'Issue Title', required: true, placeholder: 'e.g. Chiller Compressor Check' },
      {
        name: 'propertyId',
        label: 'Property',
        type: 'searchable-select',
        required: true,
        defaultValue: firstMaintPropId,
        options: properties.map((p) => ({ value: p.id, label: p.name, sublabel: p.location })),
      },
      {
        name: 'unitId',
        label: 'Select Unit',
        type: 'searchable-select',
        defaultValue: firstMaintUnit?.id || '',
        getOptions: (vals) =>
          units
            .filter((u) => u.propertyId === vals.propertyId)
            .map((u) => ({
              value: u.id,
              label: `${u.unitNumber || u.id} – ${u.floorName}`,
              sublabel: u.status === 'Vacant' ? 'Vacant' : u.occupantName,
            })),
      },
      {
        name: 'tenantName',
        label: 'Tenant / Occupant Name',
        readOnly: true,
        defaultValue: firstMaintUnit
          ? firstMaintUnit.status === 'Vacant'
            ? 'Vacant Unit'
            : firstMaintUnit.occupantName
          : '',
        placeholder: 'Auto-filled from selected unit',
      },
      {
        name: 'priority',
        label: 'Priority',
        type: 'select',
        defaultValue: 'High',
        options: [
          { value: 'Urgent', label: 'Urgent' },
          { value: 'High', label: 'High' },
          { value: 'Normal', label: 'Normal' },
          { value: 'Low', label: 'Low' },
        ],
      },
      {
        name: 'assignedCompanyId',
        label: 'Assign Maintenance Company',
        type: 'select',
        defaultValue: '',
        options: [
          { value: '', label: 'Unassigned' },
          ...maintenanceCompanies.map((c) => ({ value: c.id, label: c.name })),
        ],
      },
      { name: 'estimatedCost', label: 'Est. Cost (PKR)', type: 'number', required: true, defaultValue: '40000' },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        defaultValue: 'Pending',
        options: [
          { value: 'Pending', label: 'Pending' },
          { value: 'Scheduled', label: 'Scheduled' },
          { value: 'In Progress', label: 'In Progress' },
          { value: 'Completed', label: 'Completed' },
        ],
      },
    ]
    onFormFieldChange = (fieldName, value, nextValues) => {
      if (fieldName === 'propertyId') {
        const u = units.find((item) => item.propertyId === value)
        return {
          ...nextValues,
          unitId: u?.id || '',
          tenantName: u
            ? u.status === 'Vacant'
              ? 'Vacant Unit'
              : u.occupantName
            : '',
        }
      }
      if (fieldName === 'unitId') {
        const u = units.find((item) => item.id === value)
        if (!u) return nextValues
        return {
          ...nextValues,
          tenantName: u.status === 'Vacant' ? 'Vacant Unit' : u.occupantName,
        }
      }
      return nextValues
    }
    onSave = (vals, existing) => {
      const selectedUnit = units.find((u) => u.id === vals.unitId)
      const payload = {
        ...vals,
        propertyId: vals.propertyId || selectedUnit?.propertyId || '',
        unitId: vals.unitId || '',
        unitLabel: selectedUnit
          ? `${selectedUnit.unitNumber || selectedUnit.id} – ${selectedUnit.floorName}`
          : existing?.unitLabel || '',
      }
      return existing
        ? updateMaintenanceRequest(existing.id, payload)
        : createMaintenanceRequest(payload)
    }
    onDelete = (item) => deleteMaintenanceRequest(item.id)
    getDetails = (r) => [
      { label: 'Ticket ID', value: r.id },
      { label: 'Issue', value: r.title },
      { label: 'Property', value: getPropName(r.propertyId) },
      { label: 'Unit', value: getMaintUnitDisplay(r) },
      { label: 'Assigned Company', value: getMcName(r.assignedCompanyId) },
      { label: 'Priority', value: <StatusBadge label={r.priority} /> },
      { label: 'Status', value: <StatusBadge label={r.status} /> },
      { label: 'Est. Cost', value: formatPKR(r.estimatedCost) },
      { label: 'Report Approved', value: r.reportApproved ? 'Yes' : 'Pending Review' },
    ]
    columns = [
      { key: 'id', label: 'Ticket' },
      { key: 'title', label: 'Issue' },
      {
        key: 'propertyId',
        label: 'Property & Unit',
        render: (r) => (
          <div>
            <p className="font-semibold text-[#172033] dark:text-[#F1F0F9]">
              {getPropName(r.propertyId)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
              {getMaintUnitDisplay(r)}
            </p>
          </div>
        ),
      },
      { key: 'assignedCompanyId', label: 'Assigned Company', render: (r) => getMcName(r.assignedCompanyId) },
      { key: 'status', label: 'Status', render: (r) => <StatusBadge label={r.status} /> },
      {
        key: 'dispatch',
        label: 'Workflow',
        render: (r) =>
          r.status === 'Completed' && !r.reportApproved ? (
            <Button size="sm" onClick={() => approveMaintenanceReport(r.id)}>
              Approve
            </Button>
          ) : !r.assignedCompanyId ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setAssignTarget(r)
                setAssignCompanyId(maintenanceCompanies[0]?.id || '')
              }}
            >
              Assign
            </Button>
          ) : (
            <span className="text-[11px] font-semibold text-[#20E370]">
              {r.reportApproved ? 'Approved' : 'Assigned'}
            </span>
          ),
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        render: (r) => (
          <RowActions
            onView={() => setViewItem(r)}
            onEdit={() => setFormModal({ open: true, item: r })}
            onDelete={() => setDeleteTarget(r)}
          />
        ),
      },
    ]
  } else if (pathname.endsWith('/maintenance-companies')) {
    if (mcTab === 'technicians') {
      addLabel = 'Add Technician'
      rows = technicians.filter((t) => {
        const compName = getMcName(t.companyId).toLowerCase()
        return (
          t.name.toLowerCase().includes(q) ||
          (t.phone || '').toLowerCase().includes(q) ||
          (t.workType || '').toLowerCase().includes(q) ||
          compName.includes(q)
        )
      })
      formFields = [
        { name: 'name', label: 'Worker Name', required: true, placeholder: 'e.g. Usman Akram' },
        { name: 'phone', label: 'Phone Number', required: true, placeholder: '+92 300 4411220' },
        {
          name: 'workType',
          label: 'Work Type',
          type: 'select',
          required: true,
          defaultValue: 'Electrician',
          options: [
            { value: 'Electrician', label: 'Electrician' },
            { value: 'Plumber', label: 'Plumber' },
            { value: 'HVAC Technician', label: 'HVAC Technician' },
            { value: 'Carpenter', label: 'Carpenter' },
            { value: 'Painter', label: 'Painter' },
            { value: 'Lift / Generator Technician', label: 'Lift / Generator Technician' },
            { value: 'General Maintenance', label: 'General Maintenance' },
          ],
        },
        {
          name: 'companyId',
          label: 'Assigned Maintenance Company',
          type: 'searchable-select',
          required: true,
          defaultValue: maintenanceCompanies[0]?.id || '',
          options: maintenanceCompanies.map((mc) => ({
            value: mc.id,
            label: mc.name,
            sublabel: mc.city,
          })),
        },
      ]
      onSave = (vals, existing) =>
        existing ? updateTechnician(existing.id, vals) : addTechnician(vals)
      onDelete = (item) => deleteTechnician(item.id)
      getDetails = (r) => [
        { label: 'Worker ID', value: r.id },
        { label: 'Worker Name', value: r.name },
        { label: 'Phone Number', value: r.phone },
        { label: 'Work Type', value: <StatusBadge label={r.workType} /> },
        { label: 'Maintenance Company', value: getMcName(r.companyId) },
      ]
      columns = [
        { key: 'name', label: 'Worker Name' },
        { key: 'phone', label: 'Phone Number' },
        { key: 'workType', label: 'Work Type', render: (r) => <StatusBadge label={r.workType} /> },
        {
          key: 'companyId',
          label: 'Maintenance Company',
          render: (r) => getMcName(r.companyId),
        },
        {
          key: 'actions',
          label: 'Actions',
          align: 'right',
          render: (r) => (
            <RowActions
              onView={() => setViewItem(r)}
              onEdit={() => setFormModal({ open: true, item: r })}
              onDelete={() => setDeleteTarget(r)}
            />
          ),
        },
      ]
    } else {
      addLabel = 'Add Company'
      filters = [
        { label: 'All', value: 'all' },
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
      ]
      rows = maintenanceCompanies.filter(
        (mc) =>
          (mc.name.toLowerCase().includes(q) ||
            (mc.contactPerson || '').toLowerCase().includes(q) ||
            (mc.phone || '').toLowerCase().includes(q) ||
            (mc.specialty || '').toLowerCase().includes(q) ||
            (mc.city || '').toLowerCase().includes(q)) &&
          (statusFilter === 'all' || (mc.status || '').toLowerCase() === statusFilter)
      )
      formFields = [
        { name: 'name', label: 'Company Name', required: true, placeholder: 'e.g. Prime MEP Services' },
        { name: 'contactPerson', label: 'Contact Person', placeholder: 'e.g. Bilal Ahmed (optional)' },
        { name: 'phone', label: 'Phone Number', required: true, placeholder: '+92 300 1234567' },
        { name: 'specialty', label: 'Specialty', required: true, placeholder: 'HVAC, Plumbing & Electrical' },
        { name: 'city', label: 'Coverage City', required: true, placeholder: 'Lahore' },
        { name: 'address', label: 'Address', placeholder: 'Office / Workshop address (optional)' },
        {
          name: 'assignedPropertyIds',
          label: 'Assigned Properties',
          type: 'multi-select',
          defaultValue: [],
          options: properties.map((p) => ({
            value: p.id,
            label: p.name,
            sublabel: p.location,
          })),
        },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          defaultValue: 'Active',
          options: [
            { value: 'Active', label: 'Active' },
            { value: 'Inactive', label: 'Inactive' },
          ],
        },
      ]
      onSave = (vals, existing) =>
        existing
          ? updateMaintenanceCompany(existing.id, vals)
          : addMaintenanceCompany(vals)
      onDelete = (item) => deleteMaintenanceCompany(item.id)
      const formatAssignedProps = (ids) =>
        Array.isArray(ids) && ids.length > 0
          ? ids.map((pid) => getPropName(pid)).join(', ')
          : 'All / Unassigned'
      getDetails = (r) => [
        { label: 'Company ID', value: r.id },
        { label: 'Company Name', value: r.name },
        { label: 'Contact Person', value: r.contactPerson || '—' },
        { label: 'Phone Number', value: r.phone || '—' },
        { label: 'Specialty', value: r.specialty },
        { label: 'Coverage City', value: r.city },
        { label: 'Address', value: r.address || '—' },
        { label: 'Assigned Properties', value: formatAssignedProps(r.assignedPropertyIds) },
        { label: 'SLA Rating', value: r.slaRating || '95.0%' },
        { label: 'Status', value: <StatusBadge label={r.status} /> },
      ]
      columns = [
        { key: 'name', label: 'Company Name' },
        {
          key: 'phone',
          label: 'Phone & Contact',
          render: (r) => (
            <div>
              <p className="font-semibold text-[#172033] dark:text-[#F1F0F9]">
                {r.phone || '—'}
              </p>
              {r.contactPerson && (
                <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
                  {r.contactPerson}
                </p>
              )}
            </div>
          ),
        },
        { key: 'specialty', label: 'Specialty' },
        { key: 'city', label: 'Coverage City' },
        {
          key: 'assignedPropertyIds',
          label: 'Assigned Properties',
          render: (r) => (
            <span className="text-xs text-slate-600 dark:text-[#9A96B8]">
              {Array.isArray(r.assignedPropertyIds) && r.assignedPropertyIds.length > 0
                ? `${r.assignedPropertyIds.length} ${r.assignedPropertyIds.length === 1 ? 'Property' : 'Properties'}`
                : 'Unassigned'}
            </span>
          ),
        },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge label={r.status} /> },
        {
          key: 'actions',
          label: 'Actions',
          align: 'right',
          render: (r) => (
            <RowActions
              onView={() => setViewItem(r)}
              onEdit={() => setFormModal({ open: true, item: r })}
              onDelete={() => setDeleteTarget(r)}
            />
          ),
        },
      ]
    }
  } else {
    rows = notifications.filter((n) => n.title.toLowerCase().includes(q))
    columns = [
      { key: 'title', label: 'Alert' },
      { key: 'detail', label: 'Details' },
      { key: 'time', label: 'Time', align: 'right' },
    ]
  }

  const isBills = pathname.endsWith('/bills')
  const isRentOrTenants = pathname.endsWith('/rent') || pathname.endsWith('/tenants')
  const isMaintenance = pathname.endsWith('/maintenance')
  const isProperties = pathname.endsWith('/properties')
  const isMaintenanceCompanies = pathname.endsWith('/maintenance-companies')

  return (
    <div className="space-y-4">
      {(isBills || isRentOrTenants || isMaintenance || isProperties || isMaintenanceCompanies) && (
        <div className="inline-flex flex-wrap gap-1 rounded-xl border border-[#E5EAF2] bg-white p-1 dark:border-[#353254] dark:bg-[#24223B]">
          {isBills && (
            <>
              {[
                ['unit-expenses', 'Unit-Wise Expenses'],
                ['meters', 'Meter Readings'],
                ['recurring', 'Recurring Automation'],
                ['property-bills', 'Property Bills'],
                ['taxes', 'Taxes'],
                ['payments', 'Payments & Receipts'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBillsTab(key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    billsTab === key
                      ? 'bg-[#7C5DFA] text-white'
                      : 'text-slate-600 dark:text-[#9A96B8]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </>
          )}

          {isRentOrTenants && (
            <>
              {[
                ['unit-expenses', pathname.endsWith('/rent') ? 'Rent Records' : 'Tenants'],
                ['leases', 'Lease Agreements'],
                ['payments', 'Payments & Receipts'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBillsTab(key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    billsTab === key
                      ? 'bg-[#7C5DFA] text-white'
                      : 'text-slate-600 dark:text-[#9A96B8]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </>
          )}

          {isMaintenance && (
            <>
              {[
                ['unit-expenses', 'Maintenance Requests'],
                ['inspections', 'Property Inspections'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBillsTab(key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    billsTab === key
                      ? 'bg-[#7C5DFA] text-white'
                      : 'text-slate-600 dark:text-[#9A96B8]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </>
          )}

          {isProperties && (
            <>
              {[
                ['unit-expenses', 'Properties'],
                ['qr-codes', 'QR Codes'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBillsTab(key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    billsTab === key
                      ? 'bg-[#7C5DFA] text-white'
                      : 'text-slate-600 dark:text-[#9A96B8]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </>
          )}

          {isMaintenanceCompanies && (
            <>
              {[
                ['companies', 'Maintenance Companies'],
                ['technicians', 'Technicians / Workers'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setMcTab(key)
                    setSearch('')
                    setStatusFilter('all')
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    mcTab === key
                      ? 'bg-[#7C5DFA] text-white'
                      : 'text-slate-600 dark:text-[#9A96B8]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </>
          )}
        </div>
      )}

      {isBills && billsTab === 'meters' ? (
        <MeterReadingManager />
      ) : isBills && billsTab === 'recurring' ? (
        <RecurringExpenseManager />
      ) : (isBills || isRentOrTenants) && billsTab === 'payments' ? (
        <PaymentHistoryManager />
      ) : isBills && billsTab === 'taxes' ? (
        <TaxManager />
      ) : isRentOrTenants && billsTab === 'leases' ? (
        <LeaseManager />
      ) : isMaintenance && billsTab === 'inspections' ? (
        <InspectionManager />
      ) : isProperties && billsTab === 'qr-codes' ? (
        <QrCodeManager />
      ) : isBills && billsTab === 'unit-expenses' ? (
        <UnitExpenseManager />
      ) : pathname.endsWith('/rent') &&
        !properties.find((p) => p.id === selectedRentPropertyId) ? (
        <div className="space-y-4">
          <div className="dz-card rounded-2xl p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C5DFA] dark:text-[#20E370]">
                  Property Selection
                </span>
                <h2 className="mt-0.5 font-display text-base font-bold text-[#172033] sm:text-lg dark:text-[#F1F0F9]">
                  {title}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9A96B8]">
                  Select a property to view and manage its rent records separately.
                </p>
              </div>
              {addLabel && (
                <Button size="sm" onClick={() => setFormModal({ open: true, item: null })}>
                  <Plus className="h-3.5 w-3.5" />
                  {addLabel}
                </Button>
              )}
            </div>
          </div>

          <RentPropertyCards
            properties={properties}
            units={units}
            records={tenants}
            getRecordPropertyId={(r) => r.propertyId}
            isRecordPaid={(r) => r.rentStatus === 'Paid'}
            onSelectProperty={(propId) => {
              setSelectedRentPropertyId(propId)
              setSearch('')
              setStatusFilter('all')
            }}
          />
        </div>
      ) : (
        <div className="dz-card rounded-2xl p-4 sm:p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {pathname.endsWith('/rent') && selectedRentPropertyId && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRentPropertyId(null)
                    setSearch('')
                    setStatusFilter('all')
                  }}
                  className="mb-2 inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF2] bg-[#F7F9FC] px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:border-[#7C5DFA]/50 hover:text-[#7C5DFA] dark:border-[#353254] dark:bg-[#19182B] dark:text-[#9A96B8] dark:hover:text-[#A794FF]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Properties
                </button>
              )}
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#7C5DFA] dark:text-[#20E370]">
                {pathname.endsWith('/rent') && selectedRentPropertyId
                  ? 'Property Rent Records'
                  : 'Main Company'}
              </span>
              <h2 className="mt-0.5 font-display text-base font-bold text-[#172033] sm:text-lg dark:text-[#F1F0F9]">
                {pathname.endsWith('/rent') && selectedRentPropertyId
                  ? properties.find((p) => p.id === selectedRentPropertyId)?.name || title
                  : title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9A96B8]">
                {pathname.endsWith('/rent') && selectedRentPropertyId
                  ? properties.find((p) => p.id === selectedRentPropertyId)?.location || description
                  : description}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {pathname.endsWith('/notifications') && (
                <Button size="sm" variant="secondary" onClick={markAllNotificationsRead}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark all read
                </Button>
              )}
              {pathname.endsWith('/bills') && (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      printTableReport({
                        title: 'Property Bills',
                        subtitle: 'Floor, Unit, Utility & Cleaning Bills',
                        meta: [
                          {
                            label: 'Property',
                            value:
                              propertyFilter === 'all'
                                ? 'All Properties'
                                : getPropName(propertyFilter),
                          },
                          {
                            label: 'Floor',
                            value: billFloorFilter === 'all' ? 'All Floors' : billFloorFilter,
                          },
                          {
                            label: 'Scope',
                            value: billScopeFilter === 'all' ? 'All' : `${billScopeFilter} Bills`,
                          },
                        ],
                        columns: [
                          { label: 'Bill Description', key: 'title' },
                          { label: 'Property', getValue: (r) => getPropName(r.propertyId) },
                          {
                            label: 'Floor / Unit',
                            getValue: (r) => {
                              const unit = r.unitId ? units.find((u) => u.id === r.unitId) : null
                              return `${r.floorName || 'Building Wide'}${unit ? ` · ${unit.unitNumber}` : r.unitNumber ? ` · ${r.unitNumber}` : ''}`
                            },
                          },
                          {
                            label: 'Billed To',
                            getValue: (r) => {
                              const scope = r.billedTo || (r.unitId ? 'Tenant' : 'Owner')
                              const party = scope === 'Tenant' ? r.tenantName : r.ownerName
                              return party ? `${scope} (${party})` : scope
                            },
                          },
                          { label: 'Category', key: 'category' },
                          { label: 'Due Date', key: 'dueDate' },
                          { label: 'Status', key: 'status' },
                          { label: 'Amount', align: 'right', getValue: (r) => formatPKR(r.amount) },
                        ],
                        rows,
                      })
                    }
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print
                  </Button>
                  <input
                    type="month"
                    value={billTargetMonth}
                    onChange={(e) => setBillTargetMonth(e.target.value)}
                    aria-label="Target month for recurring bills"
                    className="rounded-xl border border-[#E5EAF2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#172033] focus:border-[#7C5DFA] focus:outline-none dark:border-[#353254] dark:bg-[#1A182B] dark:text-[#F1F0F9]"
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      const res = generateRecurringBillsForMonth(billTargetMonth)
                      showToast(
                        res.createdCount > 0
                          ? `Generated ${res.createdCount} monthly bill${res.createdCount > 1 ? 's' : ''} for ${res.month}`
                          : `No new monthly bills due to generate for ${res.month}`,
                        res.createdCount > 0 ? 'success' : 'info'
                      )
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Generate Monthly
                  </Button>
                </div>
              )}
              {addLabel && (
                <Button size="sm" onClick={() => setFormModal({ open: true, item: null })}>
                  <Plus className="h-3.5 w-3.5" />
                  {addLabel}
                </Button>
              )}
            </div>
          </div>

          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <SearchFilterBar
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder={`Search ${title.toLowerCase()}...`}
                filters={filters}
                activeFilter={statusFilter}
                onFilterChange={setStatusFilter}
              />
            </div>
            {(pathname.endsWith('/tenants') ||
              pathname.endsWith('/bills') ||
              pathname.endsWith('/maintenance')) && (
              <select
                value={propertyFilter}
                onChange={(e) => {
                  setPropertyFilter(e.target.value)
                  setBillFloorFilter('all')
                }}
                aria-label="Filter records by property"
                className="rounded-xl border border-[#E5EAF2] bg-white px-3 py-2 text-xs font-medium text-[#172033] focus:border-[#7C5DFA] focus:outline-none dark:border-[#353254] dark:bg-[#1A182B] dark:text-[#F1F0F9]"
              >
                <option value="all">All Properties</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}
            {pathname.endsWith('/bills') && (
              <>
                <select
                  value={billFloorFilter}
                  onChange={(e) => setBillFloorFilter(e.target.value)}
                  aria-label="Filter bills by floor"
                  className="rounded-xl border border-[#E5EAF2] bg-white px-3 py-2 text-xs font-medium text-[#172033] focus:border-[#7C5DFA] focus:outline-none dark:border-[#353254] dark:bg-[#1A182B] dark:text-[#F1F0F9]"
                >
                  <option value="all">All Floors</option>
                  {Array.from(
                    new Set([
                      ...units
                        .filter((u) => propertyFilter === 'all' || u.propertyId === propertyFilter)
                        .map((u) => u.floorName)
                        .filter(Boolean),
                      'Building Wide',
                    ])
                  ).map((fl) => (
                    <option key={fl} value={fl}>
                      {fl}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1 rounded-xl border border-[#E5EAF2] bg-[#F7F9FC] p-1 dark:border-[#353254] dark:bg-[#19182B]">
                  {[
                    ['all', 'All'],
                    ['Tenant', 'Tenant Bills'],
                    ['Owner', 'Owner Bills'],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setBillScopeFilter(key)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        billScopeFilter === key
                          ? 'bg-[#7C5DFA] text-white'
                          : 'text-slate-600 hover:text-[#172033] dark:text-[#9A96B8] dark:hover:text-[#F1F0F9]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </>
            )}
            {pathname.endsWith('/properties') && (
              <select
                value={propertyTypeFilter}
                onChange={(e) => setPropertyTypeFilter(e.target.value)}
                aria-label="Filter properties by type"
                className="rounded-xl border border-[#E5EAF2] bg-white px-3 py-2 text-xs font-medium text-[#172033] focus:border-[#7C5DFA] focus:outline-none dark:border-[#353254] dark:bg-[#1A182B] dark:text-[#F1F0F9]"
              >
                <option value="all">All Property Types</option>
                {PROPERTY_TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            )}
          </div>

          <DataTable
            columns={columns}
            data={rows}
            onRowClick={isProperties ? (r) => setViewItem(r) : undefined}
          />
        </div>
      )}

      <CrudFormModal
        open={formModal.open}
        onClose={() => setFormModal({ open: false, item: null })}
        title={formModal.item ? `Edit ${title}` : addLabel}
        subtitle="Fill in the details below to save your changes"
        fields={formFields}
        initialValues={
          formModal.item && pathname.endsWith('/bills')
            ? {
                ...formModal.item,
                billedTo: formModal.item.billedTo || (formModal.item.unitId ? 'Tenant' : 'Owner'),
                floorName: formModal.item.floorName || 'Building Wide',
                unitId: formModal.item.unitId || 'BUILDING',
                recurrence: formModal.item.recurrence || 'One-Time',
                linkedParty:
                  (formModal.item.billedTo || (formModal.item.unitId ? 'Tenant' : 'Owner')) ===
                  'Owner'
                    ? formModal.item.ownerName
                      ? `${formModal.item.ownerName} (Owner)`
                      : 'Property Owner'
                    : formModal.item.tenantName || 'Vacant / Building Wide',
              }
            : formModal.item
        }
        submitLabel={formModal.item ? 'Update' : 'Create'}
        onFieldChange={onFormFieldChange}
        onSubmit={(vals) => {
          const saved = onSave(vals, formModal.item)
          if (saved === false) return
          showToast(
            formModal.item ? `${title} record updated` : `${title} record created`,
            'success'
          )
          setFormModal({ open: false, item: null })
        }}
      />

      <ViewDetailsModal
        open={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={`${title} Details`}
        details={viewItem ? getDetails(viewItem) : []}
        extraContent={
          viewItem && pathname.endsWith('/maintenance') ? (
            <StatusTimeline
              currentStatus={viewItem.status}
              approved={viewItem.reportApproved}
            />
          ) : viewItem && pathname.endsWith('/properties') ? (
            <PropertyUnitsSection
              propertyId={viewItem.id}
              propertyName={viewItem.name}
            />
          ) : null
        }
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            onDelete(deleteTarget)
            showToast('Record deleted', 'info')
          }
        }}
        title="Delete Record?"
        message="Are you sure you want to delete this record? This action cannot be undone."
        confirmLabel="Delete"
        variant="danger"
      />

      <Modal
        open={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title="Assign Maintenance Company"
        subtitle={assignTarget ? `${assignTarget.id} · ${assignTarget.title}` : ''}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setAssignTarget(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (assignTarget && assignCompanyId) {
                  assignMaintenanceCompany(assignTarget.id, assignCompanyId)
                  setAssignTarget(null)
                }
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        <FormSelect
          id="sub-assign-mc"
          label="Maintenance Company"
          value={assignCompanyId}
          onChange={(e) => setAssignCompanyId(e.target.value)}
          options={maintenanceCompanies.map((mc) => ({
            value: mc.id,
            label: `${mc.name} (${mc.city})`,
          }))}
        />
      </Modal>
    </div>
  )
}
