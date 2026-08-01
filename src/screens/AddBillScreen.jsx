import { useEffect, useMemo, useState } from 'react'
import { TopBar, Field, PrimaryButton, inputClass, selectClass } from '../components/ui.jsx'
import { BILL_CATEGORIES, FREQUENCIES } from '../lib/constants.js'
import { toISODate, startOfToday } from '../lib/dates.js'
import { splitEqually, sumAmounts, parseAmount, toMinor } from '../lib/money.js'
import { useCurrency } from '../lib/currency.jsx'

export function AddBillScreen({ properties, subProperties, onBack, onSubmit, onError }) {
  const { currency, format } = useCurrency()
  const [form, setForm] = useState({
    name: '',
    amount: '',
    propertyId: properties[0]?.id ?? '',
    category: 'electricity',
    dueDate: toISODate(startOfToday()),
    frequency: 'monthly',
    isSplit: false,
    splitType: 'equal',
  })
  const [customSplits, setCustomSplits] = useState({})

  const update = (patch) => setForm((current) => ({ ...current, ...patch }))

  const units = useMemo(
    () => subProperties.filter((sub) => sub.propertyId === form.propertyId),
    [subProperties, form.propertyId],
  )
  const unitKey = units.map((unit) => unit.id).join('|')

  // Reset custom amounts whenever the set of units changes, so stale entries
  // from a previously selected property can never leak into a new split.
  useEffect(() => {
    setCustomSplits(Object.fromEntries(units.map((unit) => [unit.id, ''])))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unitKey])

  const total = parseAmount(form.amount)
  const equalShares = total !== null && units.length > 0 ? splitEqually(total, units.length) : []
  const customTotal = sumAmounts(units.map((unit) => customSplits[unit.id]))
  const remaining = total === null ? null : total - customTotal

  const handleSubmit = (event) => {
    event.preventDefault()

    if (total === null || total <= 0) {
      onError('Enter an amount greater than zero.')
      return
    }

    let splits = []
    const splitting = form.isSplit && units.length > 0

    if (splitting) {
      if (form.splitType === 'equal') {
        const shares = splitEqually(total, units.length)
        splits = units.map((unit, index) => ({
          subPropertyId: unit.id,
          amount: shares[index],
          status: 'unpaid',
        }))
      } else {
        // Compared in minor units so 0.1 + 0.2 never fails a valid split.
        if (toMinor(customTotal) !== toMinor(total)) {
          onError(`Splits add up to ${format(customTotal)}, but the bill is ${format(total)}.`)
          return
        }
        splits = units.map((unit) => ({
          subPropertyId: unit.id,
          amount: parseAmount(customSplits[unit.id]) ?? 0,
          status: 'unpaid',
        }))
      }
    }

    onSubmit({
      name: form.name.trim(),
      amount: total,
      propertyId: form.propertyId,
      category: form.category,
      dueDate: form.dueDate,
      frequency: form.frequency,
      isSplit: splitting,
      splitType: form.splitType,
      status: 'unpaid',
      paidAt: null,
      splits,
    })
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-200 bg-gray-50 min-h-full">
      <TopBar title="Add new bill" onBack={onBack} />
      <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
        <div className="bg-white p-5 rounded-sheet border border-gray-100 shadow-card space-y-5">
          <Field label="Bill name" htmlFor="bill-name">
            <input
              id="bill-name"
              required
              maxLength={60}
              type="text"
              placeholder="e.g. DEWA electricity"
              className={inputClass}
              value={form.name}
              onChange={(event) => update({ name: event.target.value })}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label={`Amount (${currency})`} htmlFor="bill-amount">
              <input
                id="bill-amount"
                required
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                className={inputClass}
                value={form.amount}
                onChange={(event) => update({ amount: event.target.value })}
              />
            </Field>
            <Field label="Category" htmlFor="bill-category">
              <select
                id="bill-category"
                className={selectClass}
                value={form.category}
                onChange={(event) => update({ category: event.target.value })}
              >
                {BILL_CATEGORIES.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="First due date" htmlFor="bill-due">
              <input
                id="bill-due"
                required
                type="date"
                className={`${inputClass} text-sm`}
                value={form.dueDate}
                onChange={(event) => update({ dueDate: event.target.value })}
              />
            </Field>
            <Field label="Repeat" htmlFor="bill-frequency">
              <select
                id="bill-frequency"
                className={`${selectClass} text-sm normal-case`}
                value={form.frequency}
                onChange={(event) => update({ frequency: event.target.value })}
              >
                {FREQUENCIES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </div>

        <div className="bg-white p-5 rounded-sheet border border-gray-100 shadow-card space-y-5">
          <Field label="Link to property" htmlFor="bill-property">
            <select
              id="bill-property"
              className={selectClass}
              value={form.propertyId}
              onChange={(event) => update({ propertyId: event.target.value, isSplit: false })}
            >
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.name}
                </option>
              ))}
            </select>
          </Field>

          {units.length > 0 && (
            <div className="bg-brand-50/60 border border-brand-100 rounded-card p-4">
              <div className="flex items-center justify-between gap-3 mb-1">
                <label htmlFor="bill-split" className="font-semibold text-brand-900 text-sm cursor-pointer">
                  Split across sub-properties?
                </label>
                <span className="relative inline-flex items-center shrink-0">
                  <input
                    id="bill-split"
                    type="checkbox"
                    className="sr-only peer"
                    checked={form.isSplit}
                    onChange={(event) => update({ isSplit: event.target.checked })}
                  />
                  <label
                    htmlFor="bill-split"
                    aria-hidden="true"
                    className="w-11 h-6 bg-gray-300 rounded-full transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:border-gray-300 after:rounded-full after:h-5 after:w-5 after:transition-transform after:duration-200 after:ease-spring peer-checked:bg-brand-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500 peer-focus-visible:ring-offset-2 cursor-pointer"
                  />
                </span>
              </div>
              <p className="text-xs text-brand-700">{units.length} units available</p>

              {form.isSplit && (
                <div className="pt-3 border-t border-brand-100 mt-3 space-y-3 animate-in fade-in slide-in-from-top-1 duration-200">
                  <select
                    aria-label="Split type"
                    className="w-full bg-white border border-brand-200 rounded-xl px-4 py-2.5 text-sm font-medium transition-shadow focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={form.splitType}
                    onChange={(event) => update({ splitType: event.target.value })}
                  >
                    <option value="equal">Equal split</option>
                    <option value="custom">Custom amount split</option>
                  </select>

                  {form.splitType === 'equal' && total !== null && total > 0 && (
                    <ul className="bg-white p-3 rounded-xl border border-brand-100 space-y-1.5 list-none">
                      {units.map((unit, index) => (
                        <li key={unit.id} className="flex justify-between gap-3 text-sm">
                          <span className="text-gray-600 truncate">{unit.name}</span>
                          <span className="font-semibold text-gray-900 shrink-0">
                            {format(equalShares[index])}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {form.splitType === 'custom' && (
                    <div className="space-y-2 bg-white p-3 rounded-xl border border-brand-100">
                      {units.map((unit) => (
                        <div key={unit.id} className="flex items-center justify-between gap-3">
                          <label
                            htmlFor={`split-${unit.id}`}
                            className="text-sm font-medium text-gray-700 flex-1 truncate"
                          >
                            {unit.name}
                          </label>
                          <div className="relative w-28 shrink-0">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-semibold pointer-events-none">
                              {currency}
                            </span>
                            <input
                              id={`split-${unit.id}`}
                              type="number"
                              inputMode="decimal"
                              step="0.01"
                              min="0"
                              placeholder="0.00"
                              className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-11 pr-2 py-2 text-sm font-medium transition-shadow focus:outline-none focus:ring-2 focus:ring-brand-500"
                              value={customSplits[unit.id] ?? ''}
                              onChange={(event) =>
                                setCustomSplits((current) => ({
                                  ...current,
                                  [unit.id]: event.target.value,
                                }))
                              }
                            />
                          </div>
                        </div>
                      ))}
                      {remaining !== null && (
                        <p
                          className={`text-xs font-semibold pt-2 border-t border-gray-100 text-right ${
                            toMinor(remaining) === 0
                              ? 'text-emerald-600'
                              : 'text-orange-600'
                          }`}
                        >
                          {toMinor(remaining) === 0
                            ? 'Splits match the bill total'
                            : toMinor(remaining) > 0
                              ? `${format(remaining)} left to allocate`
                              : `${format(Math.abs(remaining))} over the total`}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="pt-2 pb-8">
          <PrimaryButton type="submit">Save bill</PrimaryButton>
        </div>
      </form>
    </div>
  )
}
