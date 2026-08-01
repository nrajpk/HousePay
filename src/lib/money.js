// Money helpers. All arithmetic runs in integer minor units (fils/cents) so a
// split never loses or invents money to floating-point drift.

export const CURRENCIES = [
  { code: 'AED', label: 'UAE Dirham', locale: 'en-AE' },
  { code: 'USD', label: 'US Dollar', locale: 'en-US' },
  { code: 'EUR', label: 'Euro', locale: 'en-IE' },
  { code: 'GBP', label: 'British Pound', locale: 'en-GB' },
  { code: 'INR', label: 'Indian Rupee', locale: 'en-IN' },
  { code: 'SAR', label: 'Saudi Riyal', locale: 'en-SA' },
  { code: 'PKR', label: 'Pakistani Rupee', locale: 'en-PK' },
]

const LOCALES = Object.fromEntries(CURRENCIES.map((c) => [c.code, c.locale]))

export function toMinor(amount) {
  return Math.round(Number(amount) * 100)
}

export function toMajor(minor) {
  return minor / 100
}

/**
 * Format an amount. Fractional values keep two decimals so that split shares
 * visibly add up to the total; whole amounts stay clean.
 */
export function formatCurrency(amount, currency = 'AED') {
  const value = Number(amount)
  if (!Number.isFinite(value)) return formatCurrency(0, currency)
  const hasFraction = Math.abs(toMinor(value) % 100) > 0
  try {
    return new Intl.NumberFormat(LOCALES[currency] ?? 'en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: hasFraction ? 2 : 0,
      maximumFractionDigits: hasFraction ? 2 : 0,
    }).format(value)
  } catch {
    return `${currency} ${value.toFixed(hasFraction ? 2 : 0)}`
  }
}

/**
 * Divide a total into `count` shares that sum back to exactly the total.
 * The remainder lands on the earliest shares (AED 100 over 3 units gives
 * 33.34 / 33.33 / 33.33).
 */
export function splitEqually(total, count) {
  if (count <= 0) return []
  const totalMinor = toMinor(total)
  const base = Math.trunc(totalMinor / count)
  const remainder = totalMinor - base * count
  const sign = remainder < 0 ? -1 : 1
  return Array.from({ length: count }, (_, index) =>
    toMajor(base + (index < Math.abs(remainder) ? sign : 0)),
  )
}

/** Sum a list of split shares without floating-point drift. */
export function sumAmounts(values) {
  return toMajor(values.reduce((total, value) => total + toMinor(value || 0), 0))
}

/** Parse a user-entered amount. Returns null when not a usable positive number. */
export function parseAmount(input) {
  if (input === '' || input === null || input === undefined) return null
  const value = Number(input)
  if (!Number.isFinite(value) || value < 0) return null
  return toMajor(toMinor(value))
}
