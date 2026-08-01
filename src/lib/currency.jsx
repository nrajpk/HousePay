import { createContext, useContext, useMemo } from 'react'
import { formatCurrency } from './money.js'

const CurrencyContext = createContext('AED')

export function CurrencyProvider({ currency, children }) {
  return <CurrencyContext.Provider value={currency}>{children}</CurrencyContext.Provider>
}

/** `format` is stable per currency, so it is safe in dependency arrays. */
export function useCurrency() {
  const currency = useContext(CurrencyContext)
  return useMemo(
    () => ({ currency, format: (amount) => formatCurrency(amount, currency) }),
    [currency],
  )
}
