import type { Nutriments, Product } from '@/types'
import { NUTRITION_GRADES, MACRO_COLORS } from '@/constants'

// ── Formatting ────────────────────────────────────────────────────────────────

export function formatCalories(n?: number): string {
  if (n == null || isNaN(n)) return '—'
  return `${Math.round(n)} kcal`
}

export function formatGrams(n?: number, decimals = 1): string {
  if (n == null || isNaN(n)) return '—'
  return `${n.toFixed(decimals)}g`
}

export function formatSodium(n?: number): string {
  if (n == null || isNaN(n)) return '—'
  return n >= 1 ? `${n.toFixed(1)}g` : `${Math.round(n * 1000)}mg`
}

// ── Extraction ────────────────────────────────────────────────────────────────

export function getCalories(n: Nutriments): number | undefined {
  return n['energy-kcal_100g'] ?? n['energy-kcal']
}

export function getMainMacros(n: Nutriments) {
  return {
    calories:      getCalories(n),
    protein:       n.proteins_100g,
    carbohydrates: n.carbohydrates_100g,
    fat:           n.fat_100g,
    fiber:         n.fiber_100g,
  }
}

// ── Nutrition grade helpers ───────────────────────────────────────────────────

export function getGradeInfo(grade?: string) {
  if (!grade) return null
  const key = grade.toLowerCase()
  return NUTRITION_GRADES[key] ?? null
}

export function gradeToPercent(grade?: string): number {
  const map: Record<string, number> = { a: 95, b: 75, c: 55, d: 35, e: 15 }
  return map[grade?.toLowerCase() ?? ''] ?? 0
}

// ── Chart data builders ───────────────────────────────────────────────────────

export function buildMacroPieData(n: Nutriments) {
  const { protein = 0, carbohydrates = 0, fat = 0 } = getMainMacros(n)
  const total = protein + carbohydrates + fat
  if (total === 0) return []
  return [
    { name: 'Protein',       value: +protein.toFixed(1),       color: MACRO_COLORS.protein       },
    { name: 'Carbohydrates', value: +carbohydrates.toFixed(1), color: MACRO_COLORS.carbohydrates },
    { name: 'Fat',           value: +fat.toFixed(1),           color: MACRO_COLORS.fat           },
  ]
}

export function buildNutritionBarData(n: Nutriments) {
  return [
    { label: 'Calories',  value: getCalories(n) ?? 0,      unit: 'kcal', color: MACRO_COLORS.calories      },
    { label: 'Protein',   value: n.proteins_100g ?? 0,     unit: 'g',    color: MACRO_COLORS.protein       },
    { label: 'Carbs',     value: n.carbohydrates_100g ?? 0,unit: 'g',    color: MACRO_COLORS.carbohydrates },
    { label: 'Fat',       value: n.fat_100g ?? 0,          unit: 'g',    color: MACRO_COLORS.fat           },
    { label: 'Fiber',     value: n.fiber_100g ?? 0,        unit: 'g',    color: MACRO_COLORS.fiber         },
    { label: 'Sugars',    value: n.sugars_100g ?? 0,       unit: 'g',    color: MACRO_COLORS.sugars        },
  ]
}

// ── Per-serving calculator ────────────────────────────────────────────────────

export function scaleNutrients(n: Nutriments, grams: number): Partial<Nutriments> {
  const factor = grams / 100
  return {
    'energy-kcal_100g':  (getCalories(n) ?? 0) * factor,
    proteins_100g:       (n.proteins_100g ?? 0) * factor,
    carbohydrates_100g:  (n.carbohydrates_100g ?? 0) * factor,
    fat_100g:            (n.fat_100g ?? 0) * factor,
    fiber_100g:          (n.fiber_100g ?? 0) * factor,
    sugars_100g:         (n.sugars_100g ?? 0) * factor,
    sodium_100g:         (n.sodium_100g ?? 0) * factor,
  }
}

// ── Product display helpers ───────────────────────────────────────────────────

export function getProductImage(product: Product): string | undefined {
  return product.image_thumb_url || product.image_url
}

export function getProductBrand(product: Product): string {
  return product.brands?.split(',')[0]?.trim() ?? ''
}

export function truncate(str: string, max: number): string {
  return str.length <= max ? str : str.slice(0, max - 1) + '…'
}
