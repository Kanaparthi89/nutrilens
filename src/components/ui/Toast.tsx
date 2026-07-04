import React, { memo } from 'react'
import { useApp } from '@/context/AppContext'
import { Icon } from '@/components/ui/Icon'
import type { ToastMessage } from '@/types'

type ToastConfig = {
  bg: string
  border: string
  icon: 'check' | 'info' | 'warning'
  iconColor: string
  ariaRole: 'alert' | 'status'
}

const TOAST_CONFIG: Record<ToastMessage['type'], ToastConfig> = {
  success: {
    bg: 'bg-emerald-50 dark:bg-emerald-950',
    border: 'border-emerald-200 dark:border-emerald-800',
    icon: 'check',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    ariaRole: 'status',
  },
  error: {
    bg: 'bg-red-50 dark:bg-red-950',
    border: 'border-red-200 dark:border-red-800',
    icon: 'warning',
    iconColor: 'text-red-600 dark:text-red-400',
    ariaRole: 'alert',
  },
  info: {
    bg: 'bg-blue-50 dark:bg-blue-950',
    border: 'border-blue-200 dark:border-blue-800',
    icon: 'info',
    iconColor: 'text-blue-600 dark:text-blue-400',
    ariaRole: 'status',
  },
}

/* ─────────────────────────────── */

const ToastItem = memo(function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastMessage
  onDismiss: (id: string) => void
}) {
  const c = TOAST_CONFIG[toast.type]

  return (
    <div
      role={c.ariaRole}
      className={[
        'flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg',
        'animate-slide-up min-w-[260px] max-w-[360px]',
        c.bg,
        c.border,
      ].join(' ')}
    >
      <Icon
        name={c.icon}
        size={16}
        className={`mt-0.5 shrink-0 ${c.iconColor}`}
      />

      <p className="flex-1 text-sm font-medium text-slate-800 dark:text-slate-100">
        {toast.message}
      </p>

      <button
        onClick={() => onDismiss(toast.id)}
        className="shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
        aria-label="Dismiss notification"
      >
        <Icon name="x" size={14} />
      </button>
    </div>
  )
})

/* ─────────────────────────────── */

export function ToastContainer() {
  const { toasts, dismissToast } = useApp()

  if (!toasts.length) return null

  const hasError = toasts.some(t => t.type === 'error')

  return (
    <div
      aria-live={hasError ? 'assertive' : 'polite'}
      aria-atomic="true"
      className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 items-end"
    >
      {toasts.map(toast => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onDismiss={dismissToast}
        />
      ))}
    </div>
  )
}