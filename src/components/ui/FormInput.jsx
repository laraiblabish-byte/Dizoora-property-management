export function FormInput({ label, error, icon: Icon, className = '', id, ...props }) {
  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#E8ECF8]"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-[#929DBB]" />
        )}
        <input
          id={id}
          className={`w-full rounded-xl border bg-white py-2.5 pr-3.5 text-sm text-[#172033] transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:bg-[#101631] dark:text-[#E8ECF8] dark:placeholder:text-[#929DBB]/60 ${
            Icon ? 'pl-10' : 'pl-3.5'
          } ${
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-[#E5EAF2] focus:border-[#625CEB] focus:ring-[#625CEB]/20 dark:border-[#354064] dark:focus:border-[#625CEB]'
          }`}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>
      )}
    </div>
  )
}

export function FormSelect({ label, error, options = [], className = '', id, ...props }) {
  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#E8ECF8]"
        >
          {label}
        </label>
      )}
      <select
        id={id}
        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#172033] transition-colors focus:outline-none focus:ring-2 dark:bg-[#101631] dark:text-[#E8ECF8] ${
          error
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
            : 'border-[#E5EAF2] focus:border-[#625CEB] focus:ring-[#625CEB]/20 dark:border-[#354064] dark:focus:border-[#625CEB]'
        }`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>
      )}
    </div>
  )
}
