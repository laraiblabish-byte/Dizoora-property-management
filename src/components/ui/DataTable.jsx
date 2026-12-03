import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { EmptyState } from './States'

/**
 * Responsive enterprise table with column sorting and pagination.
 * Renders a clean table on md+ screens and adapts to compact stacked cards on mobile.
 */
export function DataTable({
  columns = [],
  data = [],
  keyField = 'id',
  onRowClick,
  emptyTitle,
  emptyDescription,
  pageSize = 6,
}) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' })
  const [page, setPage] = useState(1)

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data
    const copy = [...data]
    copy.sort((a, b) => {
      const aVal = a[sortConfig.key]
      const bVal = b[sortConfig.key]
      if (aVal === bVal) return 0
      if (aVal === undefined || aVal === null) return 1
      if (bVal === undefined || bVal === null) return -1
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal
      }
      const cmp = String(aVal).localeCompare(String(bVal), undefined, { numeric: true })
      return sortConfig.direction === 'asc' ? cmp : -cmp
    })
    return copy
  }, [data, sortConfig])

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const startIdx = (safePage - 1) * pageSize
  const paginatedData = sortedData.slice(startIdx, startIdx + pageSize)

  const handleSort = (key) => {
    setPage(1)
    setSortConfig((prev) => {
      if (prev.key !== key) return { key, direction: 'asc' }
      if (prev.direction === 'asc') return { key, direction: 'desc' }
      return { key: null, direction: 'asc' }
    })
  }

  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle || 'No matching items'}
        description={emptyDescription || 'Try clearing your search or filter.'}
      />
    )
  }

  return (
    <div className="space-y-3">
      {/* Desktop / Tablet Table */}
      <div className="hidden overflow-x-auto rounded-xl border border-[#E5EAF2] md:block dark:border-[#353254]">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#E5EAF2] bg-[#F5F7FB] text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-[#353254] dark:bg-[#2E2B4A] dark:text-[#9A96B8]">
              {columns.map((col) => {
                const isSortable = col.key !== 'actions' && col.key !== 'dispatch' && col.sortable !== false
                const isSorted = sortConfig.key === col.key
                return (
                  <th
                    key={col.key}
                    className={`px-4 py-3 ${col.align === 'right' ? 'text-right' : ''}`}
                  >
                    {isSortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        className={`inline-flex items-center gap-1 font-semibold uppercase tracking-wider hover:text-[#172033] dark:hover:text-[#F1F0F9] ${
                          col.align === 'right' ? 'flex-row-reverse' : ''
                        }`}
                      >
                        <span>{col.label}</span>
                        {isSorted ? (
                          sortConfig.direction === 'asc' ? (
                            <ArrowUp className="h-3 w-3 text-[#7C5DFA]" />
                          ) : (
                            <ArrowDown className="h-3 w-3 text-[#7C5DFA]" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-40" />
                        )}
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAF2] dark:divide-[#353254]">
            {paginatedData.map((row) => (
              <tr
                key={row[keyField]}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`transition-colors ${
                  onRowClick
                    ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-[#2E2B4A]/70'
                    : 'hover:bg-slate-50/60 dark:hover:bg-[#2E2B4A]/45'
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 text-[#172033] dark:text-[#F1F0F9] ${
                      col.align === 'right' ? 'text-right' : ''
                    }`}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Card View */}
      <div className="space-y-2.5 md:hidden">
        {paginatedData.map((row) => (
          <div
            key={row[keyField]}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={`dz-elevated rounded-xl p-3 ${
              onRowClick ? 'cursor-pointer active:scale-[0.99]' : ''
            }`}
          >
            <div className="space-y-1.5">
              {columns.map((col) => (
                <div
                  key={col.key}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-medium text-slate-500 dark:text-[#9A96B8]">
                    {col.label}
                  </span>
                  <div className="text-right font-medium text-[#172033] dark:text-[#F1F0F9]">
                    {col.render ? col.render(row) : row[col.key]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Bar */}
      {sortedData.length > pageSize && (
        <div className="flex items-center justify-between pt-1 text-xs text-slate-500 dark:text-[#9A96B8]">
          <span className="tabular-nums">
            Showing {startIdx + 1}–{Math.min(startIdx + pageSize, sortedData.length)} of{' '}
            {sortedData.length}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
              className="rounded-lg border border-[#E5EAF2] p-1.5 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-[#353254] dark:hover:bg-[#2E2B4A]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="tabular-nums px-2 font-semibold text-[#172033] dark:text-[#F1F0F9]">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
              className="rounded-lg border border-[#E5EAF2] p-1.5 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-[#353254] dark:hover:bg-[#2E2B4A]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
