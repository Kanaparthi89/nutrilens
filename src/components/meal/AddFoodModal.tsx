import { useState, useRef, useEffect } from 'react'
import { useDebounce } from '@/hooks/useDebounce'
import { useFoodSearch } from '@/hooks/useFoodSearch'
import { Icon } from '@/components/ui/Icon'
import { Skeleton } from '@/components/ui/Skeleton'
import {
  getCalories, getProductBrand, getProductImage, formatGrams,
} from '@/utils/nutrition'
import type { MealType, Product } from '@/types'
import { MEAL_TYPES } from '@/constants'

interface Props {
  defaultMeal: MealType
  onAdd: (product: Product, mealType: MealType, grams: number) => void
  onClose: () => void
}

export function AddFoodModal({ defaultMeal, onAdd, onClose }: Props) {
  const [query, setQuery]     = useState('')
  const [meal, setMeal]       = useState<MealType>(defaultMeal)
  const [grams, setGrams]     = useState(100)
  const [picked, setPicked]   = useState<Product | null>(null)
  const debouncedQ            = useDebounce(query, 350)
  const inputRef              = useRef<HTMLInputElement>(null)

  useEffect(() => { inputRef.current?.focus() }, [])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const { data, isLoading } = useFoodSearch(
    { query: debouncedQ, category: '', nutritionGrade: '', sortBy: 'relevance', page: 1 },
    debouncedQ.length >= 2,
  )

  const products = (data?.products ?? []).filter(p => p.product_name).slice(0, 8)

  const handleAdd = () => {
    if (!picked) return
    onAdd(picked, meal, grams)
    onClose()
  }

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      role="dialog"
      aria-modal="true"
      aria-label="Add food to meal"
    >
      <div className="card w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh] animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100">Add food to meal</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-400 transition-colors"
            aria-label="Close"
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Meal type selector */}
          <div className="px-5 pt-4 pb-3">
            <p className="section-label mb-2">Meal</p>
            <div className="grid grid-cols-4 gap-2">
              {MEAL_TYPES.map(m => (
                <button
                  key={m.value}
                  onClick={() => setMeal(m.value as MealType)}
                  className={`flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl border text-xs font-medium transition-all ${
                    meal === m.value
                      ? 'bg-brand-50 dark:bg-brand-900/30 border-brand-300 dark:border-brand-700 text-brand-700 dark:text-brand-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <span role="img" aria-hidden="true">{m.emoji}</span>
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search */}
          <div className="px-5 pb-3">
            <p className="section-label mb-2">Search food</p>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                {isLoading
                  ? <div className="w-4 h-4 rounded-full border-2 border-brand-200 border-t-brand-500 animate-spin" />
                  : <Icon name="search" size={16} />
                }
              </div>
              <input
                ref={inputRef}
                value={query}
                onChange={e => { setQuery(e.target.value); setPicked(null) }}
                placeholder="Search 3M+ foods…"
                className="input-base pl-9 py-2.5"
              />
            </div>
          </div>

          {/* Results list */}
          {debouncedQ.length >= 2 && (
            <div className="px-5 pb-3 flex flex-col gap-1.5">
              {isLoading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3 p-2">
                      <Skeleton className="w-10 h-10 rounded-xl" />
                      <div className="flex-1 flex flex-col gap-1.5">
                        <Skeleton className="h-3 w-3/4" />
                        <Skeleton className="h-2.5 w-1/3" />
                      </div>
                    </div>
                  ))
                : products.length === 0
                  ? <p className="text-sm text-slate-400 text-center py-4">No results found</p>
                  : products.map(p => {
                      const img = getProductImage(p)
                      const brand = getProductBrand(p)
                      const cals = getCalories(p.nutriments)
                      const isSelected = picked?.id === p.id
                      return (
                        <button
                          key={p.id}
                          onClick={() => setPicked(isSelected ? null : p)}
                          className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-all ${
                            isSelected
                              ? 'bg-brand-50 dark:bg-brand-900/30 ring-1 ring-brand-300 dark:ring-brand-700'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 overflow-hidden">
                            {img
                              ? <img src={img} alt="" className="w-full h-full object-contain p-1" />
                              : <Icon name="leaf" size={18} className="text-slate-300 dark:text-slate-600" />
                            }
                          </div>
                          <div className="flex-1 min-w-0">
                            {brand && (
                              <p className="text-[10px] font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-wide">
                                {brand}
                              </p>
                            )}
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                              {p.product_name}
                            </p>
                            <p className="text-xs text-slate-400 dark:text-slate-500">
                              {cals != null ? `${Math.round(cals)} kcal` : '—'} · {formatGrams(p.nutriments.proteins_100g)} protein
                            </p>
                          </div>
                          {isSelected && (
                            <Icon name="check" size={16} className="text-brand-500 shrink-0" />
                          )}
                        </button>
                      )
                    })
              }
            </div>
          )}

          {/* Serving size (shown when food picked) */}
          {picked && (
            <div className="px-5 pb-4 border-t border-slate-100 dark:border-slate-700 pt-4 mt-1">
              <div className="flex items-center justify-between mb-2">
                <p className="section-label">Serving size</p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setGrams(g => Math.max(10, g - 10))}
                    className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Icon name="minus" size={12} />
                  </button>
                  <span className="text-sm font-mono font-semibold text-slate-800 dark:text-slate-100 w-14 text-center">
                    {grams}g
                  </span>
                  <button
                    onClick={() => setGrams(g => Math.min(1000, g + 10))}
                    className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Icon name="plus" size={12} />
                  </button>
                </div>
              </div>
              <input
                type="range" min={10} max={500} step={5}
                value={grams}
                onChange={e => setGrams(Number(e.target.value))}
                className="w-full accent-brand-600"
              />

              {/* Preview calories for this serving */}
              {(() => {
                const cals = getCalories(picked.nutriments)
                const servingCals = cals != null ? Math.round((cals * grams) / 100) : null
                return servingCals != null ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
                    ≈ <strong className="text-brand-600 dark:text-brand-400">{servingCals} kcal</strong> for {grams}g
                  </p>
                ) : null
              })()}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-slate-100 dark:border-slate-700">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button
            onClick={handleAdd}
            disabled={!picked}
            className="btn-primary"
          >
            <Icon name="plus" size={15} />
            Add to {MEAL_TYPES.find(m => m.value === meal)?.label}
          </button>
        </div>
      </div>
    </div>
  )
}
