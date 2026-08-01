export const BILL_CATEGORIES = [
  'electricity',
  'water',
  'internet',
  'maintenance',
  'rent',
  'gas',
  'other',
]

export const PROPERTY_TYPES = ['apartment', 'villa', 'building', 'office', 'shop', 'land', 'other']

export const FREQUENCIES = [
  { value: 'once', label: 'One-time' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'bimonthly', label: 'Every 2 months' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'half-yearly', label: 'Half-yearly' },
  { value: 'yearly', label: 'Yearly' },
]

const FREQUENCY_LABELS = Object.fromEntries(FREQUENCIES.map((f) => [f.value, f.label]))

export function frequencyLabel(value) {
  return FREQUENCY_LABELS[value] ?? 'One-time'
}

export const STORAGE_KEYS = {
  properties: 'housepay_properties',
  subProperties: 'housepay_subproperties',
  bills: 'housepay_bills',
  settings: 'housepay_settings',
}

let counter = 0

/** Collision-free id. Date.now() alone repeats inside a single tick. */
export function createId(prefix) {
  const uuid =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10)
  counter += 1
  return `${prefix}_${Date.now().toString(36)}_${counter}_${uuid}`
}
