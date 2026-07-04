import { useState, useCallback } from 'react'
import { useMealPlan } from '@/hooks/useMealPlan'
import { MealSection } from '@/components/meal/MealSection'
import { AddFoodModal } from '@/components/meal/AddFoodModal'
import { Icon } from '@/components/ui/Icon'
import { MEAL_TYPES, MACRO_COLORS } from '@/constants'
import { exportMealPlanPDF } from '@/utils/pdfExport'
import type { MealType, Product } from '@/types'

const DAILY_GOALS = { calories: 2000, protein: 50, carbohydrates: 260, fat: 70 }

// ── Daily summary strip ───────────────────────────────────────────────────────
function DailySummary({ totals }: { totals: ReturnType<ReturnType<typeof useMealPlan>['getDayTotals']> }) {
  const stats = [
    {
      label: 'Calories',
      value: Math.round(totals.calories),
      unit: 'kcal',
      goal: DAILY_GOALS.calories,
      color: MACRO_COLORS.calories,
    },
    {
      label: 'Protein',
      value: Math.round(totals.protein),
      unit: 'g',
      goal: DAILY_GOALS.protein,
      color: MACRO_COLORS.protein,
    },
    {
      label: 'Carbs',
      value: Math.round(totals.carbohydrates),
      unit: 'g',
      goal: DAILY_GOALS.carbohydrates,
      color: MACRO_COLORS.carbohydrates,
    },
    {
      label: 'Fat',
      value: Math.round(totals.fat),
      unit: 'g',
      goal: DAILY_GOALS.fat,
      color: MACRO_COLORS.fat,
    },
  ]

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Today's totals
        </h2>
        <span className="text-xs text-slate-400 dark:text-slate-500">
          vs 2,000 kcal goal
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map(s => {
          const pct = Math.min((s.value / s.goal) * 100, 100)
          const over = s.value > s.goal
          return (
            <div key={s.label} className="flex flex-col gap-2">
              <div className="flex items-end justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">{s.label}</span>
                <span className="text-xs font-mono text-slate-400 dark:text-slate-500">
                  {s.value}/{s.goal}{s.unit}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: over ? '#ef4444' : s.color,
                  }}
                />
              </div>
              <div className="flex items-baseline gap-1">
                <span
                  className="text-2xl font-bold leading-none"
                  style={{ color: over ? '#ef4444' : s.color }}
                >
                  {s.value}
                </span>
                <span className="text-xs text-slate-400">{s.unit}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Macro ratio bar ───────────────────────────────────────────────────────────
function MacroRatioBar({ totals }: { totals: ReturnType<ReturnType<typeof useMealPlan>['getDayTotals']> }) {
  const { protein, carbohydrates, fat } = totals
  // Convert to calories for ratio: P=4kcal/g, C=4kcal/g, F=9kcal/g
  const pCal = protein * 4
  const cCal = carbohydrates * 4
  const fCal = fat * 9
  const total = pCal + cCal + fCal
  if (total === 0) return null

  const pPct = (pCal / total) * 100
  const cPct = (cCal / total) * 100
  const fPct = (fCal / total) * 100

  return (
    <div className="card p-4">
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
        Macro ratio (by calories)
      </p>
      <div className="flex rounded-full overflow-hidden h-3 gap-0.5">
        <div style={{ width: `${pPct}%`, background: MACRO_COLORS.protein }} title={`Protein ${pPct.toFixed(0)}%`} />
        <div style={{ width: `${cPct}%`, background: MACRO_COLORS.carbohydrates }} title={`Carbs ${cPct.toFixed(0)}%`} />
        <div style={{ width: `${fPct}%`, background: MACRO_COLORS.fat }} title={`Fat ${fPct.toFixed(0)}%`} />
      </div>
      <div className="flex items-center gap-4 mt-2">
        {[
          { label: 'Protein', pct: pPct, color: MACRO_COLORS.protein },
          { label: 'Carbs',   pct: cPct, color: MACRO_COLORS.carbohydrates },
          { label: 'Fat',     pct: fPct, color: MACRO_COLORS.fat },
        ].map(m => (
          <div key={m.label} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: m.color }} />
            <span className="text-xs text-slate-500 dark:text-slate-400">{m.label}</span>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {m.pct.toFixed(0)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function MealPlannerPage() {
  const { addEntry, removeEntry, updateServing, clearDay, getDayTotals, getMealEntries, todayKey, getDay } = useMealPlan()
  const [modal, setModal] = useState<{ open: boolean; defaultMeal: MealType }>({
    open: false,
    defaultMeal: 'breakfast',
  })
  const [confirmClear, setConfirmClear] = useState(false)

  const date = todayKey()
  const totals = getDayTotals(date)

  const openModal = useCallback((mealType: MealType) => {
    setModal({ open: true, defaultMeal: mealType })
  }, [])

  const handleAdd = useCallback((product: Product, mealType: MealType, grams: number) => {
    addEntry(product, mealType, grams, date)
  }, [addEntry, date])

  const handleClear = () => {
    if (!confirmClear) { setConfirmClear(true); return }
    clearDay(date)
    setConfirmClear(false)
  }

  const handleExport = () => {
    exportMealPlanPDF(getDay(date), totals)
  }

  const hasEntries = MEAL_TYPES.some(m => getMealEntries(m.value as MealType, date).length > 0)

  return (
    <>
      <div className="page-container py-8 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <p className="section-label mb-1">Daily tracking</p>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Meal Planner
            </h1>
            <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
              {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => openModal('breakfast')}
              className="btn-primary"
            >
              <Icon name="plus" size={15} />
              Add food
            </button>
            {hasEntries && (
              <button onClick={handleExport} className="btn-secondary">
                <Icon name="download" size={15} />
                Export PDF
              </button>
            )}
            {hasEntries && (
              <button
                onClick={handleClear}
                onBlur={() => setConfirmClear(false)}
                className={`btn-ghost text-sm ${confirmClear ? 'text-red-500 dark:text-red-400' : ''}`}
              >
                <Icon name="trash" size={14} />
                {confirmClear ? 'Confirm?' : 'Clear day'}
              </button>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_300px] gap-6">
          {/* Left — meal sections */}
          <div className="flex flex-col gap-4">
            {MEAL_TYPES.map(m => (
              <MealSection
                key={m.value}
                mealType={m.value as MealType}
                label={m.label}
                emoji={m.emoji}
                entries={getMealEntries(m.value as MealType, date)}
                onAdd={() => openModal(m.value as MealType)}
                onRemove={(id) => removeEntry(id, date)}
                onUpdateServing={(id, g) => updateServing(id, g, date)}
              />
            ))}
          </div>

          {/* Right — summary */}
          <div className="flex flex-col gap-4">
            <DailySummary totals={totals} />
            <MacroRatioBar totals={totals} />

            {/* Tips card */}
            {!hasEntries && (
              <div className="card p-5 flex flex-col gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center">
                  <Icon name="clipboard" size={18} className="text-brand-500" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Plan your day
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
                    Add foods to each meal to track your daily calories, protein, carbs and fat.
                    Click <strong className="text-slate-500 dark:text-slate-400">Add food</strong> on
                    any meal section to get started.
                  </p>
                </div>
                <button
                  onClick={() => openModal('breakfast')}
                  className="btn-primary self-start text-sm"
                >
                  <Icon name="plus" size={14} />
                  Add first food
                </button>
              </div>
            )}

            {/* Fibre reminder */}
            {hasEntries && totals.fiber < 20 && (
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-4">
                <div className="flex items-start gap-2">
                  <Icon name="leaf" size={15} className="text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 mb-0.5">
                      Fibre tip
                    </p>
                    <p className="text-xs text-emerald-700/80 dark:text-emerald-400/80 leading-relaxed">
                      You've had {Math.round(totals.fiber)}g of fibre today. Aim for 25–30g. Try
                      adding fruits, vegetables, or whole grains.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {modal.open && (
        <AddFoodModal
          defaultMeal={modal.defaultMeal}
          onAdd={handleAdd}
          onClose={() => setModal(m => ({ ...m, open: false }))}
        />
      )}
    </>
  )
}
