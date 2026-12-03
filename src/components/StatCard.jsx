const SPARKLINE_COLORS = {
  blue: { stroke: '#7C5DFA', fill: 'rgba(124, 93, 250, 0.16)' },
  teal: { stroke: '#20E370', fill: 'rgba(32, 227, 112, 0.14)' },
  emerald: { stroke: '#20E370', fill: 'rgba(32, 227, 112, 0.14)' },
  amber: { stroke: '#F5B731', fill: 'rgba(245, 183, 49, 0.16)' },
  rose: { stroke: '#E84393', fill: 'rgba(232, 67, 147, 0.16)' },
  slate: { stroke: '#9A96B8', fill: 'rgba(154, 150, 184, 0.12)' },
}

export function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'blue',
  compact = false,
  showSparkline = true,
}) {
  const toneStyles = {
    blue: 'bg-[#7C5DFA]/12 text-[#7C5DFA] ring-[#7C5DFA]/25 dark:bg-[#7C5DFA]/20 dark:text-[#A58EFF] dark:ring-[#7C5DFA]/35',
    teal: 'bg-emerald-50 text-emerald-600 ring-emerald-200/80 dark:bg-[#20E370]/15 dark:text-[#20E370] dark:ring-[#20E370]/30',
    emerald:
      'bg-emerald-50 text-emerald-600 ring-emerald-200/80 dark:bg-[#20E370]/15 dark:text-[#20E370] dark:ring-[#20E370]/30',
    amber:
      'bg-amber-50 text-amber-600 ring-amber-200/80 dark:bg-[#F5B731]/15 dark:text-[#F5B731] dark:ring-[#F5B731]/30',
    rose: 'bg-rose-50 text-rose-600 ring-rose-200/80 dark:bg-[#E84393]/15 dark:text-[#F472B6] dark:ring-[#E84393]/30',
    slate:
      'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-[#2E2B4A] dark:text-[#9A96B8] dark:ring-[#353254]',
  }

  const spark = SPARKLINE_COLORS[tone] || SPARKLINE_COLORS.blue

  return (
    <div
      className={`dz-card group relative overflow-hidden rounded-2xl hover:border-[#7C5DFA]/50 dark:hover:border-[#7C5DFA]/60 ${
        compact ? 'p-3.5' : 'p-4'
      }`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <p className="truncate text-xs font-medium text-slate-500 dark:text-[#9A96B8]">
          {label}
        </p>
        {Icon && (
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ring-1 ${
              toneStyles[tone] || toneStyles.blue
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
          </div>
        )}
      </div>

      {showSparkline && (
        <div className="my-2 h-8 w-full overflow-hidden">
          <svg
            viewBox="0 0 120 32"
            preserveAspectRatio="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            <path
              d="M0 24 C 15 10, 28 26, 44 16 C 58 7, 72 24, 88 12 C 100 4, 110 18, 120 10 L 120 32 L 0 32 Z"
              fill={spark.fill}
            />
            <path
              d="M0 24 C 15 10, 28 26, 44 16 C 58 7, 72 24, 88 12 C 100 4, 110 18, 120 10"
              fill="none"
              stroke={spark.stroke}
              strokeWidth="2"
              strokeLinecap="round"
              className="dz-spark-line"
            />
          </svg>
        </div>
      )}

      <p className="tabular-nums font-display text-lg font-bold tracking-tight text-[#172033] sm:text-xl dark:text-[#F1F0F9]">
        {value}
      </p>

      {subtext && (
        <p className="mt-1 truncate text-[11px] font-medium text-slate-500 dark:text-[#9A96B8]">
          {subtext}
        </p>
      )}
    </div>
  )
}
