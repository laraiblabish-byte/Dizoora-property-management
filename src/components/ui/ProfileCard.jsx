import { useState } from 'react'
import { Building2, Mail, Pencil, Phone, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { useToast } from '../../context/useToast'
import { ROLE_LABELS } from '../../data/mockUsers'
import { StatusBadge } from '../StatusBadge'
import { Button } from './Button'
import { FormInput } from './FormInput'

export function ProfileCard({ user }) {
  const { updateProfile } = useAuth()
  const { showToast } = useToast()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [title, setTitle] = useState(user?.title || '')

  if (!user) return null

  const handleSave = (e) => {
    e.preventDefault()
    if (!name.trim()) {
      showToast('Full name is required.', 'error')
      return
    }
    updateProfile({ name: name.trim(), phone: phone.trim(), title: title.trim() })
    setEditing(false)
    showToast('Profile details updated.', 'success')
  }

  return (
    <div className="dz-card rounded-2xl p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#7C5DFA] font-display text-lg font-bold text-white">
            {user.avatarInitials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-base font-bold text-[#172033] dark:text-[#F1F0F9]">
                {user.name}
              </h3>
              <StatusBadge label="Active" />
            </div>
            <p className="text-xs font-medium text-[#7C5DFA] dark:text-[#20E370]">
              {ROLE_LABELS[user.role]} · {user.title}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5EAF2] bg-[#F5F7FB] px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-[#353254] dark:bg-[#2E2B4A] dark:text-[#F1F0F9]">
            <ShieldCheck className="h-4 w-4 text-[#20E370]" />
            <span>Role-Isolated Session</span>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setName(user.name)
              setPhone(user.phone)
              setTitle(user.title)
              setEditing((v) => !v)
            }}
          >
            <Pencil className="h-3.5 w-3.5" />
            {editing ? 'Cancel' : 'Edit Profile'}
          </Button>
        </div>
      </div>

      {editing ? (
        <form
          onSubmit={handleSave}
          className="mt-5 grid grid-cols-1 gap-3 border-t border-[#E5EAF2] pt-4 sm:grid-cols-3 dark:border-[#353254]"
        >
          <FormInput
            id="prof-name"
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <FormInput
            id="prof-title"
            label="Role Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <FormInput
            id="prof-phone"
            label="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <div className="flex justify-end sm:col-span-3">
            <Button type="submit" size="sm">
              Save Profile
            </Button>
          </div>
        </form>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#E5EAF2] pt-4 sm:grid-cols-3 dark:border-[#353254]">
          <div className="dz-elevated flex items-center gap-2.5 rounded-xl p-3">
            <Mail className="h-4 w-4 text-slate-400 dark:text-[#9A96B8]" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase text-slate-400 dark:text-[#9A96B8]">
                Email
              </p>
              <p className="truncate text-xs font-medium text-[#172033] dark:text-[#F1F0F9]">
                {user.email}
              </p>
            </div>
          </div>
          <div className="dz-elevated flex items-center gap-2.5 rounded-xl p-3">
            <Phone className="h-4 w-4 text-slate-400 dark:text-[#9A96B8]" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase text-slate-400 dark:text-[#9A96B8]">
                Phone
              </p>
              <p className="truncate text-xs font-medium text-[#172033] dark:text-[#F1F0F9]">
                {user.phone}
              </p>
            </div>
          </div>
          <div className="dz-elevated flex items-center gap-2.5 rounded-xl p-3">
            <Building2 className="h-4 w-4 text-slate-400 dark:text-[#9A96B8]" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase text-slate-400 dark:text-[#9A96B8]">
                Organization
              </p>
              <p className="truncate text-xs font-medium text-[#172033] dark:text-[#F1F0F9]">
                {user.organization}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
