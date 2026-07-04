import { useState, memo } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'
import { getCalories, getProductImage, scaleNutrients } from '@/utils/nutrition'
import type { MealEntry, MealType } from '@/types'

interface MealSectionProps {
  mealType: MealType
  label: string
  emoji: string
  entries: MealEntry[]
  onAdd: () => void
  onRemove: (id: string) => void
  onUpdateServing: (id: string, grams: number) => void
}

function EntryRowImpl({
  entry, onRemove, onUpdateServing,
}: {
  entry: MealEntry
  onRemove: () => void
  onUpdateServing: (g: number) => void
}) {
  const [editing, setEditing] = useState(false)
  const img = getProductImage(entry.product)
  const scaled = scaleNutrients(entry.product.nutriments, entry.servingGrams)
  const cals = getCalories(scaled as Parameters<typeof getCalories>[0])

  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-100 dark:border-slate-700/50 last:border-0">
      {/* Thumbnail */}
      <Link
        to={`/food/${entry.product.id}`}
        className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 overflow-hidden hover:ring-2 hover:ring-brand-400 transition-all"
      >
        {img
          ? <img src={img} alt="" className="w-full h-full object-contain p-1" />
          : <Icon name="leaf" size={16} className="text-slate-300 dark:text-slate-600" />
        }
      </Link>

      {/* Name + serving */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate leading-snug">
          {entry.product.product_name}
        </p>

        {editing ? (
          <div className="flex items-center gap-2 mt-1.5">
            <button
              onClick={() => onUpdateServing(Math.max(10, entry.servingGrams - 10))}
              className="w-6 h-6 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Icon name="minus" size={11} />
            </button>
            <input
              type="range" min={10} max={500} step={5}
              value={entry.servingGrams}
              onChange={e => onUpdateServing(Number(e.target.value))}
              className="flex-1 accent-brand-600 h-1"
            />
            <button
              onClick={() => onUpdateServing(Math.min(1000, entry.servingGrams + 10))}
              className="w-6 h-6 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Icon name="plus" size={11} />
            </button>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 w-10 text-right">
              {entry.servingGrams}g
            </span>
            <button
              onClick={() => setEditing(false)}
              className="text-brand-600 dark:text-brand-400 text-xs font-medium hover:underline"
            >
              Done
            </button>
          </div>
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="text-xs text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors mt-0.5"
          >
            {entry.servingGrams}g serving · tap to edit
          </button>
        )}
      </div>

      {/* Calories */}
      <div className="flex flex-col items-end gap-1 shrink-0">
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {cals != null ? `${Math.round(cals)}` : '—'}
          <span className="text-xs font-normal text-slate-400 ml-0.5">kcal</span>
        </span>
        <button
          onClick={onRemove}
          aria-label={`Remove ${entry.product.product_name}`}
          className="w-6 h-6 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-slate-300 dark:text-slate-600 hover:text-red-400 flex items-center justify-center transition-colors"
        >
          <Icon name="trash" size={12} />
        </button>
      </div>
    </div>
  )
}

const EntryRow = memo(EntryRowImpl, (prev, next) =>
  prev.entry.id === next.entry.id &&
  prev.entry.servingGrams === next.entry.servingGrams,
)

export function MealSection({
  mealType, label, emoji, entries, onAdd, onRemove, onUpdateServing,
}: MealSectionProps) {
  const [collapsed, setCollapsed] = useState(false)

  const totalCals = entries.reduce((sum, e) => {
    const scaled = scaleNutrients(e.product.nutriments, e.servingGrams)
    return sum + (getCalories(scaled as Parameters<typeof getCalories>[0]) ?? 0)
  }, 0)

  return (
    <div className="card overflow-hidden">
      {/* Section header */}
      <button
        onClick={() => setCollapsed(c => !c)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors text-left"
        aria-expanded={!collapsed}
      >
        <span className="text-xl" role="img" aria-hidden="true">{emoji}</span>
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{label}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            {entries.length === 0
              ? 'No foods added'
              : `${entries.length} item${entries.length !== 1 ? 's' : ''} · ${Math.round(totalCals)} kcal`
            }
          </p>
        </div>
        <div className="flex items-center gap-2">
          {totalCals > 0 && (
            <span className="badge bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs">
              {Math.round(totalCals)} kcal
            </span>
          )}
          <Icon
            name={collapsed ? 'chevron-down' : 'chevron-up'}
            size={15}
            className="text-slate-400"
          />
        </div>
      </button>

      {/* Body */}
      {!collapsed && (
        <div className="px-5 pb-4">
          {entries.length > 0 && (
            <div className="mb-3">
              {entries.map(entry => (
                <EntryRow
                  key={entry.id}
                  entry={entry}
                  onRemove={() => onRemove(entry.id)}
                  onUpdateServing={(g) => onUpdateServing(entry.id, g)}
                />
              ))}
            </div>
          )}

          <button
            onClick={onAdd}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 hover:border-brand-300 dark:hover:border-brand-700 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50/50 dark:hover:bg-brand-900/10 transition-all text-sm font-medium"
          >
            <Icon name="plus" size={15} />
            Add food
          </button>
        </div>
      )}
    </div>
  )
}
