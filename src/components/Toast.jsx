import { CheckCircle2, AlertCircle } from 'lucide-react'

/**
 * Rendered inside an aria-live region so screen readers hear confirmations
 * that sighted users get from the animation.
 */
export function Toast({ toast }) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none absolute top-0 left-0 right-0 z-50 flex justify-center pt-6"
    >
      {toast && (
        <div
          key={toast.id}
          className={`animate-toast-in max-w-[88%] px-5 py-3 rounded-full shadow-xl font-medium text-sm flex items-center gap-2 border ${
            toast.tone === 'error'
              ? 'bg-red-600 text-white border-red-500'
              : 'bg-gray-900 text-white border-gray-700'
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertCircle size={18} className="shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 size={18} className="text-emerald-400 shrink-0" aria-hidden="true" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  )
}
