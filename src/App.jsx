import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Home, Building2, Receipt, Settings } from 'lucide-react'

import { ConfirmModal } from './components/ConfirmModal.jsx'
import { Toast } from './components/Toast.jsx'
import { HomeScreen } from './screens/HomeScreen.jsx'
import { BillsScreen } from './screens/BillsScreen.jsx'
import { BillDetailScreen } from './screens/BillDetailScreen.jsx'
import { AddBillScreen } from './screens/AddBillScreen.jsx'
import { AddPropertyScreen } from './screens/AddPropertyScreen.jsx'
import { PropertiesScreen } from './screens/PropertiesScreen.jsx'

import { CurrencyProvider } from './lib/currency.jsx'
import { STORAGE_KEYS, createId } from './lib/constants.js'
import {
  usePersistentState,
  sanitizeBills,
  sanitizeProperties,
  sanitizeSubProperties,
  sanitizeSettings,
  DEFAULT_SETTINGS,
} from './lib/storage.js'
import {
  isActive,
  isPaid,
  byDueDate,
  needsAttention,
  outstandingAmount,
  createNextCycle,
} from './lib/bills.js'
import { isThisMonth } from './lib/dates.js'
import { SettingsScreen } from './screens/SettingsScreen.jsx'

const TABS = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'bills', label: 'Bills', Icon: Receipt },
  { id: 'properties', label: 'Properties', Icon: Building2 },
  { id: 'settings', label: 'Settings', Icon: Settings },
]

