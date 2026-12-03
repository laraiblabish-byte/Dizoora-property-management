import { Search } from 'lucide-react'

export function SearchFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  activeFilter,
  onFilterChange,
  dropdownOptions,
  dropdownValue,
  onDropdownChange,
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative flex-1 sm:max-w-xs">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-[#929DBB]" />
        <input
          type="search"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full rounded-xl border border-[#E5EAF2] bg-white py-2 pr-3 pl-9 text-xs text-[#172033] placeholder:text-slate-400 focus:border-[#625CEB] focus:outline-none focus:ring-2 focus:ring-[#625CEB]/20 dark:border-[#354064] dark:bg-[#101631] dark:text-[#E8ECF8] dark:placeholder:text-[#929DBB]/60 dark:focus:border-[#625CEB]"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {filters.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E5EAF2] bg-[#F5F7FB] p-1 dark:border-[#354064] dark:bg-[#101631]">
            {filters.map((f) => {
              const active = activeFilter === f.value
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => onFilterChange(f.value)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#625CEB] text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-[#929DBB] dark:hover:text-[#E8ECF8]'
                  }`}
                >
                  {f.label}
                </button>
              )
            })}
          </div>
        )}

        {dropdownOptions && (
          <select
            value={dropdownValue}
            onChange={(e) => onDropdownChange(e.target.value)}
            aria-label="Filter option"
            className="rounded-xl border border-[#E5EAF2] bg-white px-3 py-1.5 text-xs font-medium text-[#172033] focus:border-[#625CEB] focus:outline-none dark:border-[#354064] dark:bg-[#101631] dark:text-[#E8ECF8]"
          >
            {dropdownOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  )
}
