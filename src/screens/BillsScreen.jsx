import { useState } from 'react'
import { Plus, FileText } from 'lucide-react'
import { TopBar } from '../components/ui.jsx'
import { BillListItem } from '../components/BillListItem.jsx'

export function BillsScreen({ upcomingBills, paidBills, propertyName, onAddBill, onOpenBill }) {
  const [filter, setFilter] = useState('upcoming')
  const bills = filter === 'upcoming' ? upcomingBills : paidBills

  const tabClass = (value) =>
    `flex-1 py-2 text-sm font-semibold rounded-lg transition-colors focus-ring ${
      filter === value ? 'bg-white text-gray-900 shadow-card' : 'text-gray-500 hover:text-gray-700'
    }`

  return (
    <div className="animate-in fade-in duration-200 min-h-full flex flex-col">
      <TopBar
        title="All bills"
        rightAction={
          <button
            type="button"
            onClick={onAddBill}
            aria-label="Add a bill"
            className="bg-brand-600 text-white p-2 rounded-full shadow-card transition-colors hover:bg-brand-700 focus-ring"
          >
            <Plus size={20} aria-hidden="true" />
          </button>
        }
      />
      <div className="px-6 pb-6 flex-1 flex flex-col">
        <div className="flex bg-gray-200/60 p-1 rounded-xl mt-4 mb-6 shrink-0" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'upcoming'}
            className={tabClass('upcoming')}
            onClick={() => setFilter('upcoming')}
          >
            Upcoming ({upcomingBills.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'paid'}
            className={tabClass('paid')}
            onClick={() => setFilter('paid')}
          >
            Paid ({paidBills.length})
          </button>
        </div>

        {bills.length > 0 ? (
          <ul className="space-y-3 flex-1 list-none">
            {bills.map((bill) => (
              <li key={bill.id}>
                <BillListItem
                  bill={bill}
                  propertyName={propertyName(bill.propertyId)}
                  onSelect={onOpenBill}
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center pt-10">
            <FileText size={48} className="mb-4 text-gray-300" aria-hidden="true" />
            <p className="font-semibold text-gray-700">No {filter} bills</p>
            <p className="text-sm text-gray-500 max-w-[220px] mx-auto mt-2">
              {filter === 'upcoming'
                ? 'All clear. You have no pending bills to track.'
                : 'Payments you mark as paid will appear here.'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
