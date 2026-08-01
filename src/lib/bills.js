import { calculateNextDueDate, isOverdue, getDaysDifference } from './dates.js'
import { createId } from './constants.js'

export const DUE_SOON_DAYS = 5

export const isActive = (bill) => bill.status === 'unpaid' || bill.status === 'partially_paid'

export const isPaid = (bill) => bill.status === 'paid'

export function isLate(bill) {
  return !isPaid(bill) && isOverdue(bill.dueDate)
}

export function isDueSoon(bill) {
  if (isPaid(bill)) return false
  const days = getDaysDifference(bill.dueDate)
  return days >= 0 && days <= DUE_SOON_DAYS
}

export function needsAttention(bill) {
  return isLate(bill) || isDueSoon(bill)
}

export function byDueDate(a, b) {
  if (a.dueDate === b.dueDate) return a.name.localeCompare(b.name)
  return a.dueDate < b.dueDate ? -1 : 1
}

/** The share of a bill that is still owed, accounting for settled splits. */
export function outstandingAmount(bill) {
  if (isPaid(bill)) return 0
  if (!bill.isSplit || bill.splits.length === 0) return bill.amount
  return bill.splits
    .filter((split) => split.status !== 'paid')
    .reduce((total, split) => total + split.amount, 0)
}

/**
 * The next cycle of a recurring bill, or null when it does not recur.
 * Splits reset to unpaid; the id is fresh so the paid record stays in history.
 */
export function createNextCycle(bill) {
  const nextDueDate = calculateNextDueDate(bill.dueDate, bill.frequency)
  if (!nextDueDate) return null
  return {
    ...bill,
    id: createId('b'),
    dueDate: nextDueDate,
    status: 'unpaid',
    paidAt: null,
    splits: bill.splits.map((split) => ({ ...split, status: 'unpaid' })),
  }
}
