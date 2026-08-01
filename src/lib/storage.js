import { useCallback, useEffect, useRef, useState } from 'react'
import { STORAGE_KEYS } from './constants.js'

/**
 * localStorage-backed state.
 *
 * Reads are validated through `sanitize` because the stored JSON is user-
 * editable and survives every deploy: one malformed record would otherwise
 * crash the whole app on boot. Writes are skipped on the first render so a
 * failed read never overwrites recoverable data.
 */
export function usePersistentState(key, initialValue, sanitize = (value) => value) {
  const [state, setState] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key)
      if (raw === null) return initialValue
      return sanitize(JSON.parse(raw))
    } catch (error) {
      console.warn(`HousePay: could not read "${key}" from localStorage`, error)
      return initialValue
    }
  })

  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    try {
      window.localStorage.setItem(key, JSON.stringify(state))
    } catch (error) {
      // Quota exceeded, or Safari private mode. The session keeps working.
      console.warn(`HousePay: could not write "${key}" to localStorage`, error)
    }
  }, [key, state])

  return [state, setState]
}

const isObject = (value) => typeof value === 'object' && value !== null

const asArray = (value) => (Array.isArray(value) ? value : [])

const asString = (value, fallback = '') =>
  typeof value === 'string' && value.trim() !== '' ? value : fallback

const asNumber = (value, fallback = 0) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export function sanitizeProperties(value) {
  return asArray(value)
    .filter(isObject)
    .filter((property) => asString(property.id) !== '')
    .map((property) => ({
      id: property.id,
      name: asString(property.name, 'Untitled property'),
      type: asString(property.type, 'other'),
    }))
}

export function sanitizeSubProperties(value) {
  return asArray(value)
    .filter(isObject)
    .filter((sub) => asString(sub.id) !== '' && asString(sub.propertyId) !== '')
    .map((sub) => ({
      id: sub.id,
      propertyId: sub.propertyId,
      name: asString(sub.name, 'Untitled unit'),
    }))
}

const VALID_STATUSES = new Set(['unpaid', 'partially_paid', 'paid'])

export function sanitizeBills(value) {
  return asArray(value)
    .filter(isObject)
    .filter((bill) => asString(bill.id) !== '' && asString(bill.propertyId) !== '')
    .map((bill) => {
      const splits = asArray(bill.splits)
        .filter(isObject)
        .filter((split) => asString(split.subPropertyId) !== '')
        .map((split) => ({
          subPropertyId: split.subPropertyId,
          amount: asNumber(split.amount, 0),
          status: split.status === 'paid' ? 'paid' : 'unpaid',
        }))

      return {
        id: bill.id,
        propertyId: bill.propertyId,
        name: asString(bill.name, 'Untitled bill'),
        amount: asNumber(bill.amount, 0),
        category: asString(bill.category, 'other'),
        dueDate: asString(bill.dueDate),
        frequency: asString(bill.frequency, 'once'),
        // isSplit must agree with the split list, or the detail screen renders
        // a split section with nothing in it.
        isSplit: Boolean(bill.isSplit) && splits.length > 0,
        splitType: bill.splitType === 'custom' ? 'custom' : 'equal',
        status: VALID_STATUSES.has(bill.status) ? bill.status : 'unpaid',
        paidAt: asString(bill.paidAt) || null,
        splits,
      }
    })
    .filter((bill) => bill.dueDate !== '')
}

export const DEFAULT_SETTINGS = { currency: 'AED' }

export function sanitizeSettings(value) {
  if (!isObject(value)) return DEFAULT_SETTINGS
  return { currency: asString(value.currency, DEFAULT_SETTINGS.currency) }
}

/** Everything HousePay owns, for the Settings export. */
export function exportData() {
  return {
    app: 'housepay',
    version: 1,
    exportedAt: new Date().toISOString(),
    properties: sanitizeProperties(readKey(STORAGE_KEYS.properties)),
    subProperties: sanitizeSubProperties(readKey(STORAGE_KEYS.subProperties)),
    bills: sanitizeBills(readKey(STORAGE_KEYS.bills)),
    settings: sanitizeSettings(readKey(STORAGE_KEYS.settings)),
  }
}

function readKey(key) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw === null ? null : JSON.parse(raw)
  } catch {
    return null
  }
}

/** Validate an imported backup. Throws with a readable message when unusable. */
export function parseImport(text) {
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('That file is not valid JSON.')
  }
  if (!isObject(parsed) || parsed.app !== 'housepay') {
    throw new Error('That file is not a HousePay backup.')
  }
  return {
    properties: sanitizeProperties(parsed.properties),
    subProperties: sanitizeSubProperties(parsed.subProperties),
    bills: sanitizeBills(parsed.bills),
    settings: sanitizeSettings(parsed.settings),
  }
}
