import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, Search } from 'lucide-react'

export function SearchableSelect({
  id,
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option...',
  searchPlaceholder = 'Search...',
  emptyMessage = 'No matches found',
  disabled = false,
  error,
  className = '',
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [menuStyle, setMenuStyle] = useState(null)
  const containerRef = useRef(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)

  const updatePosition = () => {
    if (!triggerRef.current) return
    const rect = triggerRef.current.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const openUpward = spaceBelow < 250 && rect.top > 250
    setMenuStyle({
      position: 'fixed',
      left: rect.left,
      width: rect.width,
      ...(openUpward
        ? { bottom: window.innerHeight - rect.top + 6 }
        : { top: rect.bottom + 6 }),
    })
  }

  useEffect(() => {
    if (!open) return undefined
    updatePosition()
    const handleClickOutside = (e) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target) &&
        (!menuRef.current || !menuRef.current.contains(e.target))
      ) {
        setOpen(false)
      }
    }
    const handleReposition = () => updatePosition()
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('resize', handleReposition)
    window.addEventListener('scroll', handleReposition, true)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('resize', handleReposition)
      window.removeEventListener('scroll', handleReposition, true)
    }
  }, [open])

  const selectedOption = options.find((o) => o.value === value)

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.sublabel || '').toLowerCase().includes(q)
    )
  }, [options, query])

  const dropdownMenu =
    open && menuStyle
      ? createPortal(
          <div
            ref={menuRef}
            style={menuStyle}
            className="dz-card dz-scale-in z-[9999] rounded-xl p-2 shadow-2xl"
          >
            <div className="relative mb-2">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                autoFocus
                className="w-full rounded-lg border border-[#E5EAF2] bg-[#F5F7FB] py-1.5 pr-2.5 pl-8 text-xs text-[#172033] placeholder:text-slate-400 focus:border-[#7C5DFA] focus:outline-none dark:border-[#353254] dark:bg-[#1A182B] dark:text-[#F1F0F9]"
              />
            </div>

            <div className="max-h-52 overflow-y-auto">
              {filteredOptions.length === 0 ? (
                <p className="px-3 py-3 text-center text-xs text-slate-500 dark:text-[#9A96B8]">
                  {options.length === 0 ? emptyMessage : 'No matches found'}
                </p>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = opt.value === value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        onChange(opt.value)
                        setOpen(false)
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                        isSelected
                          ? 'bg-[#7C5DFA]/15 font-semibold text-[#7C5DFA] dark:text-[#A58EFF]'
                          : 'text-[#172033] hover:bg-slate-100 dark:text-[#F1F0F9] dark:hover:bg-[#2E2B4A]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate">{opt.label}</p>
                        {opt.sublabel && (
                          <p className="truncate text-[10px] text-slate-500 dark:text-[#9A96B8]">
                            {opt.sublabel}
                          </p>
                        )}
                      </div>
                      {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  )
                })
              )}
            </div>
          </div>,
          document.body
        )
      : null

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#E8ECF8]"
        >
          {label}
        </label>
      )}

      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-expanded={open}
        onClick={() => {
          if (!disabled) {
            if (!open) updatePosition()
            setOpen((prev) => !prev)
            setQuery('')
          }
        }}
        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-left text-sm text-[#172033] transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#101631] dark:text-[#E8ECF8] ${
          error
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
            : 'border-[#E5EAF2] focus:border-[#7C5DFA] focus:ring-[#7C5DFA]/20 dark:border-[#353254] dark:focus:border-[#7C5DFA]'
        }`}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
            open ? 'rotate-180 text-[#7C5DFA]' : ''
          }`}
        />
      </button>

      {dropdownMenu}

      {error && <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>}
    </div>
  )
}

