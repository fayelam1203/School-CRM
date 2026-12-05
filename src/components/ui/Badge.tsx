import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'

const tones = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  red: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  blue: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  slate: 'bg-slate-100 text-slate-700 ring-slate-500/20',
} as const

export type BadgeTone = keyof typeof tones

export function Badge({
  children,
  tone = 'slate',
  className,
}: {
  children: ReactNode
  tone?: BadgeTone
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function stageBadgeTone(stage: string): BadgeTone {
  if (stage.includes('Won') || stage.includes('Live') || stage.includes('Appointed')) {
    return 'green'
  }
  if (stage === 'Lost') return 'red'
  if (stage === 'On Hold') return 'amber'
  if (stage.includes('QEF') || stage.includes('Tender')) return 'blue'
  return 'slate'
}