export default function App() {
  const [properties, setProperties] = usePersistentState(
    STORAGE_KEYS.properties,
    [],
    sanitizeProperties,
  )
  const [subProperties, setSubProperties] = usePersistentState(
    STORAGE_KEYS.subProperties,
    [],
    sanitizeSubProperties,
  )
  const [bills, setBills] = usePersistentState(STORAGE_KEYS.bills, [], sanitizeBills)
  const [settings, setSettings] = usePersistentState(
    STORAGE_KEYS.settings,
    DEFAULT_SETTINGS,
    sanitizeSettings,
  )

  const [activeTab, setActiveTab] = useState('home')
  const [navStack, setNavStack] = useState([])
  const [toast, setToast] = useState(null)
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false })

  const toastTimer = useRef(null)
  const scrollRef = useRef(null)

  const showToast = useCallback((message, tone = 'success') => {
    // A fresh id restarts the entrance animation when toasts follow each other.
    setToast({ id: createId('t'), message, tone })
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 3200)
  }, [])

  const showError = useCallback((message) => showToast(message, 'error'), [showToast])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const pushScreen = useCallback(
    (screen, params = {}) => setNavStack((stack) => [...stack, { screen, params }]),
    [],
  )
  const popScreen = useCallback(() => setNavStack((stack) => stack.slice(0, -1)), [])
  const changeTab = useCallback((tab) => {
    setActiveTab(tab)
    setNavStack([])
  }, [])

  const currentView = navStack.length > 0 ? navStack[navStack.length - 1] : { screen: activeTab, params: {} }

  // Each screen starts at the top rather than inheriting the previous scroll.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [currentView.screen, currentView.params.billId])

  const askConfirm = useCallback((options) => {
    setConfirmDialog({
      isOpen: true,
      ...options,
      onConfirm: () => {
        setConfirmDialog({ isOpen: false })
        options.onConfirm()
      },
      onCancel: () => setConfirmDialog({ isOpen: false }),
    })
  }, [])

  // --- Derived data -------------------------------------------------------

  const activeBills = useMemo(() => bills.filter(isActive).sort(byDueDate), [bills])
  const paidBills = useMemo(() => bills.filter(isPaid).sort(byDueDate).reverse(), [bills])
  const urgentBills = useMemo(() => activeBills.filter(needsAttention), [activeBills])
  const laterBills = useMemo(() => activeBills.filter((bill) => !needsAttention(bill)), [activeBills])

  // Outstanding, not face value: a bill with two of three splits settled
  // should not still count for its full amount.
  const totalOutstanding = useMemo(
    () => activeBills.reduce((sum, bill) => sum + outstandingAmount(bill), 0),
    [activeBills],
  )
  const dueThisMonth = useMemo(
    () =>
      activeBills
        .filter((bill) => isThisMonth(bill.dueDate))
        .reduce((sum, bill) => sum + outstandingAmount(bill), 0),
    [activeBills],
  )

  const propertyName = useCallback(
    (id) => properties.find((property) => property.id === id)?.name ?? 'Unknown property',
    [properties],
  )
  const subPropertyName = useCallback(
    (id) => subProperties.find((sub) => sub.id === id)?.name ?? 'Removed unit',
    [subProperties],
  )

  // --- Actions ------------------------------------------------------------

  const handleAddProperty = (propertyData, newSubs) => {
    const propertyId = createId('p')
    setProperties((current) => [...current, { id: propertyId, ...propertyData }])
    if (newSubs.length > 0) {
      setSubProperties((current) => [
        ...current,
        ...newSubs.map((sub) => ({ id: createId('sp'), propertyId, name: sub.name })),
      ])
    }
    showToast('Property created')
    popScreen()
  }

  const handleDeleteProperty = (propertyId) => {
    const property = properties.find((item) => item.id === propertyId)
    const linkedBills = bills.filter((bill) => bill.propertyId === propertyId).length
    askConfirm({
      title: 'Delete property',
      message: `This permanently removes ${property?.name ?? 'this property'}, its sub-properties${
        linkedBills > 0 ? `, and ${linkedBills} linked bill${linkedBills === 1 ? '' : 's'}` : ''
      }. This cannot be undone.`,
      confirmText: 'Delete',
      onConfirm: () => {
        setProperties((current) => current.filter((item) => item.id !== propertyId))
        setSubProperties((current) => current.filter((sub) => sub.propertyId !== propertyId))
        setBills((current) => current.filter((bill) => bill.propertyId !== propertyId))
        showToast('Property deleted')
      },
    })
  }

  const handleAddBill = (newBill) => {
    setBills((current) => [...current, { ...newBill, id: createId('b') }])
    showToast('Bill added')
    popScreen()
  }

  const handleDeleteBill = (billId) => {
    askConfirm({
      title: 'Delete bill',
      message: 'This permanently deletes the bill and its payment record. This cannot be undone.',
      confirmText: 'Delete',
      onConfirm: () => {
        setBills((current) => current.filter((bill) => bill.id !== billId))
        showToast('Bill deleted')
        popScreen()
      },
    })
  }

  const handlePayBill = (billId) => {
    setBills((current) => {
      const index = current.findIndex((bill) => bill.id === billId)
      if (index === -1) return current

      const bill = current[index]
      const paid = {
        ...bill,
        status: 'paid',
        paidAt: new Date().toISOString(),
        splits: bill.splits.map((split) => ({ ...split, status: 'paid' })),
      }

      const next = [...current]
      next[index] = paid

      const nextCycle = createNextCycle(bill)
      if (nextCycle) next.push(nextCycle)
      return next
    })
    showToast('Payment recorded')
    popScreen()
  }

  const handlePaySplit = (billId, subPropertyId) => {
    setBills((current) => {
      const index = current.findIndex((bill) => bill.id === billId)
      if (index === -1) return current

      const bill = current[index]
      const splits = bill.splits.map((split) =>
        split.subPropertyId === subPropertyId ? { ...split, status: 'paid' } : split,
      )
      const allPaid = splits.every((split) => split.status === 'paid')

      const next = [...current]
      next[index] = {
        ...bill,
        splits,
        status: allPaid ? 'paid' : 'partially_paid',
        paidAt: allPaid ? new Date().toISOString() : bill.paidAt,
      }

      // Only roll the bill forward once every unit has settled.
      if (allPaid) {
        const nextCycle = createNextCycle(bill)
        if (nextCycle) next.push(nextCycle)
      }
      return next
    })
    showToast('Split payment recorded')
  }

  const openAddBill = () => {
    if (properties.length === 0) {
      showError('Add a property first')
      pushScreen('add_property')
      return
    }
    pushScreen('add_bill')
  }

  const handleImport = (data) => {
    askConfirm({
      title: 'Import backup',
      message: `This replaces everything currently in HousePay with ${data.properties.length} propert${
        data.properties.length === 1 ? 'y' : 'ies'
      } and ${data.bills.length} bill${data.bills.length === 1 ? '' : 's'} from the file.`,
      confirmText: 'Replace data',
      onConfirm: () => {
        setProperties(data.properties)
        setSubProperties(data.subProperties)
        setBills(data.bills)
        setSettings(data.settings)
        setNavStack([])
        showToast('Backup imported')
      },
    })
  }

  const handleClearAll = () => {
    askConfirm({
      title: 'Clear all data',
      message:
        'This permanently deletes every property, sub-property and bill on this device. Export a backup first if you might want it back.',
      confirmText: 'Delete everything',
      onConfirm: () => {
        setProperties([])
        setSubProperties([])
        setBills([])
        setNavStack([])
        showToast('All data cleared')
      },
    })
  }

  // --- Render -------------------------------------------------------------

  const renderScreen = () => {
    switch (currentView.screen) {
      case 'bills':
        return (
          <BillsScreen
            upcomingBills={activeBills}
            paidBills={paidBills}
            propertyName={propertyName}
            onAddBill={openAddBill}
            onOpenBill={(bill) => pushScreen('bill_detail', { billId: bill.id })}
          />
        )
      case 'properties':
        return (
          <PropertiesScreen
            properties={properties}
            subProperties={subProperties}
            activeBills={activeBills}
            onAdd={() => pushScreen('add_property')}
            onDelete={handleDeleteProperty}
          />
        )
      case 'settings':
        return (
          <SettingsScreen
            settings={settings}
            onChangeSettings={(patch) => setSettings((current) => ({ ...current, ...patch }))}
            counts={{
              properties: properties.length,
              subProperties: subProperties.length,
              bills: bills.length,
            }}
            onImport={handleImport}
            onClearAll={handleClearAll}
            onToast={showToast}
            onError={showError}
          />
        )
      case 'bill_detail': {
        const bill = bills.find((item) => item.id === currentView.params.billId)
        // The bill can vanish under us (deleted, or wiped by an import).
        if (!bill) return <MissingBill onBack={popScreen} />
        return (
          <BillDetailScreen
            bill={bill}
            propertyName={propertyName(bill.propertyId)}
            subPropertyName={subPropertyName}
            onBack={popScreen}
            onDelete={handleDeleteBill}
            onPayFull={handlePayBill}
            onPaySplit={handlePaySplit}
          />
        )
      }
      case 'add_bill':
        return (
          <AddBillScreen
            properties={properties}
            subProperties={subProperties}
            onBack={popScreen}
            onSubmit={handleAddBill}
            onError={showError}
          />
        )
      case 'add_property':
        return <AddPropertyScreen onBack={popScreen} onSubmit={handleAddProperty} />
      default:
        return (
          <HomeScreen
            properties={properties}
            activeBills={activeBills}
            urgentBills={urgentBills}
            laterBills={laterBills}
            totalOutstanding={totalOutstanding}
            dueThisMonth={dueThisMonth}
            propertyName={propertyName}
            onAddProperty={() => pushScreen('add_property')}
            onAddBill={openAddBill}
            onOpenBill={(bill) => pushScreen('bill_detail', { billId: bill.id })}
          />
        )
    }
  }

  return (
    <CurrencyProvider currency={settings.currency}>
      <div className="bg-gray-100 min-h-screen flex justify-center font-sans">
        <div className="w-full max-w-md bg-white min-h-screen relative shadow-2xl flex flex-col sm:border-x border-gray-200 overflow-hidden">
          <ConfirmModal {...confirmDialog} />
          <Toast toast={toast} />

          <main ref={scrollRef} className="flex-1 overflow-y-auto hide-scrollbar bg-gray-50/50">
            {renderScreen()}
          </main>

          {navStack.length === 0 && (
            <nav
              aria-label="Main"
              className="bg-white border-t border-gray-100 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex justify-between items-center z-20 shrink-0 shadow-dock"
            >
              {TABS.map(({ id, label, Icon }) => {
                const selected = activeTab === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => changeTab(id)}
                    aria-current={selected ? 'page' : undefined}
                    className={`flex-1 flex flex-col items-center gap-1.5 py-1.5 rounded-xl transition-colors duration-200 focus-ring ${
                      selected ? 'text-brand-600' : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    <Icon
                      size={24}
                      aria-hidden="true"
                      className={`transition-transform duration-200 ease-spring ${
                        selected ? 'fill-brand-50 scale-110' : 'scale-100'
                      }`}
                    />
                    <span className="text-[10px] font-bold tracking-wide uppercase">{label}</span>
                  </button>
                )
              })}
            </nav>
          )}
        </div>
      </div>
    </CurrencyProvider>
  )
}

function MissingBill({ onBack }) {
  return (
    <div className="p-8 text-center">
      <p className="text-gray-500 mb-6">This bill is no longer available.</p>
      <button
        type="button"
        onClick={onBack}
        className="bg-gray-900 text-white font-semibold py-3 px-6 rounded-xl transition-colors hover:bg-gray-800 focus-ring"
      >
        Go back
      </button>
    </div>
  )
}
