import { useState } from 'react'
import { formatPKR } from '../../utils/currency'

/**
 * Interactive pill-track bar chart inspired by dark twilight analytics.
 */
export function IncomeChart({ data = [], primaryLabel = 'Collected', secondaryLabel = 'Expected' }) {
  const [hoveredIdx, setHoveredIdx] = useState(null)

  const maxVal = Math.max(
    ...data.map((d) => Math.max(d.value, d.secondary || 0)),
    1
  )

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 font-medium text-slate-600 dark:text-[#F1F0F9]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#20E370] shadow-[0_0_8px_rgba(32,227,112,0.5)]" />
            {primaryLabel}
          </span>
          {data.some((d) => d.secondary) && (
            <span className="flex items-center gap-1.5 font-medium text-slate-500 dark:text-[#9A96B8]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#7C5DFA]" />
              {secondaryLabel}
            </span>
          )}
        </div>
        {hoveredIdx !== null && data[hoveredIdx] && (
          <span className="tabular-nums rounded-lg bg-[#2E2B4A] px-2.5 py-1 text-[11px] font-semibold text-[#20E370] dark:border dark:border-[#353254]">
            {data[hoveredIdx].label}: {formatPKR(data[hoveredIdx].value)}
          </span>
        )}
      </div>

      <div className="grid grid-cols-6 items-end gap-2.5 pt-3 sm:gap-3.5">
        {data.map((item, idx) => {
          const primaryPct = Math.max(16, Math.round((item.value / maxVal) * 100))
          const isHovered = hoveredIdx === idx

          return (
            <div
              key={item.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="group flex flex-col items-center gap-2"
            >
              <div className="relative flex h-36 w-4 items-end justify-center overflow-hidden rounded-full bg-slate-200/80 p-0.5 sm:w-5 dark:bg-[#2E2B4A]">
                <div
                  className={`w-full rounded-full transition-all duration-200 ${
                    isHovered
                      ? 'bg-[#36F284] shadow-[0_0_14px_rgba(32,227,112,0.55)]'
                      : 'bg-[#20E370] shadow-[0_0_10px_rgba(32,227,112,0.3)]'
                  }`}
                  style={{ height: `${primaryPct}%` }}
                  title={`${primaryLabel}: ${formatPKR(item.value)}`}
                />
              </div>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-[#9A96B8]">
                {item.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
