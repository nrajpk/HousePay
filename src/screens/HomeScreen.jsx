import { Building2, Receipt, CheckCircle2, Plus } from 'lucide-react'
import { Badge, CategoryIcon, EmptyState } from '../components/ui.jsx'
import { BillListItem } from '../components/BillListItem.jsx'
import { getDaysDifference } from '../lib/dates.js'
import { isLate } from '../lib/bills.js'
import { useCurrency } from '../lib/currency.jsx'

export function HomeScreen({
  properties,
  activeBills,
  urgentBills,
  laterBills,
  totalOutstanding,
  dueThisMonth,
  propertyName,
  onAddProperty,
  onAddBill,
  onOpenBill,
}) {
  const { format } = useCurrency()
  const hasProperties = properties.length > 0

  return (
    <div className="animate-in fade-in duration-300">
      <div className="px-6 pt-8 pb-7 bg-brand-600 rounded-b-[40px] shadow-lg">
        <div className="flex justify-between items-center mb-8">
          <div
            className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-bold backdrop-blur-sm border border-white/30"
            aria-hidden="true"
          >
            ME
          </div>
          {hasProperties && (
            <button
              type="button"
              onClick={onAddBill}
              aria-label="Add a bill"
              className="flex items-center gap-1.5 text-white text-sm font-semibold bg-white/20 border border-white/30 backdrop-blur-sm pl-3 pr-4 py-2 rounded-full transition-colors hover:bg-white/30 focus-ring-light"
            >
              <Plus size={16} aria-hidden="true" /> Bill
            </button>
          )}
        </div>
        <p className="text-brand-100 font-medium mb-1">Total outstanding</p>
        <p className="text-4xl font-extrabold text-white tracking-tight">
          {format(totalOutstanding)}
        </p>
        <p className="text-brand-100/90 text-sm mt-2">
          {activeBills.length === 0
            ? 'Nothing pending right now'
            : `${format(dueThisMonth)} of it is due this month`}
        </p>
      </div>

      <div className="px-6 py-6">
        {!hasProperties ? (
          <EmptyState
            icon={Building2}
            title="Welcome to HousePay"
            message="Get started by adding your first property or apartment."
            actionText="Add property"
            onAction={onAddProperty}
          />
        ) : activeBills.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No bills to track"
            message="You have properties set up. Add a bill to start tracking payments."
            actionText="Add bill"
            onAction={onAddBill}
          />
        ) : (
          <>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Action needed</h2>

            {urgentBills.length === 0 ? (
              <div className="bg-white p-6 rounded-sheet border border-gray-100 text-center shadow-card">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="text-emerald-600" size={24} aria-hidden="true" />
                </div>
                <p className="font-semibold text-gray-900">All caught up</p>
                <p className="text-sm text-gray-500">No bills are overdue or due soon.</p>
              </div>
            ) : (
              <ul className="flex gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar -mx-6 px-6 list-none">
                {urgentBills.map((bill) => {
                  const days = getDaysDifference(bill.dueDate)
                  const late = isLate(bill)
                  return (
                    <li key={bill.id} className="snap-center shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenBill(bill)}
                        className="w-[240px] text-left bg-white p-5 rounded-sheet shadow-card border border-gray-100 transition-all duration-200 ease-spring hover:border-brand-200 hover:shadow-lift active:scale-[0.97] focus-ring"
                      >
                        <span className="flex justify-between items-start mb-4">
                          <span
                            className={`p-2.5 rounded-xl ${late ? 'bg-red-50' : 'bg-orange-50'}`}
                          >
                            <CategoryIcon category={bill.category} />
                          </span>
                          <Badge variant={late ? 'danger' : 'warning'}>
                            {late
                              ? `${Math.abs(days)}d overdue`
                              : days === 0
                                ? 'Due today'
                                : `${days}d left`}
                          </Badge>
                        </span>
                        <span className="block text-sm text-gray-500 font-medium mb-1 truncate">
                          {propertyName(bill.propertyId)}
                        </span>
                        <span className="block font-bold text-gray-900 truncate mb-3">
                          {bill.name}
                        </span>
                        <span className="block text-xl font-extrabold text-gray-900">
                          {format(bill.amount)}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}

            {laterBills.length > 0 && (
              <>
                <h2 className="text-lg font-bold text-gray-900 mt-8 mb-4">Upcoming payments</h2>
                <ul className="space-y-3 list-none">
                  {laterBills.slice(0, 5).map((bill) => (
                    <li key={bill.id}>
                      <BillListItem
                        bill={bill}
                        propertyName={propertyName(bill.propertyId)}
                        onSelect={onOpenBill}
                      />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
