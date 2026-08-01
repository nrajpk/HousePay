import { Zap, Droplet, Wifi, Wrench, FileText, Home, Flame, ChevronLeft } from 'lucide-react'

const BADGE_VARIANTS = {
  default: 'bg-gray-100 text-gray-700',
  danger: 'bg-red-100 text-red-700',
  warning: 'bg-orange-100 text-orange-700',
  success: 'bg-emerald-100 text-emerald-700',
  primary: 'bg-brand-100 text-brand-700',
}

export function Badge({ children, variant = 'default' }) {
  return (
    <span
      className={`px-2.5 py-1 rounded-full text-xs font-medium tracking-wide ${
        BADGE_VARIANTS[variant] ?? BADGE_VARIANTS.default
      }`}
    >
      {children}
    </span>
  )
}

const CATEGORY_ICONS = {
  electricity: { Icon: Zap, className: 'text-amber-500' },
  water: { Icon: Droplet, className: 'text-blue-500' },
  internet: { Icon: Wifi, className: 'text-indigo-500' },
  maintenance: { Icon: Wrench, className: 'text-gray-500' },
  rent: { Icon: Home, className: 'text-emerald-600' },
  gas: { Icon: Flame, className: 'text-orange-500' },
}

export function CategoryIcon({ category, size = 20 }) {
  const { Icon, className } = CATEGORY_ICONS[category] ?? {
    Icon: FileText,
    className: 'text-gray-400',
  }
  return <Icon className={className} size={size} aria-hidden="true" />
}

export function TopBar({ title, onBack, rightAction }) {
  return (
    <header className="flex items-center justify-between gap-3 px-6 py-4 bg-white sticky top-0 z-20 border-b border-gray-100">
      <div className="flex items-center gap-3 min-w-0">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="p-2 -ml-2 rounded-full text-gray-700 transition-colors hover:bg-gray-100 focus-ring"
          >
            <ChevronLeft size={24} aria-hidden="true" />
          </button>
        )}
        <h1 className="text-xl font-bold text-gray-900 truncate">{title}</h1>
      </div>
      {rightAction ? <div className="shrink-0">{rightAction}</div> : null}
    </header>
  )
}

export function EmptyState({ icon: Icon, title, message, actionText, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6">
      <div className="w-20 h-20 bg-brand-50 rounded-full flex items-center justify-center mb-6">
        <Icon size={32} className="text-brand-500" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">{title}</h2>
      <p className="text-gray-500 mb-8 max-w-[250px] mx-auto">{message}</p>
      {actionText && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="bg-gray-900 text-white font-semibold py-3 px-8 rounded-xl shadow-card transition-colors hover:bg-gray-800 focus-ring"
        >
          {actionText}
        </button>
      )}
    </div>
  )
}

export function Field({ label, htmlFor, children, hint }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-gray-700 mb-1.5">
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs text-gray-500 mt-1.5">{hint}</p> : null}
    </div>
  )
}

export const inputClass =
  'w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-medium text-gray-900 transition-shadow focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500'

export const selectClass = `${inputClass} capitalize appearance-none bg-[length:1rem] bg-[right_0.85rem_center] bg-no-repeat pr-10 bg-[url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")]`

export function PrimaryButton({ children, className = '', ...props }) {
  return (
    <button
      className={`w-full bg-gray-900 text-white font-bold text-lg py-4 rounded-xl shadow-card transition-all duration-200 ease-spring hover:bg-gray-800 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none focus-ring ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
