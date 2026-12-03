import { Inbox } from 'lucide-react'

export function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'Try adjusting your search or filter criteria.',
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E5EAF2] px-4 py-10 text-center dark:border-[#354064]">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-[#303B60] dark:text-[#929DBB]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-3 font-display text-sm font-bold text-[#172033] dark:text-[#E8ECF8]">
        {title}
      </h3>
      <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-[#929DBB]">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function LoadingState({ rows = 3 }) {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-14 animate-pulse rounded-xl bg-slate-200/70 dark:bg-[#303B60]"
        />
      ))}
    </div>
  )
}
