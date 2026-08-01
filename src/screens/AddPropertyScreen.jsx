import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { TopBar, Field, PrimaryButton, inputClass, selectClass } from '../components/ui.jsx'
import { PROPERTY_TYPES, createId } from '../lib/constants.js'

export function AddPropertyScreen({ onBack, onSubmit }) {
  const [name, setName] = useState('')
  const [type, setType] = useState('apartment')
  const [subs, setSubs] = useState([])

  const addSub = () => setSubs((current) => [...current, { key: createId('tmp'), name: '' }])
  const removeSub = (key) => setSubs((current) => current.filter((sub) => sub.key !== key))
  const renameSub = (key, value) =>
    setSubs((current) => current.map((sub) => (sub.key === key ? { ...sub, name: value } : sub)))

  const handleSubmit = (event) => {
    event.preventDefault()
    // Blank rows are dropped rather than blocking submit: adding a row and
    // changing your mind should not be an error state.
    const validSubs = subs
      .map((sub) => ({ name: sub.name.trim() }))
      .filter((sub) => sub.name !== '')
    onSubmit({ name: name.trim(), type }, validSubs)
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-200 bg-gray-50 min-h-full">
      <TopBar title="New property" onBack={onBack} />
      <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
        <div className="bg-white p-5 rounded-sheet border border-gray-100 shadow-card space-y-5">
          <Field label="Property name" htmlFor="property-name">
            <input
              id="property-name"
              required
              maxLength={60}
              type="text"
              placeholder="e.g. Al Nahda Complex"
              className={inputClass}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Field>
          <Field label="Property type" htmlFor="property-type">
            <select
              id="property-type"
              className={selectClass}
              value={type}
              onChange={(event) => setType(event.target.value)}
            >
              {PROPERTY_TYPES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="bg-white p-5 rounded-sheet border border-gray-100 shadow-card">
          <div className="flex justify-between items-center gap-3 mb-4">
            <div>
              <h2 className="font-bold text-gray-900">Sub-properties</h2>
              <p className="text-xs text-gray-500">Add individual units or apartments</p>
            </div>
            <button
              type="button"
              onClick={addSub}
              aria-label="Add a sub-property"
              className="text-brand-600 bg-brand-50 p-2 rounded-full shrink-0 transition-colors hover:bg-brand-100 focus-ring"
            >
              <Plus size={20} aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-3">
            {subs.length === 0 && (
              <p className="text-sm text-gray-400 bg-gray-50 p-3 rounded-xl border border-dashed border-gray-200 text-center">
                No sub-properties added
              </p>
            )}
            {subs.map((sub, index) => (
              <div
                key={sub.key}
                className="flex items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-200"
              >
                <input
                  type="text"
                  maxLength={60}
                  aria-label={`Sub-property ${index + 1} name`}
                  placeholder={`Unit ${index + 1} name (e.g. Apt 101)`}
                  className={`${inputClass} text-sm flex-1`}
                  value={sub.name}
                  onChange={(event) => renameSub(sub.key, event.target.value)}
                />
                <button
                  type="button"
                  onClick={() => removeSub(sub.key)}
                  aria-label={`Remove sub-property ${index + 1}`}
                  className="p-3 text-red-400 rounded-xl shrink-0 transition-colors hover:text-red-600 hover:bg-red-50 focus-ring"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2 pb-8">
          <PrimaryButton type="submit">Create property</PrimaryButton>
        </div>
      </form>
    </div>
  )
}
