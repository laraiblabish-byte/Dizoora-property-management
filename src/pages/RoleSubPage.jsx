import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowLeft, Plus, Printer, RotateCcw } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { useTheme } from '../context/useTheme'
import { useToast } from '../context/useToast'
import { useRoleWorkspace } from '../context/useRoleWorkspace'
import { useExpenses } from '../context/useExpenses'
import { ROLE_LABELS } from '../data/mockUsers'
import { ownerDashboardData } from '../data/ownerData'
import { staffDashboardData } from '../data/staffData'
import { RoleProfileView } from '../components/profile/RoleProfileView'
import { DataTable } from '../components/ui/DataTable'
import { SearchFilterBar } from '../components/ui/SearchFilterBar'
import { StatusBadge } from '../components/StatusBadge'
import { StatusTimeline } from '../components/ui/StatusTimeline'
import { Button } from '../components/ui/Button'
import { UnitExpenseManager } from '../components/expenses/UnitExpenseManager'
import { PaymentHistoryManager } from '../components/payments/PaymentHistoryManager'
import { TaxManager } from '../components/bills/TaxManager'
import { MeterReadingManager } from '../components/facility/MeterReadingManager'
import { RecurringExpenseManager } from '../components/facility/RecurringExpenseManager'
import { LeaseManager } from '../components/facility/LeaseManager'
import { InspectionManager } from '../components/facility/InspectionManager'
import { QrCodeManager } from '../components/facility/QrCodeManager'
import { PropertyUnitsSection } from '../components/properties/PropertyUnitsSection'
import { RentPropertyCards } from '../components/rent/RentPropertyCards'
import { ReportsDashboard } from '../components/reports/ReportsDashboard'
import { NotificationsCenterPage } from './NotificationsCenterPage'
import { ReminderSettingsSection } from '../components/notifications/ReminderSettingsSection'
import { ConfirmDialog } from '../components/ui/Modal'
import { FormInput, FormSelect } from '../components/ui/FormInput'
import {
  CrudFormModal,
  RowActions,
  ViewDetailsModal,
} from '../components/ui/CrudHelpers'
import { formatPKR } from '../utils/currency'
import { printTableReport } from '../utils/printReport'
import { FOURTH_DUE_CATEGORIES, getFourthOfMonthDueDate } from '../utils/billDueDate'
import { PROPERTY_TYPE_OPTIONS } from '../data/expenseData'

/**
 * Interactive module views for Property Owner, Maintenance Company, and Maintenance Staff
 * with full Add, View, Edit, Delete, validation, search, and filters.
 */
