import { useRef } from 'react'
import { Download, Upload, Trash2, Coins, Info } from 'lucide-react'
import { TopBar, Field, selectClass } from '../components/ui.jsx'
import { CURRENCIES } from '../lib/money.js'
import { exportData, parseImport } from '../lib/storage.js'
import { toISODate, startOfToday } from '../lib/dates.js'

export function SettingsScreen({
  settings,
  onChangeSettings,
  counts,
  onImport,
  onClearAll,
  onToast,
  onError,
}) {
  const fileRef = useRef(null)

  const handleExport = () => {
    try {
      const blob = new Blob([JSON.stringify(exportData(), null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `housepay-backup-${toISODate(startOfToday())}.json`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      onToast('Backup downloaded')
    } catch (error) {
      console.error(error)
      onError('Could not create the backup file.')
    }
  }

  const handleFile = async (event) => {
    const file = event.target.files?.[0]
    // Reset immediately so picking the same file twice still fires onChange.
    event.target.value = ''
    if (!file) return
    try {
      const data = parseImport(await file.text())
      onImport(data)
    } catch (error) {
      onError(error.message)
    }
  }

  return (
    <div className="animate-in fade-in duration-200 min-h-full flex flex-col">
      <TopBar title="Settings" />
      <div className="px-6 py-6 pb-8 space-y-6 flex-1">
        <section className="bg-white p-5 rounded-sheet border border-gray-100 shadow-card">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Coins size={18} className="text-brand-600" aria-hidden="true" /> Currency
          </h2>
          <Field
            label="Display currency"
            htmlFor="settings-currency"
            hint="Changes how amounts are shown. Stored values are not converted."
          >
            <select
              id="settings-currency"
              className={`${selectClass} normal-case`}
              value={settings.currency}
              onChange={(event) => onChangeSettings({ currency: event.target.value })}
            >
              {CURRENCIES.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} — {currency.label}
                </option>
              ))}
            </select>
          </Field>
        </section>

        <section className="bg-white p-5 rounded-sheet border border-gray-100 shadow-card">
          <h2 className="font-bold text-gray-900 mb-1">Your data</h2>
          <p className="text-sm text-gray-500 mb-4 leading-relaxed">
            HousePay stores everything in this browser only. Clearing site data or switching
            devices loses it, so keep a backup.
          </p>

          <dl className="grid grid-cols-3 gap-3 mb-5">
            {[
              ['Properties', counts.properties],
              ['Units', counts.subProperties],
              ['Bills', counts.bills],
            ].map(([label, value]) => (
              <div key={label} className="bg-gray-50 rounded-card p-3 border border-gray-100">
                <dt className="text-xs text-gray-500 font-medium mb-1">{label}</dt>
                <dd className="font-bold text-gray-900">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleExport}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gray-900 text-white font-semibold rounded-xl transition-all duration-200 ease-spring hover:bg-gray-800 active:scale-[0.99] focus-ring"
            >
              <Download size={18} aria-hidden="true" /> Export backup
            </button>

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gray-100 text-gray-800 font-semibold rounded-xl transition-all duration-200 ease-spring hover:bg-gray-200 active:scale-[0.99] focus-ring"
            >
              <Upload size={18} aria-hidden="true" /> Import backup
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={handleFile}
            />

            <button
              type="button"
              onClick={onClearAll}
              className="w-full flex items-center justify-center gap-2 py-3 bg-red-50 text-red-700 font-semibold rounded-xl transition-all duration-200 ease-spring hover:bg-red-100 active:scale-[0.99] focus-ring"
            >
              <Trash2 size={18} aria-hidden="true" /> Clear all data
            </button>
          </div>
        </section>

        <section className="bg-white p-5 rounded-sheet border border-gray-100 shadow-card">
          <h2 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Info size={18} className="text-gray-500" aria-hidden="true" /> About
          </h2>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">Version</dt>
              <dd className="font-semibold text-gray-900">{__APP_VERSION__}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Storage</dt>
              <dd className="font-semibold text-gray-900">This device</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  )
}
