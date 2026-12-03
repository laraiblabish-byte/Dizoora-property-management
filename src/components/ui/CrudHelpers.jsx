import { useState } from 'react'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import { Modal } from './Modal'
import { Button } from './Button'
import { FormInput, FormSelect } from './FormInput'
import { SearchableSelect } from './SearchableSelect'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function RowActions({ onView, onEdit, onDelete }) {
  return (
    <div
      className="inline-flex items-center justify-end gap-1"
      onClick={(e) => e.stopPropagation()}
    >
      {onView && (
        <button
          type="button"
          onClick={onView}
          aria-label="View details"
          title="View"
          className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#7C5DFA] dark:text-[#9A96B8] dark:hover:bg-[#303B60] dark:hover:text-[#20E370]"
        >
          <Eye className="h-3.5 w-3.5" />
        </button>
      )}
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label="Edit record"
          title="Edit"
          className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#7C5DFA] dark:text-[#9A96B8] dark:hover:bg-[#303B60] dark:hover:text-[#A58EFF]"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label="Delete record"
          title="Delete"
          className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-[#9A96B8] dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}

export function ViewDetailsModal({ open, onClose, title, subtitle, details = [], extraContent }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title || 'Record Details'}
      subtitle={subtitle}
      footer={
        <Button variant="secondary" size="sm" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {details.map((item) => (
            <div key={item.label} className="dz-elevated rounded-xl p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
                {item.label}
              </p>
              <div className="mt-1 text-xs font-semibold text-[#172033] dark:text-[#F1F0F9]">
                {item.value ?? '—'}
              </div>
            </div>
          ))}
        </div>
        {extraContent}
      </div>
    </Modal>
  )
}

function CrudFormInner({
  fields,
  initialValues,
  onSubmit,
  onClose,
  submitLabel,
  onFieldChange,
}) {
  const [values, setValues] = useState(() => {
    const base = {}
    fields.forEach((f) => {
      if (f.type === 'multi-select') {
        base[f.name] = Array.isArray(initialValues?.[f.name])
          ? initialValues[f.name]
          : Array.isArray(f.defaultValue)
            ? f.defaultValue
            : []
      } else {
        base[f.name] =
          initialValues?.[f.name] !== undefined
            ? String(initialValues[f.name])
            : f.defaultValue ?? ''
      }
    })
    return base
  })
  const [errors, setErrors] = useState({})

  const handleFieldUpdate = (name, nextVal) => {
    setValues((prev) => {
      const updated = { ...prev, [name]: nextVal }
      return onFieldChange ? onFieldChange(name, nextVal, updated) : updated
    })
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const validate = () => {
    const nextErrors = {}
    fields.forEach((f) => {
      if (f.type === 'multi-select') {
        const arr = Array.isArray(values[f.name]) ? values[f.name] : []
        if (f.required && arr.length === 0) {
          nextErrors[f.name] = `Select at least one ${f.label.toLowerCase()}.`
        }
        return
      }
      const val = String(values[f.name] ?? '').trim()
      if (f.required && !val) {
        nextErrors[f.name] = `${f.label} is required.`
      } else if (f.type === 'email' && val && !EMAIL_REGEX.test(val)) {
        nextErrors[f.name] = 'Enter a valid email address.'
      } else if (f.type === 'number' && val !== '' && Number(val) < 0) {
        nextErrors[f.name] = `${f.label} must be 0 or greater.`
      }
    })
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    onSubmit(values)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      {fields.map((field) => {
        const resolvedOptions = field.getOptions
          ? field.getOptions(values)
          : field.options || []

        if (field.type === 'multi-select') {
          const selected = Array.isArray(values[field.name]) ? values[field.name] : []
          return (
            <div key={field.name} className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#172033] dark:text-[#F1F0F9]">
                {field.label}
                {field.required && <span className="ml-0.5 text-rose-500">*</span>}
              </label>
              <div className="max-h-36 space-y-1 overflow-y-auto rounded-xl border border-[#E5EAF2] bg-[#F7F9FC] p-2 dark:border-[#353254] dark:bg-[#19182B]">
                {resolvedOptions.length === 0 ? (
                  <p className="px-2 py-1 text-xs text-slate-400">No options available</p>
                ) : (
                  resolvedOptions.map((opt) => {
                    const checked = selected.includes(opt.value)
                    return (
                      <label
                        key={opt.value}
                        className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs transition-colors hover:bg-white dark:hover:bg-[#24223B]"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const next = checked
                              ? selected.filter((v) => v !== opt.value)
                              : [...selected, opt.value]
                            handleFieldUpdate(field.name, next)
                          }}
                          className="h-3.5 w-3.5 rounded border-slate-300 text-[#7C5DFA] focus:ring-[#7C5DFA]"
                        />
                        <span className="font-medium text-[#172033] dark:text-[#F1F0F9]">
                          {opt.label}
                        </span>
                        {opt.sublabel && (
                          <span className="ml-auto text-[11px] text-slate-400 dark:text-[#9A96B8]">
                            {opt.sublabel}
                          </span>
                        )}
                      </label>
                    )
                  })
                )}
              </div>
              {errors[field.name] && (
                <p className="text-[11px] font-medium text-rose-500">{errors[field.name]}</p>
              )}
            </div>
          )
        }

        if (field.type === 'searchable-select') {
          return (
            <SearchableSelect
              key={field.name}
              id={`crud-${field.name}`}
              label={field.label}
              value={values[field.name]}
              options={resolvedOptions}
              placeholder={field.placeholder}
              searchPlaceholder={field.searchPlaceholder}
              emptyMessage={field.emptyMessage}
              error={errors[field.name]}
              onChange={(val) => handleFieldUpdate(field.name, val)}
            />
          )
        }

        if (field.type === 'select') {
          return (
            <FormSelect
              key={field.name}
              id={`crud-${field.name}`}
              label={field.label}
              value={values[field.name]}
              error={errors[field.name]}
              onChange={(e) => handleFieldUpdate(field.name, e.target.value)}
              options={resolvedOptions}
            />
          )
        }

        return (
          <FormInput
            key={field.name}
            id={`crud-${field.name}`}
            type={field.type || 'text'}
            label={field.label}
            placeholder={field.placeholder || ''}
            value={values[field.name]}
            readOnly={field.readOnly}
            error={errors[field.name]}
            onChange={(e) => handleFieldUpdate(field.name, e.target.value)}
          />
        )
      })}

      <div className="flex justify-end gap-2 pt-3">
        <Button variant="secondary" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" size="sm">
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}

export function CrudFormModal({
  open,
  onClose,
  title,
  subtitle,
  fields = [],
  initialValues = null,
  submitLabel = 'Save',
  onSubmit,
  onFieldChange,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} subtitle={subtitle}>
      {open && (
        <CrudFormInner
          key={initialValues?.id || 'new'}
          fields={fields}
          initialValues={initialValues}
          onSubmit={onSubmit}
          onClose={onClose}
          submitLabel={submitLabel}
          onFieldChange={onFieldChange}
        />
      )}
    </Modal>
  )
}
