import { Building2, Trash2 } from 'lucide-react'
import { EmptyState, TopBar } from '../components/ui.jsx'
import { useCurrency } from '../lib/currency.jsx'

export function PropertiesScreen({ properties, subProperties, activeBills, onAdd, onDelete }) {
  const { format } = useCurrency()

  return (
    <div className="animate-in fade-in duration-200 min-h-full flex flex-col">
      <TopBar
        title="Properties"
        rightAction={
          <button
            type="button"
            onClick={onAdd}
            className="text-brand-600 font-semibold text-sm bg-brand-50 px-4 py-2 rounded-full transition-colors hover:bg-brand-100 focus-ring"
          >
            + Add
          </button>
        }
      />
      <div className="px-6 py-4 pb-8 space-y-4 flex-1">
        {properties.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No properties added"
            message="You need a property before you can assign bills to it."
            actionText="Add your first property"
            onAction={onAdd}
          />
        ) : (
          properties.map((property) => {
            const bills = activeBills.filter((bill) => bill.propertyId === property.id)
            const totalDue = bills.reduce((sum, bill) => sum + bill.amount, 0)
            const units = subProperties.filter((sub) => sub.propertyId === property.id)

            return (
              <article
                key={property.id}
                className="bg-white rounded-sheet p-5 border border-gray-100 shadow-card relative"
              >
                <button
                  type="button"
                  onClick={() => onDelete(property.id)}
                  aria-label={`Delete ${property.name}`}
                  className="absolute top-4 right-4 p-2 text-gray-500 rounded-full transition-colors hover:text-red-600 hover:bg-red-50 focus-ring"
                >
                  <Trash2 size={18} aria-hidden="true" />
                </button>

                <div className="flex items-center gap-3 mb-5 pr-10">
                  <div className="w-12 h-12 bg-brand-50 rounded-card flex items-center justify-center text-brand-600 shrink-0">
                    <Building2 size={24} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-bold text-gray-900 text-lg truncate">{property.name}</h2>
                    <p className="text-sm text-gray-500 capitalize">{property.type}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-card p-3 border border-gray-100">
                    <p className="text-xs text-gray-500 font-medium mb-1">Active bills</p>
                    <p className="font-bold text-gray-900">{bills.length}</p>
                  </div>
                  <div
                    className={`rounded-card p-3 border ${
                      totalDue > 0 ? 'bg-red-50/60 border-red-100' : 'bg-gray-50 border-gray-100'
                    }`}
                  >
                    <p
                      className={`text-xs font-medium mb-1 ${
                        totalDue > 0 ? 'text-red-500' : 'text-gray-500'
                      }`}
                    >
                      Total due
                    </p>
                    <p className={`font-bold ${totalDue > 0 ? 'text-red-700' : 'text-gray-900'}`}>
                      {format(totalDue)}
                    </p>
                  </div>
                </div>

                {units.length > 0 && (
                  <div className="border-t border-gray-100 pt-3 mt-4">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                      Sub-properties ({units.length})
                    </p>
                    <ul className="flex flex-wrap gap-2 list-none">
                      {units.map((unit) => (
                        <li
                          key={unit.id}
                          className="text-xs font-medium bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg border border-gray-200"
                        >
                          {unit.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            )
          })
        )}
      </div>
    </div>
  )
}
