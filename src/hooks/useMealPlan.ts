import { useCallback } from 'react'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { LOCAL_STORAGE_KEYS } from '@/constants'
import { scaleNutrients, getCalories } from '@/utils/nutrition'
import type { MealEntry, MealType, Product, DayPlan } from '@/types'

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

export function useMealPlan() {
  const [plans, setPlans] = useLocalStorage<DayPlan[]>(LOCAL_STORAGE_KEYS.MEAL_PLANS, [])

  // ── helpers ────────────────────────────────────────────────────────────────
  const getOrCreateDay = useCallback(
    (date: string, prev: DayPlan[]): [DayPlan, DayPlan[]] => {
      const idx = prev.findIndex(d => d.date === date)
      if (idx !== -1) return [prev[idx], prev]
      const day: DayPlan = { date, entries: [] }
      return [day, [...prev, day]]
    },
    [],
  )

  // ── read ───────────────────────────────────────────────────────────────────
  const getDay = useCallback(
    (date: string = todayKey()): DayPlan =>
      plans.find(d => d.date === date) ?? { date, entries: [] },
    [plans],
  )

  // ── write ──────────────────────────────────────────────────────────────────
  const addEntry = useCallback(
    (product: Product, mealType: MealType, servingGrams = 100, date = todayKey()) => {
      setPlans(prev => {
        const [day, days] = getOrCreateDay(date, prev)
        const entry: MealEntry = {
          id: makeId(),
          product,
          servingGrams,
          mealType,
          date,
        }
        const updated = { ...day, entries: [...day.entries, entry] }
        return days.map(d => (d.date === date ? updated : d))
      })
    },
    [setPlans, getOrCreateDay],
  )

  const removeEntry = useCallback(
    (entryId: string, date = todayKey()) => {
      setPlans(prev =>
        prev.map(d =>
          d.date === date
            ? { ...d, entries: d.entries.filter(e => e.id !== entryId) }
            : d,
        ),
      )
    },
    [setPlans],
  )

  const updateServing = useCallback(
    (entryId: string, servingGrams: number, date = todayKey()) => {
      setPlans(prev =>
        prev.map(d =>
          d.date === date
            ? {
                ...d,
                entries: d.entries.map(e =>
                  e.id === entryId ? { ...e, servingGrams } : e,
                ),
              }
            : d,
        ),
      )
    },
    [setPlans],
  )

  const clearDay = useCallback(
    (date = todayKey()) => {
      setPlans(prev => prev.filter(d => d.date !== date))
    },
    [setPlans],
  )

  // ── aggregates ─────────────────────────────────────────────────────────────
  const getDayTotals = useCallback(
    (date = todayKey()) => {
      const day = getDay(date)
      return day.entries.reduce(
        (acc, entry) => {
          const scaled = scaleNutrients(entry.product.nutriments, entry.servingGrams)
          return {
            calories:      acc.calories      + (getCalories(scaled as Parameters<typeof getCalories>[0]) ?? 0),
            protein:       acc.protein       + (scaled.proteins_100g ?? 0),
            carbohydrates: acc.carbohydrates + (scaled.carbohydrates_100g ?? 0),
            fat:           acc.fat           + (scaled.fat_100g ?? 0),
            fiber:         acc.fiber         + (scaled.fiber_100g ?? 0),
          }
        },
        { calories: 0, protein: 0, carbohydrates: 0, fat: 0, fiber: 0 },
      )
    },
    [getDay],
  )

  const getMealEntries = useCallback(
    (mealType: MealType, date = todayKey()): MealEntry[] =>
      getDay(date).entries.filter(e => e.mealType === mealType),
    [getDay],
  )

  return {
    plans,
    getDay,
    addEntry,
    removeEntry,
    updateServing,
    clearDay,
    getDayTotals,
    getMealEntries,
    todayKey,
  }
}
