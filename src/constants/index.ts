export const APP_NAME = 'NutriLens'
export const APP_TAGLINE = 'Explore nutrition data for thousands of foods'

export const API_BASE = 'https://world.openfoodfacts.org'
export const PAGE_SIZE = 24

export const NUTRITION_GRADES: Record<string, { label: string; color: string; bg: string }> = {
  a: { label: 'A', color: 'text-emerald-700', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
  b: { label: 'B', color: 'text-green-700',   bg: 'bg-green-100 dark:bg-green-900/30' },
  c: { label: 'C', color: 'text-yellow-700',  bg: 'bg-yellow-100 dark:bg-yellow-900/30' },
  d: { label: 'D', color: 'text-orange-700',  bg: 'bg-orange-100 dark:bg-orange-900/30' },
  e: { label: 'E', color: 'text-red-700',     bg: 'bg-red-100 dark:bg-red-900/30' },
}

export const MEAL_TYPES = [
  { value: 'breakfast', label: 'Breakfast', emoji: '🌅' },
  { value: 'lunch',     label: 'Lunch',     emoji: '☀️' },
  { value: 'dinner',    label: 'Dinner',    emoji: '🌙' },
  { value: 'snack',     label: 'Snack',     emoji: '🍎' },
] as const

export const SORT_OPTIONS = [
  { value: 'relevance',    label: 'Relevance' },
  { value: 'name_asc',     label: 'Name A–Z' },
  { value: 'name_desc',    label: 'Name Z–A' },
  { value: 'calories_asc', label: 'Calories ↑' },
  { value: 'calories_desc','label': 'Calories ↓' },
  { value: 'protein_desc', label: 'Protein ↓' },
] as const

export const CATEGORY_OPTIONS = [
  { value: '',                  label: 'All Categories' },
  { value: 'fruits',            label: 'Fruits' },
  { value: 'vegetables',        label: 'Vegetables' },
  { value: 'dairy',             label: 'Dairy' },
  { value: 'beverages',         label: 'Beverages' },
  { value: 'cereals',           label: 'Cereals & Grains' },
  { value: 'snacks',            label: 'Snacks' },
  { value: 'meats',             label: 'Meat & Fish' },
  { value: 'breads',            label: 'Breads & Pastries' },
  { value: 'prepared-meals',    label: 'Prepared Meals' },
] as const

export const GRADE_OPTIONS = [
  { value: '',  label: 'All Grades' },
  { value: 'a', label: 'Grade A' },
  { value: 'b', label: 'Grade B' },
  { value: 'c', label: 'Grade C' },
  { value: 'd', label: 'Grade D' },
  { value: 'e', label: 'Grade E' },
] as const

export const LOCAL_STORAGE_KEYS = {
  FAVORITES:       'nutrilens_favorites',
  RECENTLY_VIEWED: 'nutrilens_recent',
  COMPARE:         'nutrilens_compare',
  MEAL_PLANS:      'nutrilens_meal_plans',
  SEARCH_HISTORY:  'nutrilens_search_history',
  THEME:           'nutrilens_theme',
} as const

export const MACRO_COLORS = {
  calories:      '#f59e0b',
  protein:       '#3b82f6',
  carbohydrates: '#8b5cf6',
  fat:           '#ef4444',
  fiber:         '#10b981',
  sugars:        '#f97316',
} as const
