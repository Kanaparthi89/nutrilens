// ── OpenFoodFacts API types ──────────────────────────────────────────────────

export interface Nutriments {
  'energy-kcal_100g'?: number
  'energy-kcal'?: number
  proteins_100g?: number
  carbohydrates_100g?: number
  fat_100g?: number
  fiber_100g?: number
  sugars_100g?: number
  'saturated-fat_100g'?: number
  sodium_100g?: number
  salt_100g?: number
}

export interface Product {
  id: string
  product_name: string
  brands?: string
  categories?: string
  image_url?: string
  image_thumb_url?: string
  nutriments: Nutriments
  nutrition_grades?: string
  ecoscore_grade?: string
  nova_group?: number
  quantity?: string
  serving_size?: string
  ingredients_text?: string
  allergens?: string
  labels?: string
  countries?: string
  _score?: number
}

export interface SearchResponse {
  count: number
  page: number
  page_size: number
  page_count: number
  products: Product[]
}

// ── App domain types ─────────────────────────────────────────────────────────

export interface SearchFilters {
  query: string
  category: string
  nutritionGrade: string
  sortBy: SortOption
  page: number
}

export type SortOption =
  | 'relevance'
  | 'name_asc'
  | 'name_desc'
  | 'calories_asc'
  | 'calories_desc'
  | 'protein_desc'

export type NutritionGrade = 'a' | 'b' | 'c' | 'd' | 'e'

export interface FavoriteItem {
  id: string
  product: Product
  addedAt: string
}

export interface RecentlyViewedItem {
  id: string
  product: Product
  viewedAt: string
}

export interface CompareItem {
  slot: 1 | 2
  product: Product
}

export interface MealEntry {
  id: string
  product: Product
  servingGrams: number
  mealType: MealType
  date: string
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export interface DayPlan {
  date: string
  entries: MealEntry[]
}

export interface SearchHistoryItem {
  query: string
  timestamp: string
}

// ── UI types ─────────────────────────────────────────────────────────────────

export interface SelectOption {
  value: string
  label: string
}

export type Theme = 'light' | 'dark'

export interface ToastMessage {
  id: string
  type: 'success' | 'error' | 'info'
  message: string
}