export function RoleSubPage({ title, description }) {
  const { user } = useAuth()
  const { theme, setTheme } = useTheme()
  const { showToast } = useToast()
  const { pathname } = useLocation()
  const ws = useRoleWorkspace()
  const { expenseProperties, units } = useExpenses()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [propertyFilter, setPropertyFilter] = useState('all')
  const [propertyTypeFilter, setPropertyTypeFilter] = useState('all')
  const [billsTab, setBillsTab] = useState('unit-expenses')
  const [billScopeFilter, setBillScopeFilter] = useState(() =>
    pathname === '/owner/bills' ? 'Owner' : 'all'
  )
  const [billFloorFilter, setBillFloorFilter] = useState('all')
  const [selectedRentPropertyId, setSelectedRentPropertyId] = useState(null)

  const resolveRecordPropertyId = (r) => {
    if (r?.propertyId) return r.propertyId
    if (r?.unitId) {
      const linked = units.find((u) => u.id === r.unitId)
      if (linked?.propertyId) return linked.propertyId
    }
    const text = `${r?.property || ''} ${r?.unit || ''} ${r?.location || ''}`.toLowerCase()
    if (!text.trim()) return ''
    const matched = expenseProperties.find((p) => {
      const firstWord = p.name.split(' ')[0]?.toLowerCase()
      return (
        text.includes(p.name.toLowerCase()) ||
        (firstWord && firstWord.length >= 4 && text.includes(firstWord))
      )
    })
    return matched?.id || ''
  }

  const getOwnerRentPropertyId = (r) => {
    if (r.propertyId) return r.propertyId
    if (r.unitId) {
      const linked = units.find((u) => u.id === r.unitId)
      if (linked?.propertyId) return linked.propertyId
    }
    if (r.id === 'TXN-9012') return 'PRP-201'
    if (r.id === 'TXN-9009') return 'PRP-203'
    if (r.id === 'TXN-9004') return 'PRP-202'
    return ''
  }
  const [formModal, setFormModal] = useState({ open: false, item: null })
  const [viewItem, setViewItem] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [savedBanner, setSavedBanner] = useState(false)

  if (pathname.endsWith('/notifications')) {
    return <NotificationsCenterPage roleLabel={ROLE_LABELS[user?.role]} />
  }

  if (pathname.endsWith('/profile')) {
    return (
      <div className="space-y-4">
        <RoleProfileView user={user} />
        <div className="dz-card rounded-2xl p-5">
          <h3 className="font-display text-sm font-bold text-[#172033] dark:text-[#F1F0F9]">
            Appearance &amp; Preferences
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9A96B8]">
            Choose your preferred display theme.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant={theme === 'dark' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTheme('dark')}
            >
              Dark Mode
            </Button>
            <Button
              variant={theme === 'light' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTheme('light')}
            >
              Light Mode
            </Button>
          </div>
        </div>
        <ReminderSettingsSection />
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
          <div>
            <h3 className="font-display text-sm font-bold text-[#172033] dark:text-[#F1F0F9]">
              Workspace Configuration
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#9A96B8]">{description}</p>
          </div>
          {savedBanner && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              Preferences saved successfully.
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput id="org-name" label="Organization Name" defaultValue={user?.organization} />
            <FormSelect
              id="sla-tier"
              label="Default Urgent SLA Target"
              defaultValue="4h"
              options={[
                { value: '2h', label: '2 Hours (Critical)' },
                { value: '4h', label: '4 Hours (Standard)' },
                { value: '8h', label: '8 Hours (Same Day)' },
              ]}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                ws.resetRoleWorkspaceDemo()
                showToast('Default settings restored', 'info')
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restore Defaults
            </Button>
            <Button
              type="submit"
              size="sm"
              onClick={() => showToast('Workspace preferences saved', 'success')}
            >
              Save Preferences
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

  let rows
  let columns
  let addLabel = ''
  let filters = []
  let formFields = []
  let onSave = () => { }
  let onDelete = () => { }
  let onFormFieldChange
  let getDetails = () => []
  const q = search.toLowerCase()

  if (pathname === '/owner/properties' || pathname === '/company/properties') {
    const isOwner = pathname === '/owner/properties'
    const list = isOwner ? ws.ownerProperties : ws.companyProperties
    const setList = isOwner ? ws.setOwnerProperties : ws.setCompanyProperties
    addLabel = 'Add Property'
    filters = [
      { label: 'All', value: 'all' },
      { label: 'Occupied', value: 'occupied' },
      { label: 'Vacant', value: 'vacant' },
    ]
    rows = list.filter(
      (p) =>
        (p.name.toLowerCase().includes(q) || p.location.toLowerCase().includes(q)) &&
        (filter === 'all' ||
          (filter === 'occupied' && p.status === 'Occupied') ||
          (filter === 'vacant' && p.status !== 'Occupied')) &&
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
      { name: 'location', label: 'Location', required: true, placeholder: 'Gulberg III, Lahore' },
      { name: 'areaSize', label: 'Area (Marla / Kanal)', required: true, defaultValue: '10 Marla', placeholder: 'e.g. 5 Marla, 10 Marla, 1 Kanal' },
      { name: 'monthlyRent', label: 'Monthly Rent (PKR)', type: 'number', required: true, defaultValue: '180000' },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        defaultValue: 'Occupied',
        options: [
          { value: 'Occupied', label: 'Occupied' },
          { value: '1 Vacant', label: '1 Vacant' },
          { value: 'Vacant', label: 'Vacant' },
        ],
      },
    ]
    onSave = (vals, existing) => {
      if (existing) {
        setList((prev) =>
          prev.map((p) =>
            p.id === existing.id ? { ...p, ...vals, monthlyRent: Number(vals.monthlyRent) } : p
          )
        )
      } else {
        setList((prev) => [
          { id: `PROP-${prev.length + 10}`, health: 'Good', ...vals, monthlyRent: Number(vals.monthlyRent) },
          ...prev,
        ])
      }
    }
    onDelete = (item) => setList((prev) => prev.filter((p) => p.id !== item.id))
    getDetails = (r) => [
      { label: 'Property ID', value: r.id },
      { label: 'Name', value: r.name },
      { label: 'Property Type', value: r.propertyType || 'Residential' },
      { label: 'Location', value: r.location },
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
      { key: 'status', label: 'Status', render: (r) => <StatusBadge label={r.status} /> },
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
  } else if (pathname === '/owner/rent') {
    const activeRentProperty =
      expenseProperties.find((p) => p.id === selectedRentPropertyId) || null
    const getOwnerUnitParts = (r) => {
      const linked = r.unitId ? units.find((u) => u.id === r.unitId) : null
      if (linked) {
        return {
          unitNumber: linked.unitNumber || linked.id,
          floorName: linked.floorName || '—',
        }
      }
      if (r.unit) {
        const sep = r.unit.includes('–') ? '–' : r.unit.includes('·') ? '·' : null
        if (sep) {
          const [uNum, ...rest] = r.unit.split(sep)
          return { unitNumber: uNum.trim(), floorName: rest.join(sep).trim() || '—' }
        }
        return { unitNumber: r.unit, floorName: '—' }
      }
      const rawTenant = String(r.tenant || '')
      if (rawTenant.includes('·')) {
        return { unitNumber: rawTenant.split('·')[1]?.trim() || '—', floorName: '—' }
      }
      return { unitNumber: '—', floorName: '—' }
    }

    addLabel = 'Record Rent'
    filters = [
      { label: 'All', value: 'all' },
      { label: 'Paid', value: 'paid' },
      { label: 'Pending', value: 'pending' },
      { label: 'Overdue', value: 'overdue' },
    ]
    rows = ws.ownerRent.filter(
      (t) =>
        (!activeRentProperty || getOwnerRentPropertyId(t) === activeRentProperty.id) &&
        String(t.tenant || '').toLowerCase().includes(q) &&
        (filter === 'all' || t.status.toLowerCase() === filter)
    )
    const firstPropId = activeRentProperty?.id || expenseProperties[0]?.id || ''
    const firstUnit = units.find((u) => u.propertyId === firstPropId)
    formFields = [
      {
        name: 'propertyId',
        label: 'Property',
        type: 'searchable-select',
        defaultValue: firstPropId,
        options: expenseProperties.map((p) => ({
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
        name: 'tenant',
        label: 'Tenant / Occupant Name',
        required: true,
        defaultValue: firstUnit
          ? firstUnit.status === 'Vacant'
            ? 'Vacant Unit'
            : firstUnit.occupantName
          : '',
        placeholder: 'Auto-filled from selected unit',
      },
      {
        name: 'phone',
        label: 'Phone Number',
        defaultValue: firstUnit?.contactPhone || '',
        placeholder: 'Auto-filled from selected unit',
      },
      { name: 'method', label: 'Payment Method', required: true, defaultValue: 'Bank Transfer' },
      { name: 'date', label: 'Payment Date', required: true, defaultValue: 'Dec 01, 2026' },
      {
        name: 'amount',
        label: 'Monthly Rent (PKR)',
        type: 'number',
        required: true,
        defaultValue: String(firstUnit?.monthlyRent || 145000),
      },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        defaultValue: 'Paid',
        options: [
          { value: 'Paid', label: 'Paid' },
          { value: 'Pending', label: 'Pending' },
        ],
      },
    ]
    onFormFieldChange = (fieldName, value, nextValues) => {
      if (fieldName === 'propertyId') {
        const u = units.find((item) => item.propertyId === value)
        return {
          ...nextValues,
          unitId: u?.id || '',
          tenant: u
            ? u.status === 'Vacant'
              ? 'Vacant Unit'
              : u.occupantName
            : '',
          phone: u?.contactPhone || '',
          amount: u ? String(u.monthlyRent) : nextValues.amount,
        }
      }
      if (fieldName === 'unitId') {
        const u = units.find((item) => item.id === value)
        if (!u) return nextValues
        return {
          ...nextValues,
          tenant: u.status === 'Vacant' ? 'Vacant Unit' : u.occupantName,
          phone: u.contactPhone || '',
          amount: String(u.monthlyRent),
        }
      }
      return nextValues
    }
    onSave = (vals, existing) => {
      if (existing) {
        ws.setOwnerRent((prev) =>
          prev.map((t) =>
            t.id === existing.id ? { ...t, ...vals, amount: Number(vals.amount) } : t
          )
        )
      } else {
        ws.setOwnerRent((prev) => [
          { id: `TXN-${9020 + prev.length}`, ...vals, amount: Number(vals.amount) },
          ...prev,
        ])
      }
    }
    onDelete = (item) => ws.setOwnerRent((prev) => prev.filter((t) => t.id !== item.id))
    getDetails = (r) => [
      { label: 'Reference', value: r.id },
      { label: 'Tenant & Unit', value: r.tenant },
      { label: 'Method', value: r.method },
      { label: 'Date', value: r.date },
      { label: 'Amount', value: formatPKR(r.amount) },
      { label: 'Status', value: <StatusBadge label={r.status} /> },
    ]
    columns = [
      {
        key: 'unit',
        label: 'Unit Number',
        render: (r) => (
          <span className="font-semibold">{getOwnerUnitParts(r).unitNumber}</span>
        ),
      },
      {
        key: 'floor',
        label: 'Floor',
        render: (r) => getOwnerUnitParts(r).floorName,
      },
      {
        key: 'tenant',
        label: 'Tenant Name',
        render: (r) => String(r.tenant || '').split('·')[0]?.trim() || r.tenant,
      },
      {
        key: 'amount',
        label: 'Monthly Rent',
        align: 'right',
        render: (r) => (
          <span className="tabular-nums font-semibold text-emerald-600 dark:text-[#20E370]">
            {formatPKR(r.amount)}
          </span>
        ),
      },
      { key: 'date', label: 'Payment / Lease Date' },
      { key: 'status', label: 'Rent Status', render: (r) => <StatusBadge label={r.status} /> },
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
  } else if (pathname === '/owner/bills' || pathname === '/company/bills') {
    const isOwner = pathname === '/owner/bills'
    const list = isOwner ? ws.ownerBills : ws.companyBills
    const setList = isOwner ? ws.setOwnerBills : ws.setCompanyBills

    const getFloorsForProp = (propId) => {
      const unique = []
      units
        .filter((u) => u.propertyId === propId)
        .forEach((u) => {
          if (u.floorName && !unique.includes(u.floorName)) unique.push(u.floorName)
        })
      return unique.length > 0 ? unique : ['Ground Floor']
    }
    const resolveRoleParty = (propId, unitId, billedTo) => {
      const unit = unitId && unitId !== 'BUILDING' ? units.find((u) => u.id === unitId) : null
      if (billedTo === 'Owner') {
        return isOwner && user?.name ? `${user.name} (Owner)` : 'Property Owner'
      }
      if (unit?.occupantName && !/^vacant/i.test(String(unit.occupantName).trim())) {
        return unit.occupantName
      }
      return unit ? `${unit.unitNumber} (Vacant)` : 'Building / House Occupant'
    }

    const defaultPropId = propertyFilter !== 'all' ? propertyFilter : expenseProperties[0]?.id || ''
    const defaultFloor = isOwner ? 'Building Wide' : getFloorsForProp(defaultPropId)[0] || 'Ground Floor'
    const defaultUnit = isOwner
      ? null
      : units.find((u) => u.propertyId === defaultPropId && u.floorName === defaultFloor) ||
        units.find((u) => u.propertyId === defaultPropId)

    addLabel = 'Add Bill'
    filters = [
      { label: 'All', value: 'all' },
      { label: 'Pending', value: 'pending' },
      { label: 'Due Soon', value: 'due soon' },
      { label: 'Overdue', value: 'overdue' },
      { label: 'Paid', value: 'paid' },
    ]
    rows = list.filter((b) => {
      const scope = b.billedTo || (b.unitId ? 'Tenant' : 'Owner')
      const matchesScope = billScopeFilter === 'all' || scope === billScopeFilter
      const matchesFloor =
        billFloorFilter === 'all' || (b.floorName || 'Building Wide') === billFloorFilter
      return (
        (propertyFilter === 'all' || resolveRecordPropertyId(b) === propertyFilter) &&
        matchesScope &&
        matchesFloor &&
        b.title.toLowerCase().includes(q) &&
        (filter === 'all' || b.status.toLowerCase() === filter)
      )
    })
    formFields = [
      { name: 'title', label: 'Bill Description', required: true, placeholder: 'e.g. Water & Sewer' },
      {
        name: 'billedTo',
        label: 'Bill Scope (Owner / Tenant)',
        type: 'select',
        defaultValue: isOwner ? 'Owner' : 'Tenant',
        options: [
          { value: 'Owner', label: 'Owner Bill / Property Expense' },
          { value: 'Tenant', label: 'Tenant Bill (Unit / Floor)' },
        ],
      },
      {
        name: 'propertyId',
        label: 'Property',
        type: 'searchable-select',
        required: true,
        defaultValue: defaultPropId,
        options: expenseProperties.map((p) => ({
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
        getOptions: (vals) => [
          ...getFloorsForProp(vals.propertyId).map((fl) => ({ value: fl, label: fl })),
          { value: 'Building Wide', label: 'Building Wide / All Floors' },
        ],
      },
      {
        name: 'unitId',
        label: 'Unit / House (Auto-linked)',
        type: 'searchable-select',
        defaultValue: defaultUnit?.id || 'BUILDING',
        getOptions: (vals) => {
          const propUnits = units.filter((u) => u.propertyId === vals.propertyId)
          const filtered =
            vals.floorName && vals.floorName !== 'Building Wide'
              ? propUnits.filter((u) => u.floorName === vals.floorName)
              : propUnits
          const opts = (filtered.length > 0 ? filtered : propUnits).map((u) => ({
            value: u.id,
            label: `${u.unitNumber || u.id} · ${u.floorName}`,
            sublabel: u.status === 'Vacant' ? 'Vacant' : u.occupantName || 'Occupied',
          }))
          if (vals.billedTo === 'Owner' || vals.floorName === 'Building Wide' || opts.length === 0) {
            opts.unshift({
              value: 'BUILDING',
              label: propUnits.length <= 1 ? 'Entire House' : 'Building Wide / Shared',
              sublabel: 'Property Level',
            })
          }
          return opts
        },
      },
      {
        name: 'linkedParty',
        label: 'Linked Tenant / Owner',
        readOnly: true,
        defaultValue: resolveRoleParty(
          defaultPropId,
          defaultUnit?.id || 'BUILDING',
          isOwner ? 'Owner' : 'Tenant'
        ),
      },
      {
        name: 'category',
        label: 'Category',
        type: 'select',
        defaultValue: 'Water',
        options: [
          { value: 'Water', label: 'Water' },
          { value: 'Electricity', label: 'Electricity' },
          { value: 'Gas', label: 'Gas' },
          { value: 'Cleaning', label: 'Cleaning' },
          { value: 'Utility', label: 'Utility' },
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
          { value: 'One-Time', label: 'One-Time' },
          { value: 'Monthly', label: 'Monthly Recurring' },
        ],
      },
      { name: 'dueDate', label: 'Due Date (Last Date to Pay)', required: true, defaultValue: getFourthOfMonthDueDate() },
      { name: 'amount', label: 'Amount (PKR)', type: 'number', required: true, defaultValue: '25000' },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        defaultValue: 'Pending',
        options: [
          { value: 'Pending', label: 'Pending' },
          { value: 'Due Soon', label: 'Due Soon' },
          { value: 'Paid', label: 'Paid' },
        ],
      },
    ]
    onFormFieldChange = (fieldName, value, nextValues) => {
      if (fieldName === 'propertyId') {
        const nextFloor =
          nextValues.billedTo === 'Owner'
            ? 'Building Wide'
            : getFloorsForProp(value)[0] || 'Ground Floor'
        const propUnits = units.filter((u) => u.propertyId === value)
        const nextUnit =
          nextFloor === 'Building Wide'
            ? null
            : propUnits.find((u) => u.floorName === nextFloor) || propUnits[0]
        const nextUnitId = nextUnit?.id || 'BUILDING'
        return {
          ...nextValues,
          floorName: nextFloor,
          unitId: nextUnitId,
          linkedParty: resolveRoleParty(value, nextUnitId, nextValues.billedTo || 'Owner'),
        }
      }
      if (fieldName === 'floorName') {
        const nextUnit =
          value === 'Building Wide'
            ? null
            : units.find((u) => u.propertyId === nextValues.propertyId && u.floorName === value)
        const nextUnitId = nextUnit?.id || 'BUILDING'
        return {
          ...nextValues,
          unitId: nextUnitId,
          linkedParty: resolveRoleParty(
            nextValues.propertyId,
            nextUnitId,
            nextValues.billedTo || 'Owner'
          ),
        }
      }
      if (fieldName === 'unitId') {
        const unit = units.find((u) => u.id === value)
        return {
          ...nextValues,
          floorName: unit?.floorName || nextValues.floorName || 'Building Wide',
          linkedParty: resolveRoleParty(
            nextValues.propertyId,
            value,
            nextValues.billedTo || 'Owner'
          ),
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
        return {
          ...nextValues,
          floorName: nextFloor,
          unitId: nextUnitId,
          linkedParty: resolveRoleParty(nextValues.propertyId, nextUnitId, value),
        }
      }
      return nextValues
    }
    onSave = (vals, existing) => {
      const propName =
        expenseProperties.find((p) => p.id === vals.propertyId)?.name ||
        vals.property ||
        ''
      const cleanUnitId = vals.unitId && vals.unitId !== 'BUILDING' ? vals.unitId : ''
      const unit = cleanUnitId ? units.find((u) => u.id === cleanUnitId) : null
      const payload = {
        ...vals,
        unitId: cleanUnitId,
        unitNumber: unit?.unitNumber || '',
        floorName: unit?.floorName || vals.floorName || 'Building Wide',
        billedTo: vals.billedTo || (cleanUnitId ? 'Tenant' : 'Owner'),
        tenantName:
          vals.billedTo === 'Tenant' && unit?.occupantName && !/^vacant/i.test(unit.occupantName)
            ? unit.occupantName
            : '',
        ownerName: vals.billedTo === 'Owner' ? user?.name || 'Property Owner' : '',
        property: propName,
        amount: Number(vals.amount),
      }
      delete payload.linkedParty
      if (existing) {
        setList((prev) =>
          prev.map((b) => (b.id === existing.id ? { ...b, ...payload } : b))
        )
      } else {
        setList((prev) => [{ id: `BILL-${Date.now().toString().slice(-4)}`, ...payload }, ...prev])
      }
    }
    onDelete = (item) => setList((prev) => prev.filter((b) => b.id !== item.id))
    getDetails = (r) => [
      { label: 'Bill ID', value: r.id },
      { label: 'Description', value: r.title },
      { label: 'Property', value: r.property },
      { label: 'Floor / Unit', value: `${r.floorName || 'Building Wide'}${r.unitNumber ? ` · ${r.unitNumber}` : ''}` },
      { label: 'Billed To', value: r.billedTo || (r.unitId ? 'Tenant' : 'Owner') },
      { label: 'Category', value: r.category || 'Utility' },
      { label: 'Recurrence', value: r.recurrence || 'One-Time' },
      { label: 'Due Date', value: r.dueDate },
      { label: 'Amount', value: formatPKR(r.amount) },
      { label: 'Status', value: <StatusBadge label={r.status} /> },
    ]
    columns = [
      {
        key: 'title',
        label: 'Description',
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
        key: 'property',
        label: 'Property & Floor',
        render: (r) => (
          <div>
            <p className="font-medium text-[#172033] dark:text-[#F1F0F9]">{r.property}</p>
            <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
              {r.floorName || 'Building Wide'}
              {r.unitNumber ? ` · ${r.unitNumber}` : ''}
            </p>
          </div>
        ),
      },
      {
        key: 'billedTo',
        label: 'Scope',
        render: (r) => <StatusBadge label={r.billedTo || (r.unitId ? 'Tenant' : 'Owner')} />,
      },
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
  } else if (
    pathname === '/owner/maintenance' ||
    pathname === '/company/maintenance' ||
    pathname === '/staff/tasks'
  ) {
    const isStaff = pathname === '/staff/tasks'
    const isOwner = pathname === '/owner/maintenance'
    const list = isStaff
      ? ws.staffTasks
      : isOwner
        ? ws.ownerMaintenance
        : ws.companyMaintenance
    const setList = isStaff
      ? ws.setStaffTasks
      : isOwner
        ? ws.setOwnerMaintenance
        : ws.setCompanyMaintenance

    addLabel = isStaff ? 'Add Task Note' : 'New Request'
    filters = [
      { label: 'All', value: 'all' },
      { label: 'In Progress', value: 'in progress' },
      { label: 'Pending', value: 'pending' },
      { label: 'Completed', value: 'completed' },
    ]
    rows = list.filter(
      (m) =>
        (propertyFilter === 'all' || resolveRecordPropertyId(m) === propertyFilter) &&
        m.title.toLowerCase().includes(q) &&
        (filter === 'all' || m.status.toLowerCase() === filter)
    )
    const firstMaintPropId =
      propertyFilter !== 'all' ? propertyFilter : expenseProperties[0]?.id || ''
    const firstMaintUnit = units.find((u) => u.propertyId === firstMaintPropId)
    const getRoleMaintUnitDisplay = (r) => {
      const linked = r.unitId ? units.find((u) => u.id === r.unitId) : null
      if (linked) {
        const occ = linked.status === 'Vacant' ? 'Vacant' : linked.occupantName
        return `${linked.unitNumber || linked.id} – ${linked.floorName} (${occ})`
      }
      return r.unitLabel || 'General / Building Wide'
    }
    formFields = [
      { name: 'title', label: 'Task / Issue', required: true, placeholder: 'e.g. Water Pump Inspection' },
      {
        name: 'propertyId',
        label: 'Property',
        type: 'searchable-select',
        required: true,
        defaultValue: firstMaintPropId,
        options: expenseProperties.map((p) => ({
          value: p.id,
          label: p.name,
          sublabel: p.location,
        })),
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
        name: 'status',
        label: 'Work Status',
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
      const propName =
        expenseProperties.find((p) => p.id === vals.propertyId)?.name ||
        vals.property ||
        ''
      const selectedUnit = units.find((u) => u.id === vals.unitId)
      const payload = {
        ...vals,
        property: propName,
        propertyId: vals.propertyId || selectedUnit?.propertyId || '',
        unitId: vals.unitId || '',
        unitLabel: selectedUnit
          ? `${selectedUnit.unitNumber || selectedUnit.id} – ${selectedUnit.floorName}`
          : existing?.unitLabel || '',
      }
      if (existing) {
        setList((prev) => prev.map((m) => (m.id === existing.id ? { ...m, ...payload } : m)))
      } else {
        setList((prev) => [
          {
            id: `${isStaff ? 'JOB' : 'MNT'}-${510 + prev.length}`,
            assignedTo: 'Devon Brooks',
            updatedAt: 'Just now',
            dueTime: '03:00 PM',
            category: 'General',
            ...payload,
          },
          ...prev,
        ])
      }
    }
    onDelete = (item) => setList((prev) => prev.filter((m) => m.id !== item.id))
    getDetails = (r) => [
      { label: 'Ticket ID', value: r.id },
      { label: 'Task', value: r.title },
      { label: 'Property', value: r.property },
      { label: 'Unit', value: getRoleMaintUnitDisplay(r) },
      { label: 'Priority', value: <StatusBadge label={r.priority} /> },
      { label: 'Status', value: <StatusBadge label={r.status} /> },
      { label: 'Updated / Due', value: r.updatedAt || r.dueTime },
    ]
    columns = [
      { key: 'id', label: 'Ticket' },
      { key: 'title', label: 'Task' },
      {
        key: 'property',
        label: 'Property & Unit',
        render: (r) => (
          <div>
            <p className="font-semibold text-[#172033] dark:text-[#F1F0F9]">
              {r.property}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
              {getRoleMaintUnitDisplay(r)}
            </p>
          </div>
        ),
      },
      { key: 'priority', label: 'Priority', render: (r) => <StatusBadge label={r.priority} /> },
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
  } else if (pathname === '/company/owners') {
    addLabel = 'Add Owner'
    rows = ws.companyOwners.filter((o) => o.name.toLowerCase().includes(q))
    formFields = [
      { name: 'name', label: 'Owner Name', required: true, placeholder: 'e.g. Tariq Mahmood' },
      { name: 'email', label: 'Email', type: 'email', required: true, placeholder: 'owner@domain.pk' },
      { name: 'properties', label: 'Properties Count', type: 'number', required: true, defaultValue: '2' },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        defaultValue: 'Active',
        options: [
          { value: 'Active', label: 'Active' },
          { value: 'Pending', label: 'Pending' },
        ],
      },
    ]
    onSave = (vals, existing) => {
      if (existing) {
        ws.setCompanyOwners((prev) =>
          prev.map((o) =>
            o.id === existing.id ? { ...o, ...vals, properties: Number(vals.properties) } : o
          )
        )
      } else {
        ws.setCompanyOwners((prev) => [
          { id: `OWN-0${prev.length + 1}`, ...vals, properties: Number(vals.properties) },
          ...prev,
        ])
      }
    }
    onDelete = (item) => ws.setCompanyOwners((prev) => prev.filter((o) => o.id !== item.id))
    getDetails = (r) => [
      { label: 'Owner ID', value: r.id },
      { label: 'Name', value: r.name },
      { label: 'Email', value: r.email },
      { label: 'Managed Properties', value: r.properties },
      { label: 'Status', value: <StatusBadge label={r.status} /> },
    ]
    columns = [
      { key: 'id', label: 'Owner ID' },
      { key: 'name', label: 'Owner Name' },
      { key: 'email', label: 'Email' },
      { key: 'properties', label: 'Managed Properties' },
      { key: 'status', label: 'Contract', render: (r) => <StatusBadge label={r.status} /> },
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
  } else if (pathname === '/company/tenants') {
    addLabel = 'Add Tenant'
    rows = ws.companyTenants.filter(
      (t) =>
        (propertyFilter === 'all' || resolveRecordPropertyId(t) === propertyFilter) &&
        t.name.toLowerCase().includes(q)
    )
    const isCompanyUnitAvailable = (u, excludeTenantId) => {
      if (excludeTenantId && u.id === formModal.item?.unitId) return true
      return !ws.companyTenants.some(
        (t) => t.id !== excludeTenantId && t.unitId === u.id
      )
    }
    const defaultTenantPropId =
      propertyFilter !== 'all' &&
      units.some(
        (u) => u.propertyId === propertyFilter && isCompanyUnitAvailable(u, formModal.item?.id)
      )
        ? propertyFilter
        : 'all'
    const getExpPropName = (pid) =>
      expenseProperties.find((p) => p.id === pid)?.name || pid
    formFields = [
      {
        name: 'propertyId',
        label: 'Property',
        type: 'select',
        defaultValue: defaultTenantPropId,
        options: [
          {
            value: 'all',
            label: 'All Properties',
          },
          ...expenseProperties.map((p) => ({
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
              isCompanyUnitAvailable(u, formModal.item?.id) &&
              (!vals.propertyId ||
                vals.propertyId === 'all' ||
                u.propertyId === vals.propertyId)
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
              label: `${u.unitNumber || u.id} – ${getExpPropName(u.propertyId)} (${u.floorName}${u.unitType ? ` · ${u.unitType}` : ''})`,
            })),
          ]
        },
      },
      { name: 'floorAndPortion', label: 'Floor & Portion', readOnly: true, placeholder: 'Auto-filled from selected unit' },
      { name: 'name', label: 'Tenant / Resident Name', required: true, placeholder: 'Auto-filled from unit or enter name' },
      { name: 'phone', label: 'Phone', required: true, placeholder: 'Auto-filled from unit or enter phone' },
      {
        name: 'status',
        label: 'Lease Status',
        type: 'select',
        defaultValue: 'Active',
        options: [
          { value: 'Active', label: 'Active' },
          { value: 'Pending', label: 'Pending' },
        ],
      },
    ]
    onFormFieldChange = (fieldName, value, nextValues) => {
      if (fieldName === 'propertyId') {
        const currentStillMatches = units.some(
          (item) =>
            item.id === nextValues.unitId &&
            isCompanyUnitAvailable(item, formModal.item?.id) &&
            (value === 'all' || item.propertyId === value)
        )
        return {
          ...nextValues,
          unitId: currentStillMatches ? nextValues.unitId : '',
          floorAndPortion: currentStillMatches ? nextValues.floorAndPortion : '',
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
        }
      }
      return nextValues
    }
    onSave = (vals, existing) => {
      const selectedUnit = units.find((u) => u.id === vals.unitId)
      const propId =
        selectedUnit?.propertyId ||
        (vals.propertyId && vals.propertyId !== 'all' ? vals.propertyId : existing?.propertyId || '')
      const payload = {
        ...vals,
        propertyId: propId,
        unitId: selectedUnit?.id || vals.unitId || '',
        unit: selectedUnit
          ? `${getExpPropName(selectedUnit.propertyId)} · ${selectedUnit.unitNumber || selectedUnit.id} (${selectedUnit.floorName})`
          : existing?.unit || '',
      }
      if (existing) {
        ws.setCompanyTenants((prev) =>
          prev.map((t) => (t.id === existing.id ? { ...t, ...payload } : t))
        )
      } else {
        ws.setCompanyTenants((prev) => [{ id: `TEN-${Date.now().toString().slice(-4)}`, ...payload }, ...prev])
      }
    }
    onDelete = (item) => ws.setCompanyTenants((prev) => prev.filter((t) => t.id !== item.id))
    getDetails = (r) => [
      { label: 'Tenant ID', value: r.id },
      { label: 'Name', value: r.name },
      { label: 'Unit', value: r.unit },
      { label: 'Phone', value: r.phone },
      { label: 'Status', value: <StatusBadge label={r.status} /> },
    ]
    columns = [
      { key: 'id', label: 'Tenant ID' },
      { key: 'name', label: 'Tenant' },
      { key: 'unit', label: 'Unit' },
      { key: 'phone', label: 'Phone' },
      { key: 'status', label: 'Lease', render: (r) => <StatusBadge label={r.status} /> },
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
  } else if (pathname === '/staff/schedule') {
    const todayIso = new Date().toISOString().slice(0, 10)
    const buildScheduleFromTask = (task) => {
      if (!task) {
        return {
          taskId: '',
          title: '',
          propertyId: '',
          property: '',
          unitId: '',
          location: '',
          tenantName: '',
          time: '10:30 AM',
          status: 'Scheduled',
        }
      }
      const propId = resolveRecordPropertyId(task)
      const propName =
        expenseProperties.find((p) => p.id === propId)?.name || task.property || '—'
      const linkedUnit = task.unitId ? units.find((u) => u.id === task.unitId) : null
      const unitLabel = linkedUnit
        ? `${linkedUnit.unitNumber || linkedUnit.id} – ${linkedUnit.floorName}`
        : task.unitLabel || (String(task.property || '').includes('·') ? String(task.property).split('·').slice(1).join('·').trim() : 'General / Building Wide')
      const tenantName = linkedUnit
        ? linkedUnit.status === 'Vacant'
          ? 'Vacant Unit'
          : linkedUnit.occupantName
        : task.tenantName || '—'
      return {
        taskId: task.id,
        title: task.title,
        propertyId: propId,
        property: propName,
        unitId: task.unitId || '',
        location: unitLabel,
        tenantName,
        time: task.dueTime || '10:30 AM',
        status: task.status || 'Scheduled',
      }
    }

    const isTaskScheduled = (task) =>
      ws.staffSchedule.some(
        (s) =>
          s.taskId === task.id ||
          s.title.toLowerCase() === task.title.toLowerCase()
      )

    const mergedScheduleRows = [
      ...ws.staffSchedule.map((s) => {
        const linkedTask =
          ws.staffTasks.find(
            (t) =>
              t.id === s.taskId ||
              t.title.toLowerCase() === s.title.toLowerCase()
          ) || null
        const enriched = linkedTask ? buildScheduleFromTask(linkedTask) : null
        return {
          ...s,
          taskId: s.taskId || linkedTask?.id || '',
          propertyId: s.propertyId || enriched?.propertyId || resolveRecordPropertyId(s),
          property:
            s.property ||
            enriched?.property ||
            expenseProperties.find((p) => p.id === resolveRecordPropertyId(s))?.name ||
            '—',
          tenantName: s.tenantName || enriched?.tenantName || '—',
          date: s.date || todayIso,
        }
      }),
      ...ws.staffTasks
        .filter((t) => !isTaskScheduled(t))
        .map((t) => ({
          id: `TASK-${t.id}`,
          isTaskEntry: true,
          ...buildScheduleFromTask(t),
          date: t.scheduledDate || todayIso,
        })),
    ]

    const defaultTask =
      ws.staffTasks.find((t) => !isTaskScheduled(t)) || ws.staffTasks[0] || null
    const defaultTaskData = buildScheduleFromTask(defaultTask)

    addLabel = 'Add Shift Slot'
    rows = mergedScheduleRows.filter(
      (s) =>
        (propertyFilter === 'all' || resolveRecordPropertyId(s) === propertyFilter) &&
        (s.title.toLowerCase().includes(q) ||
          (s.property || '').toLowerCase().includes(q) ||
          (s.location || '').toLowerCase().includes(q))
    )
    formFields = [
      {
        name: 'taskId',
        label: 'Select Assigned Task (My Tasks)',
        type: 'searchable-select',
        required: true,
        defaultValue: defaultTaskData.taskId,
        options: ws.staffTasks.map((t) => ({
          value: t.id,
          label: `${t.id} · ${t.title}`,
          sublabel: `${t.property}${isTaskScheduled(t) ? ' · Scheduled' : ' · Unscheduled'}`,
        })),
      },
      {
        name: 'title',
        label: 'Assignment',
        readOnly: true,
        defaultValue: defaultTaskData.title,
      },
      {
        name: 'property',
        label: 'Property',
        readOnly: true,
        defaultValue: defaultTaskData.property,
      },
      {
        name: 'location',
        label: 'Unit',
        readOnly: true,
        defaultValue: defaultTaskData.location,
      },
      {
        name: 'tenantName',
        label: 'Tenant / Occupant',
        readOnly: true,
        defaultValue: defaultTaskData.tenantName,
      },
      {
        name: 'date',
        label: 'Shift Date',
        type: 'date',
        required: true,
        defaultValue: todayIso,
      },
      {
        name: 'time',
        label: 'Shift Time',
        required: true,
        defaultValue: defaultTaskData.time,
        placeholder: 'e.g. 10:30 AM',
      },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        defaultValue: defaultTaskData.status,
        options: [
          { value: 'Scheduled', label: 'Scheduled' },
          { value: 'In Progress', label: 'In Progress' },
          { value: 'Pending', label: 'Pending' },
          { value: 'Completed', label: 'Completed' },
        ],
      },
    ]
    onFormFieldChange = (fieldName, value, nextValues) => {
      if (fieldName === 'taskId') {
        const task = ws.staffTasks.find((t) => t.id === value)
        const details = buildScheduleFromTask(task)
        return {
          ...nextValues,
          title: details.title,
          property: details.property,
          location: details.location,
          tenantName: details.tenantName,
          time: details.time,
          status: details.status,
        }
      }
      return nextValues
    }
    onSave = (vals, existing) => {
      const selectedTask = ws.staffTasks.find((t) => t.id === vals.taskId)
      const details = selectedTask ? buildScheduleFromTask(selectedTask) : {}
      const payload = {
        ...details,
        ...vals,
        propertyId: details.propertyId || existing?.propertyId || '',
        unitId: details.unitId || existing?.unitId || '',
      }
      if (existing && !existing.isTaskEntry) {
        ws.setStaffSchedule((prev) =>
          prev.map((s) => (s.id === existing.id ? { ...s, ...payload } : s))
        )
        return true
      }
      const duplicate = ws.staffSchedule.some(
        (s) =>
          (payload.taskId && s.taskId === payload.taskId) ||
          s.title.toLowerCase() === String(payload.title || '').toLowerCase()
      )
      if (duplicate) {
        showToast(
          'This task is already in your Schedule. Edit the existing slot to change date or time.',
          'error'
        )
        return false
      }
      ws.setStaffSchedule((prev) => [
        { id: `SCH-${Date.now().toString().slice(-4)}`, ...payload },
        ...prev,
      ])
      return true
    }
    onDelete = (item) => {
      if (item.isTaskEntry) {
        showToast('Assigned tasks from My Tasks can be managed in My Tasks.', 'info')
        return
      }
      ws.setStaffSchedule((prev) => prev.filter((s) => s.id !== item.id))
    }
    getDetails = (r) => [
      { label: 'Task ID', value: r.taskId || r.id },
      { label: 'Assignment', value: r.title },
      { label: 'Property', value: r.property || '—' },
      { label: 'Unit', value: r.location || '—' },
      { label: 'Tenant / Occupant', value: r.tenantName || '—' },
      { label: 'Shift Date', value: r.date || todayIso },
      { label: 'Shift Time', value: r.time },
      { label: 'Status', value: <StatusBadge label={r.status} /> },
    ]
    columns = [
      {
        key: 'time',
        label: 'Date & Time',
        render: (r) => (
          <div>
            <p className="font-semibold text-[#172033] dark:text-[#F1F0F9]">{r.time}</p>
            <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">{r.date}</p>
          </div>
        ),
      },
      {
        key: 'title',
        label: 'Assignment',
        render: (r) => (
          <div>
            <p className="font-semibold text-[#172033] dark:text-[#F1F0F9]">{r.title}</p>
            {r.taskId && (
              <p className="text-[11px] text-[#7C5DFA] dark:text-[#A58EFF]">{r.taskId}</p>
            )}
          </div>
        ),
      },
      {
        key: 'location',
        label: 'Property & Unit',
        render: (r) => (
          <div>
            <p className="font-medium text-[#172033] dark:text-[#F1F0F9]">
              {r.property || '—'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
              {r.location}
              {r.tenantName && r.tenantName !== '—' ? ` · ${r.tenantName}` : ''}
            </p>
          </div>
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
            onDelete={r.isTaskEntry ? undefined : () => setDeleteTarget(r)}
          />
        ),
      },
    ]
  } else {
    const source =
      user?.role === 'staff'
        ? staffDashboardData.recentNotifications
        : ownerDashboardData.recentNotifications
    rows = source.filter((n) => n.title.toLowerCase().includes(q))
    columns = [
      { key: 'title', label: 'Alert' },
      { key: 'detail', label: 'Details' },
      { key: 'time', label: 'Time', align: 'right' },
    ]
  }

  const isBillsRoute = pathname === '/owner/bills' || pathname === '/company/bills'
  const isRentOrTenantsRoute =
    pathname === '/owner/rent' || pathname === '/company/tenants'
  const isMaintenanceRoute =
    pathname === '/owner/maintenance' ||
    pathname === '/company/maintenance' ||
    pathname === '/staff/tasks'
  const isPropertiesRoute =
    pathname === '/owner/properties' || pathname === '/company/properties'

  return (
    <div className="space-y-4">
      {(isBillsRoute ||
        isRentOrTenantsRoute ||
        isMaintenanceRoute ||
        isPropertiesRoute) && (
        <div className="inline-flex flex-wrap gap-1 rounded-xl border border-[#E5EAF2] bg-white p-1 dark:border-[#353254] dark:bg-[#24223B]">
          {isBillsRoute &&
            [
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

          {isRentOrTenantsRoute &&
            [
              ['unit-expenses', pathname === '/owner/rent' ? 'Rent Ledger' : 'Tenants'],
              ['leases', 'Lease Agreements'],
              ...(pathname === '/owner/rent' ? [['payments', 'Payments & Receipts']] : []),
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

          {isMaintenanceRoute &&
            [
              ['unit-expenses', pathname === '/staff/tasks' ? 'My Tasks' : 'Maintenance'],
              ['inspections', 'Property Inspections'],
              ...(pathname === '/staff/tasks' ? [['qr-codes', 'Unit QR Codes']] : []),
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

          {isPropertiesRoute &&
            [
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
        </div>
      )}

      {isBillsRoute && billsTab === 'meters' ? (
        <MeterReadingManager />
      ) : isBillsRoute && billsTab === 'recurring' ? (
        <RecurringExpenseManager />
      ) : (isBillsRoute || pathname === '/owner/rent') && billsTab === 'payments' ? (
        <PaymentHistoryManager />
      ) : isBillsRoute && billsTab === 'taxes' ? (
        <TaxManager />
      ) : isRentOrTenantsRoute && billsTab === 'leases' ? (
        <LeaseManager />
      ) : isMaintenanceRoute && billsTab === 'inspections' ? (
        <InspectionManager />
      ) : (isPropertiesRoute || pathname === '/staff/tasks') && billsTab === 'qr-codes' ? (
        <QrCodeManager />
      ) : isBillsRoute && billsTab === 'unit-expenses' ? (
        <UnitExpenseManager />
      ) : pathname === '/owner/rent' &&
        !expenseProperties.find((p) => p.id === selectedRentPropertyId) ? (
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
            properties={expenseProperties}
            units={units}
            records={ws.ownerRent}
            getRecordPropertyId={getOwnerRentPropertyId}
            isRecordPaid={(r) => r.status === 'Paid'}
            onSelectProperty={(propId) => {
              setSelectedRentPropertyId(propId)
              setSearch('')
              setFilter('all')
            }}
          />
        </div>
      ) : (
        <div className="dz-card rounded-2xl p-4 sm:p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {pathname === '/owner/rent' && selectedRentPropertyId && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRentPropertyId(null)
                    setSearch('')
                    setFilter('all')
                  }}
                  className="mb-2 inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF2] bg-[#F7F9FC] px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:border-[#7C5DFA]/50 hover:text-[#7C5DFA] dark:border-[#353254] dark:bg-[#19182B] dark:text-[#9A96B8] dark:hover:text-[#A794FF]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Properties
                </button>
              )}
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#7C5DFA] dark:text-[#20E370]">
                {pathname === '/owner/rent' && selectedRentPropertyId
                  ? 'Property Rent Records'
                  : ROLE_LABELS[user?.role]}
              </span>
              <h2 className="mt-0.5 font-display text-base font-bold text-[#172033] sm:text-lg dark:text-[#F1F0F9]">
                {pathname === '/owner/rent' && selectedRentPropertyId
                  ? expenseProperties.find((p) => p.id === selectedRentPropertyId)?.name || title
                  : title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9A96B8]">
                {pathname === '/owner/rent' && selectedRentPropertyId
                  ? expenseProperties.find((p) => p.id === selectedRentPropertyId)?.location ||
                    description
                  : description}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(pathname === '/owner/bills' || pathname === '/company/bills') && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    printTableReport({
                      title: 'Property Bills',
                      subtitle: ROLE_LABELS[user?.role] || 'Property & Unit Bills',
                      meta: [
                        {
                          label: 'Property',
                          value:
                            propertyFilter === 'all'
                              ? 'All Properties'
                              : expenseProperties.find((p) => p.id === propertyFilter)?.name ||
                                propertyFilter,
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
                        { label: 'Description', key: 'title' },
                        { label: 'Property', key: 'property' },
                        {
                          label: 'Floor / Unit',
                          getValue: (r) =>
                            `${r.floorName || 'Building Wide'}${r.unitNumber ? ` · ${r.unitNumber}` : ''}`,
                        },
                        {
                          label: 'Scope',
                          getValue: (r) => r.billedTo || (r.unitId ? 'Tenant' : 'Owner'),
                        },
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
                activeFilter={filter}
                onFilterChange={setFilter}
              />
            </div>
            {(pathname === '/owner/bills' ||
              pathname === '/company/bills' ||
              pathname === '/owner/maintenance' ||
              pathname === '/company/maintenance' ||
              pathname === '/staff/tasks' ||
              pathname === '/company/tenants' ||
              pathname === '/staff/schedule') && (
              <select
                value={propertyFilter}
                onChange={(e) => setPropertyFilter(e.target.value)}
                aria-label="Filter records by property"
                className="rounded-xl border border-[#E5EAF2] bg-white px-3 py-2 text-xs font-medium text-[#172033] focus:border-[#7C5DFA] focus:outline-none dark:border-[#353254] dark:bg-[#1A182B] dark:text-[#F1F0F9]"
              >
                <option value="all">All Properties</option>
                {expenseProperties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}
            {(pathname === '/owner/bills' || pathname === '/company/bills') && (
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
                    ['Owner', 'Owner Bills'],
                    ['Tenant', 'Tenant Bills'],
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
            {(pathname === '/owner/properties' || pathname === '/company/properties') && (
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

          <DataTable columns={columns} data={rows} />
        </div>
      )}

      <CrudFormModal
        open={formModal.open}
        onClose={() => setFormModal({ open: false, item: null })}
        title={formModal.item ? `Edit ${title}` : addLabel}
        subtitle="Fill in the details below to save your changes"
        fields={formFields}
        initialValues={
          formModal.item && (pathname === '/owner/bills' || pathname === '/company/bills')
            ? {
                ...formModal.item,
                billedTo: formModal.item.billedTo || (formModal.item.unitId ? 'Tenant' : 'Owner'),
                floorName: formModal.item.floorName || 'Building Wide',
                unitId: formModal.item.unitId || 'BUILDING',
                recurrence: formModal.item.recurrence || 'One-Time',
                linkedParty:
                  (formModal.item.billedTo || (formModal.item.unitId ? 'Tenant' : 'Owner')) ===
                  'Owner'
                    ? formModal.item.ownerName || 'Property Owner'
                    : formModal.item.tenantName || 'Vacant / Building Wide',
              }
            : formModal.item
        }
        submitLabel={formModal.item ? 'Update' : 'Create'}
        onFieldChange={onFormFieldChange}
        onSubmit={(vals) => {
          const saved = onSave(vals, formModal.item)
          if (saved === false) return
          ws.logRoleAudit(
            user?.role,
            `${formModal.item ? 'Updated' : 'Created'} ${title.toLowerCase()} record`
          )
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
          viewItem &&
            (pathname.endsWith('/maintenance') || pathname.endsWith('/tasks')) ? (
            <StatusTimeline currentStatus={viewItem.status} />
          ) : viewItem && isPropertiesRoute ? (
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
            ws.logRoleAudit(user?.role, `Deleted ${title.toLowerCase()} record`)
            showToast('Record deleted', 'info')
          }
        }}
        title="Delete Record?"
        message="Are you sure you want to delete this record? This action cannot be undone."
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  )
}
