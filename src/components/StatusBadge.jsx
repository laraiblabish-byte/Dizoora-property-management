const BADGE_VARIANTS = {
  Occupied:
    'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/30',
  Completed:
    'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/30',
  Paid:
    'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/30',
  Good:
    'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/30',
  Active:
    'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/30',
  'Ready to Lease':
    'bg-[#625CEB]/10 text-[#625CEB] ring-[#625CEB]/25 dark:bg-[#625CEB]/20 dark:text-[#9D98F7] dark:ring-[#625CEB]/35',
  Scheduled:
    'bg-[#625CEB]/10 text-[#625CEB] ring-[#625CEB]/25 dark:bg-[#625CEB]/20 dark:text-[#9D98F7] dark:ring-[#625CEB]/35',
  'In Progress':
    'bg-[#20BFAF]/10 text-[#0D9488] ring-[#20BFAF]/25 dark:bg-[#20BFAF]/20 dark:text-[#20BFAF] dark:ring-[#20BFAF]/35',
  'Partially Paid':
    'bg-blue-50 text-blue-700 ring-blue-200 dark:bg-[#7C5DFA]/20 dark:text-[#A58EFF] dark:ring-[#7C5DFA]/35',
  Unpaid:
    'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/30',
  Pending:
    'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/30',
  'Due Soon':
    'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/30',
  '1 Vacant':
    'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/30',
  Attention:
    'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/30',
  High:
    'bg-orange-50 text-orange-700 ring-orange-200 dark:bg-orange-500/15 dark:text-orange-400 dark:ring-orange-500/30',
  Urgent:
    'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:ring-rose-500/30',
  Vacant:
    'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:ring-rose-500/30',
  Overdue:
    'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:ring-rose-500/30',
  Normal:
    'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-[#303B60] dark:text-[#E8ECF8] dark:ring-[#354064]',
  Low:
    'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-[#303B60] dark:text-[#929DBB] dark:ring-[#354064]',
  Tax:
    'bg-[#625CEB]/10 text-[#625CEB] ring-[#625CEB]/25 dark:bg-[#625CEB]/20 dark:text-[#9D98F7] dark:ring-[#625CEB]/35',
  Compliance:
    'bg-[#20BFAF]/10 text-[#0D9488] ring-[#20BFAF]/25 dark:bg-[#20BFAF]/20 dark:text-[#20BFAF] dark:ring-[#20BFAF]/35',
  Utility:
    'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-[#303B60] dark:text-[#E8ECF8] dark:ring-[#354064]',
}

export function StatusBadge({ label, className = '' }) {
  const variant =
    BADGE_VARIANTS[label] ||
    'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-[#303B60] dark:text-[#E8ECF8] dark:ring-[#354064]'

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${variant} ${className}`}
    >
      {label}
    </span>
  )
}
