import { Building2, Calendar, CheckCircle2, Check, SplitSquareHorizontal, Trash2, RefreshCw } from 'lucide-react'
import { Badge, CategoryIcon, TopBar } from '../components/ui.jsx'
import { formatDate, calculateNextDueDate } from '../lib/dates.js'
import { frequencyLabel } from '../lib/constants.js'
import { isLate, outstandingAmount } from '../lib/bills.js'
import { useCurrency } from '../lib/currency.jsx'

export function BillDetailScreen({
  bill,
  propertyName,
  subPropertyName,
  onBack,
  onDelete,
  onPayFull,
  onPaySplit,
}) {
  const { format } = useCurrency()
  const late = isLate(bill)
  const outstanding = outstandingAmount(bill)
  const nextDueDate = calculateNextDueDate(bill.dueDate, bill.frequency)
  const settledSplits = bill.splits.filter((split) => split.status === 'paid').length

  const statusBadge =
    bill.status === 'paid'
      ? { variant: 'success', label: 'Paid' }
      : bill.status === 'partially_paid'
        ? { variant: 'primary', label: 'Partly paid' }
        : late
          ? { variant: 'danger', label: 'Overdue' }
          : { variant: 'warning', label: 'Pending' }

  const accent =
    bill.status === 'paid' ? 'bg-emerald-500' : late ? 'bg-red-500' : 'bg-brand-500'

  return (
    <div className="animate-in fade-in slide-in-from-right-2 duration-200 bg-gray-50 min-h-full flex flex-col">
      <TopBar
        title="Bill details"
        onBack={onBack}
        rightAction={
          <button
            type="button"
            onClick={() => onDelete(bill.id)}
            aria-label="Delete this bill"
            className="p-2 text-red-500 rounded-full transition-colors hover:bg-red-50 focus-ring"
          >
            <Trash2 size={20} aria-hidden="true" />
          </button>
        }
      />

      <div className="px-6 pb-8 flex-1">
        <div className="bg-white rounded-sheet p-8 mt-4 shadow-card border border-gray-100 text-center relative overflow-hidden">
          <div className={`absolute top-0 inset-x-0 h-2 ${accent}`} aria-hidden="true" />

          <div className="w-16 h-16 bg-gray-50 rounded-card flex items-center justify-center mx-auto mb-4">
            <CategoryIcon category={bill.category} size={28} />
          </div>
          <h2 className="text-gray-500 font-medium mb-1">{bill.name}</h2>
          <p className="text-4xl font-extrabold text-gray-900 mb-1">{format(bill.amount)}</p>
          {bill.isSplit && outstanding > 0 && outstanding !== bill.amount && (
            <p className="text-sm font-semibold text-brand-600 mb-3">
              {format(outstanding)} still outstanding
            </p>
          )}

          <div className="flex justify-center flex-wrap gap-2 mt-4 mb-6">
            <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
            <Badge variant="default">{frequencyLabel(bill.frequency)}</Badge>
            <Badge variant="default">{bill.category}</Badge>
          </div>

          <dl className="bg-gray-50 rounded-card p-4 text-left flex flex-col gap-3">
            <div className="flex justify-between items-center gap-3">
              <dt className="text-sm text-gray-500">Property</dt>
              <dd className="text-sm font-semibold text-gray-900 flex items-center gap-1.5 min-w-0">
                <Building2 size={14} className="text-gray-400 shrink-0" aria-hidden="true" />
                <span className="truncate">{propertyName}</span>
              </dd>
            </div>
            <div className="flex justify-between items-center gap-3">
              <dt className="text-sm text-gray-500">Due date</dt>
              <dd className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
                <Calendar size={14} className="text-gray-400 shrink-0" aria-hidden="true" />
                {formatDate(bill.dueDate)}
              </dd>
            </div>
            {nextDueDate && bill.status !== 'paid' && (
              <div className="flex justify-between items-center gap-3">
                <dt className="text-sm text-gray-500">Next cycle</dt>
                <dd className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
                  <RefreshCw size={14} className="text-gray-400 shrink-0" aria-hidden="true" />
                  {formatDate(nextDueDate)}
                </dd>
              </div>
            )}
          </dl>
        </div>

        {bill.isSplit && (
          <section className="mt-8">
            <h3 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
              <SplitSquareHorizontal size={20} className="text-brand-600" aria-hidden="true" />
              Sub-property splits
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              {settledSplits} of {bill.splits.length} settled
            </p>
            <ul className="space-y-3 list-none">
              {bill.splits.map((split) => {
                const paid = split.status === 'paid'
                return (
                  <li
                    key={split.subPropertyId}
                    className="bg-white p-4 rounded-card border border-gray-100 flex items-center justify-between gap-3 shadow-card"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 truncate">
                        {subPropertyName(split.subPropertyId)}
                      </p>
                      <p className="text-sm text-gray-500">{format(split.amount)}</p>
                    </div>
                    {paid ? (
                      <span className="flex items-center gap-1 text-emerald-600 text-sm font-bold bg-emerald-50 px-3 py-1.5 rounded-full shrink-0">
                        <CheckCircle2 size={16} aria-hidden="true" /> Paid
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onPaySplit(bill.id, split.subPropertyId)}
                        className="bg-gray-900 text-white text-sm font-semibold px-4 py-2 rounded-xl shrink-0 transition-all duration-200 ease-spring hover:bg-gray-800 active:scale-95 focus-ring"
                      >
                        Mark paid
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        )}
      </div>

      {bill.status !== 'paid' && (
        <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 pt-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-bar">
          <button
            type="button"
            onClick={() => onPayFull(bill.id)}
            className="w-full bg-brand-600 text-white font-bold text-lg py-4 rounded-card shadow-lg transition-all duration-200 ease-spring hover:bg-brand-700 active:scale-[0.98] flex justify-center items-center gap-2 focus-ring"
          >
            <Check size={24} aria-hidden="true" /> Mark whole bill as paid
          </button>
          <p className="text-center text-xs text-gray-400 mt-3">
            {nextDueDate
              ? `Records payment and schedules the next cycle for ${formatDate(nextDueDate)}.`
              : 'Records this payment. This bill does not repeat.'}
          </p>
        </div>
      )}
    </div>
  )
}
