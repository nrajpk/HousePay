import { CheckCircle2 } from 'lucide-react'
import { CategoryIcon } from './ui.jsx'
import { formatDate, getDaysDifference } from '../lib/dates.js'
import { isLate, isDueSoon } from '../lib/bills.js'
import { useCurrency } from '../lib/currency.jsx'

export function BillListItem({ bill, propertyName, onSelect }) {
  const { format } = useCurrency()
  const days = getDaysDifference(bill.dueDate)
  const late = isLate(bill)
  const dueSoon = isDueSoon(bill)

  const iconTone = bill.status === 'paid' ? 'bg-gray-50' : late ? 'bg-red-50' : dueSoon ? 'bg-orange-50' : 'bg-brand-50'

  let status
  if (bill.status === 'paid') {
    status = (
      <span className="text-xs font-medium text-emerald-600 flex items-center justify-end gap-1 mt-1">
        <CheckCircle2 size={12} aria-hidden="true" /> Paid
      </span>
    )
  } else if (bill.status === 'partially_paid') {
    status = <span className="text-xs font-medium text-brand-600 mt-1 block">Partly paid</span>
  } else if (late) {
    status = (
      <span className="text-xs font-medium text-red-600 mt-1 block">
        Overdue by {Math.abs(days)}d
      </span>
    )
  } else if (dueSoon) {
    status = (
      <span className="text-xs font-medium text-orange-600 mt-1 block">
        {days === 0 ? 'Due today' : `Due in ${days}d`}
      </span>
    )
  } else {
    status = <span className="text-xs font-medium text-gray-500 mt-1 block">{formatDate(bill.dueDate)}</span>
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(bill)}
      className="w-full text-left flex items-center justify-between gap-3 p-4 bg-white rounded-card border border-gray-100 shadow-card transition-all duration-200 ease-spring hover:border-brand-200 hover:shadow-lift active:scale-[0.98] focus-ring"
    >
      <span className="flex items-center gap-4 min-w-0">
        <span className={`p-3 rounded-card shrink-0 ${iconTone}`}>
          <CategoryIcon category={bill.category} />
        </span>
        <span className="min-w-0">
          <span className="block font-semibold text-gray-900 truncate">{bill.name}</span>
          <span className="block text-sm text-gray-500 truncate">{propertyName}</span>
        </span>
      </span>
      <span className="text-right shrink-0">
        <span className="block font-bold text-gray-900">{format(bill.amount)}</span>
        {status}
      </span>
    </button>
  )
}
