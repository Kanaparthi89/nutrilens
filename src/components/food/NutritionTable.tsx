import { formatGrams, formatCalories, formatSodium } from '@/utils/nutrition'
import type { Nutriments } from '@/types'

interface NutrientRowProps {
  label: string
  value: string
  indent?: boolean
  max?: number
  rawValue?: number
  color?: string
}

function NutrientRow({ label, value, indent, max, rawValue, color }: NutrientRowProps) {
  const pct = max && rawValue != null ? Math.min((rawValue / max) * 100, 100) : 0
  return (
    <div className={`flex items-center py-2.5 border-b border-slate-100 dark:border-slate-700/50 last:border-0 gap-3 ${indent ? 'pl-5' : ''}`}>
      <span className={`flex-1 text-sm ${indent ? 'text-slate-500 dark:text-slate-400' : 'font-medium text-slate-700 dark:text-slate-200'}`}>
        {indent && <span className="mr-1 text-slate-300 dark:text-slate-600">↳</span>}
        {label}
      </span>
      {max != null && rawValue != null && (
        <div className="w-20 h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden hidden sm:block">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, backgroundColor: color ?? '#22c55e' }}
          />
        </div>
      )}
      <span className="text-sm font-mono text-slate-600 dark:text-slate-300 w-20 text-right">
        {value}
      </span>
    </div>
  )
}

interface Props {
  nutriments: Nutriments
  servingGrams?: number
}

export function NutritionTable({ nutriments: n, servingGrams }: Props) {
  const scale = servingGrams != null ? servingGrams / 100 : 1
  const s = (v?: number) => (v != null ? v * scale : undefined)

  const rows = [
    {
      label: 'Energy',
      value: formatCalories(s(n['energy-kcal_100g'] ?? n['energy-kcal'])),
      rawValue: s(n['energy-kcal_100g'] ?? n['energy-kcal']),
      max: 2000,
      color: '#f59e0b',
    },
    {
      label: 'Fat',
      value: formatGrams(s(n.fat_100g)),
      rawValue: s(n.fat_100g),
      max: 70,
      color: '#ef4444',
    },
    {
      label: 'of which saturates',
      value: formatGrams(s(n['saturated-fat_100g'])),
      rawValue: s(n['saturated-fat_100g']),
      max: 20,
      color: '#f97316',
      indent: true,
    },
    {
      label: 'Carbohydrates',
      value: formatGrams(s(n.carbohydrates_100g)),
      rawValue: s(n.carbohydrates_100g),
      max: 260,
      color: '#8b5cf6',
    },
    {
      label: 'of which sugars',
      value: formatGrams(s(n.sugars_100g)),
      rawValue: s(n.sugars_100g),
      max: 50,
      color: '#a78bfa',
      indent: true,
    },
    {
      label: 'Fibre',
      value: formatGrams(s(n.fiber_100g)),
      rawValue: s(n.fiber_100g),
      max: 30,
      color: '#10b981',
    },
    {
      label: 'Protein',
      value: formatGrams(s(n.proteins_100g)),
      rawValue: s(n.proteins_100g),
      max: 50,
      color: '#3b82f6',
    },
    {
      label: 'Salt',
      value: formatSodium(s(n.salt_100g ?? (n.sodium_100g != null ? n.sodium_100g * 2.5 : undefined))),
      rawValue: s(n.salt_100g),
      max: 6,
      color: '#94a3b8',
    },
  ]

  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">
          Nutrition facts
        </h3>
        <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
          per {servingGrams != null ? `${servingGrams}g serving` : '100g'}
        </span>
      </div>

      <div className="px-5">
        {rows.map(row => (
          <NutrientRow key={row.label} {...row} />
        ))}
      </div>

      <p className="px-5 py-3 text-[11px] text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-slate-700">
        * % Daily values based on a 2,000 kcal diet. Reference values may vary.
      </p>
    </div>
  )
}
