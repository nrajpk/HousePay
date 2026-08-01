// Date helpers.
//
// Every date in HousePay is a calendar day ("2026-03-14"), never an instant.
// `new Date('2026-03-14')` parses as UTC midnight, which lands on the previous
// day for anyone west of Greenwich, so all parsing goes through parseDate and
// all serialising through toISODate. Neither touches UTC.

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})/

/** Parse a calendar day into a local Date at midnight. Returns null if invalid. */
export function parseDate(value) {
  if (!value) return null
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value
  const match = ISO_DAY.exec(String(value))
  if (match) {
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    return Number.isNaN(date.getTime()) ? null : date
  }
  const fallback = new Date(value)
  return Number.isNaN(fallback.getTime()) ? null : fallback
}

/** Serialise a Date to "YYYY-MM-DD" using local calendar fields. */
export function toISODate(date) {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Today at local midnight. */
export function startOfToday() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

/**
 * Add months, clamping to the end of the target month.
 * Jan 31 + 1 month is Feb 28 (or 29), not Mar 3 as native setMonth would give.
 */
export function addMonths(date, months) {
  const day = date.getDate()
  const shifted = new Date(date.getFullYear(), date.getMonth() + months, 1)
  const lastDay = new Date(shifted.getFullYear(), shifted.getMonth() + 1, 0).getDate()
  shifted.setDate(Math.min(day, lastDay))
  return shifted
}

export const FREQUENCY_MONTHS = {
  monthly: 1,
  bimonthly: 2,
  quarterly: 3,
  'half-yearly': 6,
  yearly: 12,
}

export function isRecurring(frequency) {
  return Object.prototype.hasOwnProperty.call(FREQUENCY_MONTHS, frequency)
}

/** Next due date for a recurring bill, or null for one-time bills. */
export function calculateNextDueDate(dateString, frequency) {
  const date = parseDate(dateString)
  if (!date || !isRecurring(frequency)) return null
  return toISODate(addMonths(date, FREQUENCY_MONTHS[frequency]))
}

/** Whole days until the due date. Negative means overdue. */
export function getDaysDifference(dateString) {
  const dueDate = parseDate(dateString)
  if (!dueDate) return 0
  const due = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate())
  return Math.round((due - startOfToday()) / 86400000)
}

export function isOverdue(dateString) {
  const dueDate = parseDate(dateString)
  if (!dueDate) return false
  return getDaysDifference(dateString) < 0
}

export function formatDate(dateString) {
  const date = parseDate(dateString)
  if (!date) return ''
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

/** True when the due date falls inside the current calendar month. */
export function isThisMonth(dateString) {
  const date = parseDate(dateString)
  if (!date) return false
  const today = startOfToday()
  return date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth()
}
