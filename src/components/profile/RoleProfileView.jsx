import { useState } from 'react'
import {
  Briefcase,
  Building2,
  Camera,
  CheckCircle2,
  ClipboardList,
  Mail,
  Pencil,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { useMainCompany } from '../../context/useMainCompany'
import { useRoleWorkspace } from '../../context/useRoleWorkspace'
import { useToast } from '../../context/useToast'
import { ROLES, ROLE_LABELS } from '../../data/mockUsers'
import { StatusBadge } from '../StatusBadge'
import { Button } from '../ui/Button'
import { FormInput } from '../ui/FormInput'
import { Modal } from '../ui/Modal'

export function RoleProfileView({ user }) {
  const { updateProfile } = useAuth()
  const mainCompany = useMainCompany()
  const ws = useRoleWorkspace()
  const { showToast } = useToast()

  const [editOpen, setEditOpen] = useState(false)
  const [form, setForm] = useState({
    name: user?.name || '',
    title: user?.title || '',
    phone: user?.phone || '',
    email: user?.email || '',
    organization: user?.organization || '',
  })

  if (!user) return null

  const roleLabel = ROLE_LABELS[user.role] || 'User'

  const roleMeta = (() => {
    if (user.role === ROLES.MAIN_COMPANY) {
      return {
        idLabel: 'Account ID',
        orgLabel: 'Holding Company',
        notifText: 'Portfolio & system alerts enabled',
        metricLabel: 'Managed Properties',
        metricValue: mainCompany?.properties?.length ?? 0,
      }
    }
    if (user.role === ROLES.OWNER) {
      return {
        idLabel: 'Owner ID',
        orgLabel: 'Portfolio / Holdings',
        notifText: 'Property rent & bill alerts enabled',
        metricLabel: 'Owned Properties',
        metricValue: ws?.ownerProperties?.length ?? 0,
      }
    }
    if (user.role === ROLES.COMPANY) {
      return {
        idLabel: 'Company ID',
        orgLabel: 'Maintenance Company',
        notifText: 'Service requests & claim updates',
        metricLabel: 'Active Work Orders',
        metricValue: ws?.companyMaintenance?.length ?? 0,
      }
    }
    return {
      idLabel: 'Staff ID',
      orgLabel: 'Maintenance Company',
      notifText: 'Enabled for assigned tasks',
      metricLabel: 'Assigned Tasks',
      metricValue: ws?.staffTasks?.length ?? 0,
    }
  })()

  const openEditModal = () => {
    setForm({
      name: user.name || '',
      title: user.title || '',
      phone: user.phone || '',
      email: user.email || '',
      organization: user.organization || '',
    })
    setEditOpen(true)
  }

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      updateProfile({ avatarUrl: String(reader.result || '') })
      showToast('Profile photo updated successfully', 'success')
    }
    reader.readAsDataURL(file)
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!form.name.trim()) {
      showToast('Full name is required.', 'error')
      return
    }
    const initials = form.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('')
    updateProfile({
      name: form.name.trim(),
      title: form.title.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      organization: form.organization.trim(),
      avatarInitials: initials || user.avatarInitials,
    })
    setEditOpen(false)
    showToast('Profile updated successfully', 'success')
  }

  return (
    <div className="space-y-5">
      {/* Premium Profile Header */}
      <div className="dz-card relative overflow-hidden rounded-2xl p-2 sm:p-2.5">
        {/* Compact Aurora Cover Banner */}
        <div className="relative h-20 w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#DBEAFE] via-[#E0F2FE] to-[#EDE9FE] sm:h-24 dark:from-[#1B254B] dark:via-[#1E2E4A] dark:to-[#2B2250]">
          {/* Smooth Aurora-style top accent line */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#60A5FA] via-[#22D3EE] to-[#A78BFA] shadow-[0_0_12px_rgba(34,211,238,0.35),0_0_20px_rgba(167,139,250,0.2)]" />

          {/* Gentle ambient lighting orbs */}
          <div className="pointer-events-none absolute -top-10 -left-8 h-36 w-36 rounded-full bg-[#60A5FA]/30 blur-2xl dark:bg-[#60A5FA]/20" />
          <div className="pointer-events-none absolute -bottom-12 left-1/3 h-32 w-44 rounded-full bg-[#22D3EE]/25 blur-2xl dark:bg-[#22D3EE]/15" />
          <div className="pointer-events-none absolute -top-8 right-6 h-36 w-36 rounded-full bg-[#A78BFA]/30 blur-2xl dark:bg-[#A78BFA]/25" />

          {/* Subtle architectural abstract rings */}
          <div className="pointer-events-none absolute -right-10 -bottom-14 h-40 w-40 rounded-full border border-white/45 dark:border-white/10" />
          <div className="pointer-events-none absolute -right-2 -bottom-8 h-24 w-24 rounded-full border border-[#22D3EE]/30 dark:border-[#22D3EE]/15" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/25 via-transparent to-white/10 dark:from-[#141322]/30 dark:via-transparent dark:to-white/5" />
        </div>

        {/* Profile Photo, Identity & Action Bar */}
        <div className="px-3 pb-3 sm:px-5 sm:pb-4">
          <div className="-mt-10 flex flex-col gap-3.5 sm:-mt-12 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
              {/* Large Circular Profile Photo */}
              <div className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-full w-full rounded-full object-cover shadow-lg ring-4 ring-white dark:ring-[#24223B]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-[#60A5FA] via-[#625CEB] to-[#8B5CF6] font-display text-xl font-bold text-white shadow-lg ring-4 ring-white sm:text-2xl dark:ring-[#24223B]">
                    {user.avatarInitials}
                  </div>
                )}
                <span
                  title="Active"
                  className="absolute right-1 bottom-1 h-3.5 w-3.5 rounded-full bg-[#20E370] ring-2 ring-white dark:ring-[#24223B]"
                />
                <label
                  htmlFor={`avatar-upload-${user.id}`}
                  title="Change profile photo"
                  className="absolute -right-1 top-0.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E5EAF2] bg-white text-slate-600 shadow-md transition-colors hover:border-[#7C5DFA] hover:text-[#7C5DFA] dark:border-[#353254] dark:bg-[#19182B] dark:text-[#F1F0F9]"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <input
                    id={`avatar-upload-${user.id}`}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="pb-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-lg font-bold tracking-tight text-[#172033] sm:text-xl dark:text-[#F1F0F9]">
                    {user.name}
                  </h2>
                  <StatusBadge label="Active" />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#7C5DFA] dark:text-[#A58EFF]">
                  <span>{roleLabel}</span>
                  {user.title && (
                    <>
                      <span className="text-slate-300 dark:text-[#353254]">•</span>
                      <span className="font-medium text-slate-600 dark:text-[#9A96B8]">
                        {user.title}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center sm:pb-0.5">
              <Button size="sm" onClick={openEditModal}>
                <Pencil className="h-3.5 w-3.5" />
                Edit Profile
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Column Information Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Personal Information */}
        <section className="dz-card rounded-2xl p-5 transition-all hover:border-[#7C5DFA]/40 hover:shadow-md">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7C5DFA]/10 text-[#7C5DFA] dark:bg-[#7C5DFA]/20 dark:text-[#A58EFF]">
              <User className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-[#172033] dark:text-[#F1F0F9]">
                Personal Information
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
                Identity &amp; account status
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="dz-elevated rounded-xl px-3.5 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
                Full Name
              </p>
              <p className="mt-0.5 text-xs font-semibold text-[#172033] dark:text-[#F1F0F9]">
                {user.name}
              </p>
            </div>
            <div className="dz-elevated rounded-xl px-3.5 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
                {roleMeta.idLabel}
              </p>
              <p className="mt-0.5 font-mono text-xs font-semibold text-[#172033] dark:text-[#F1F0F9]">
                {user.id}
              </p>
            </div>
            <div className="dz-elevated flex items-center justify-between rounded-xl px-3.5 py-2.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
                  Role &amp; Status
                </p>
                <p className="mt-0.5 text-xs font-semibold text-[#172033] dark:text-[#F1F0F9]">
                  {roleLabel}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:bg-[#20E370]/15 dark:text-[#20E370]">
                <CheckCircle2 className="h-3 w-3" />
                Active
              </span>
            </div>
          </div>
        </section>

        {/* Contact Details */}
        <section className="dz-card rounded-2xl p-5 transition-all hover:border-[#7C5DFA]/40 hover:shadow-md">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:bg-[#20E370]/15 dark:text-[#20E370]">
              <Phone className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-[#172033] dark:text-[#F1F0F9]">
                Contact Details
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
                Phone &amp; email reachability
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="dz-elevated flex items-center gap-3 rounded-xl px-3.5 py-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[#20E370]" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
                  Phone Number
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-[#172033] dark:text-[#F1F0F9]">
                  {user.phone || 'Not provided'}
                </p>
              </div>
            </div>
            <div className="dz-elevated flex items-center gap-3 rounded-xl px-3.5 py-2.5">
              <Mail className="h-4 w-4 shrink-0 text-[#7C5DFA] dark:text-[#A58EFF]" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
                  Email Address
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-[#172033] dark:text-[#F1F0F9]">
                  {user.email}
                </p>
              </div>
            </div>
            <div className="dz-elevated flex items-center gap-3 rounded-xl px-3.5 py-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-amber-500" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
                  Notifications
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-[#172033] dark:text-[#F1F0F9]">
                  {roleMeta.notifText}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Work Information */}
        <section className="dz-card rounded-2xl p-5 transition-all hover:border-[#7C5DFA]/40 hover:shadow-md">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:bg-[#F5B731]/15 dark:text-[#F5B731]">
              <Briefcase className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-[#172033] dark:text-[#F1F0F9]">
                Work Information
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-[#9A96B8]">
                Organization &amp; active scope
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="dz-elevated flex items-center gap-3 rounded-xl px-3.5 py-2.5">
              <Building2 className="h-4 w-4 shrink-0 text-[#7C5DFA] dark:text-[#A58EFF]" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
                  {roleMeta.orgLabel}
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-[#172033] dark:text-[#F1F0F9]">
                  {user.organization || '—'}
                </p>
              </div>
            </div>
            <div className="dz-elevated flex items-center gap-3 rounded-xl px-3.5 py-2.5">
              <Briefcase className="h-4 w-4 shrink-0 text-amber-500" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
                  Designation
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-[#172033] dark:text-[#F1F0F9]">
                  {user.title || roleLabel}
                </p>
              </div>
            </div>
            <div className="dz-elevated flex items-center justify-between rounded-xl px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-[#20E370]" />
                <span className="text-xs font-medium text-slate-600 dark:text-[#9A96B8]">
                  {roleMeta.metricLabel}
                </span>
              </div>
              <span className="tabular-nums font-display text-sm font-bold text-[#172033] dark:text-[#F1F0F9]">
                {roleMeta.metricValue}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={`Edit ${roleLabel} Profile`}
        subtitle="Update your personal, contact, and work details"
      >
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormInput
              id={`edit-name-${user.id}`}
              label="Full Name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
            <FormInput
              id={`edit-title-${user.id}`}
              label="Designation / Role Title"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormInput
              id={`edit-phone-${user.id}`}
              label="Phone Number"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            />
            <FormInput
              id={`edit-email-${user.id}`}
              label="Email Address"
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            />
          </div>
          <FormInput
            id={`edit-org-${user.id}`}
            label={roleMeta.orgLabel}
            value={form.organization}
            onChange={(e) => setForm((p) => ({ ...p, organization: e.target.value }))}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

