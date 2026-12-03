export const FOURTH_DUE_CATEGORIES = ['Water', 'Electricity', 'Gas', 'Cleaning']

export function formatDueDate(date) {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

export function getFourthOfMonthDueDate(targetYm) {
  if (typeof targetYm === 'string' && /^\d{4}-\d{2}$/.test(targetYm)) {
    const [yearStr, monthStr] = targetYm.split('-')
    return formatDueDate(new Date(Number(yearStr), Number(monthStr) - 1, 4))
  }
  const now = targetYm instanceof Date ? targetYm : new Date()
  return formatDueDate(new Date(now.getFullYear(), now.getMonth(), 4))
}

export function formatRecurringDueDate(sourceDueDate, targetYm, category) {
  const [yearStr, monthStr] = String(targetYm || '').split('-')
  const year = Number(yearStr)
  const monthIdx = Number(monthStr) - 1
  if (!year || Number.isNaN(monthIdx) || monthIdx < 0 || monthIdx > 11) {
    return sourceDueDate || getFourthOfMonthDueDate()
  }
  if (FOURTH_DUE_CATEGORIES.includes(category)) {
    return formatDueDate(new Date(year, monthIdx, 4))
  }
  const parsed = new Date(sourceDueDate)
  const day = Number.isNaN(parsed.getTime()) ? 4 : parsed.getDate()
  const maxDay = new Date(year, monthIdx + 1, 0).getDate()
  return formatDueDate(new Date(year, monthIdx, Math.min(day, maxDay)))
}

export function resolveBillStatus(bill, referenceDate = new Date()) {
  if (!bill) return 'Pending'
  if (bill.status === 'Paid') return 'Paid'
  const parsed = new Date(bill.dueDate)
  if (!Number.isNaN(parsed.getTime())) {
    const dueEnd = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 23, 59, 59, 999)
    if (referenceDate.getTime() > dueEnd.getTime()) {
      return 'Overdue'
    }
  }
  return bill.status || 'Pending'
}
