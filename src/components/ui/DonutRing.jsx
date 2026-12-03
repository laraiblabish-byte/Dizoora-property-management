/**
 * Multi-segment SVG Donut Ring matching the dark twilight analytics aesthetic.
 */
export function DonutRing({ centerValue = '83%', centerLabel = 'Occupied', segments = [] }) {
  const radius = 38
  const circumference = 2 * Math.PI * radius

  const computedSegments = segments.reduce((acc, seg) => {
    const startPct = acc.length > 0 ? acc[acc.length - 1].endPct : 0
    return [...acc, { ...seg, startPct, endPct: startPct + seg.pct }]
  }, [])

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative flex h-32 w-32 items-center justify-center">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            className="text-slate-200 dark:text-[#2E2B4A]"
          />
          {computedSegments.map((seg) => {
            const dashLength = (seg.pct / 100) * circumference
            const dashOffset = -(seg.startPct / 100) * circumference
            return (
              <circle
                key={seg.label}
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${Math.max(0, dashLength - 4)} ${circumference}`}
                strokeDashoffset={dashOffset}
              />
            )
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="tabular-nums font-display text-lg font-bold text-[#172033] dark:text-[#F1F0F9]">
            {centerValue}
          </span>
          <span className="text-[10px] font-medium text-slate-500 dark:text-[#9A96B8]">
            {centerLabel}
          </span>
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-2 text-[11px]">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: seg.color }}
            />
            <span className="truncate text-slate-600 dark:text-[#9A96B8]">
              {seg.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
