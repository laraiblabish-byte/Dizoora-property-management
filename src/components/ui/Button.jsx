export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const variants = {
    primary:
      'bg-[#625CEB] text-white hover:bg-[#534DD9] shadow-sm shadow-[#625CEB]/25',
    secondary:
      'border border-[#E5EAF2] bg-white text-[#172033] hover:bg-slate-50 dark:border-[#354064] dark:bg-[#303B60] dark:text-[#E8ECF8] dark:hover:bg-[#3A4773]',
    ghost:
      'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-[#929DBB] dark:hover:bg-[#303B60] dark:hover:text-[#E8ECF8]',
    danger:
      'bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600 shadow-sm',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2.5 text-sm rounded-xl',
    lg: 'px-5 py-3 text-sm rounded-xl',
  }

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 ${
        variants[variant] || variants.primary
      } ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
