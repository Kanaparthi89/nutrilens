import axios from 'axios'
import { API_BASE, PAGE_SIZE } from '@/constants'
import type { Product, SearchResponse, SearchFilters } from '@/types'

const client = axios.create({
  baseURL: API_BASE,
  timeout: 12000,
  headers: { 'User-Agent': 'NutriLens/1.0 (portfolio project)' },
})

// ── helpers ──────────────────────────────────────────────────────────────────

function buildSortParam(sortBy: SearchFilters['sortBy']): string {
  const map: Record<SearchFilters['sortBy'], string> = {
    relevance:    'unique_scans_n',
    name_asc:     'product_name',
    name_desc:    'product_name',
    calories_asc: 'energy-kcal_100g',
    calories_desc:'energy-kcal_100g',
    protein_desc: 'proteins_100g',
  }
  return map[sortBy]
}

function buildSortOrder(sortBy: SearchFilters['sortBy']): 'asc' | 'desc' {
  return sortBy === 'name_asc' || sortBy === 'calories_asc' ? 'asc' : 'desc'
}

const PRODUCT_FIELDS = [
  'id', 'product_name', 'brands', 'categories', 'image_url', 'image_thumb_url',
  'nutriments', 'nutrition_grades', 'ecoscore_grade', 'nova_group',
  'quantity', 'serving_size', 'ingredients_text', 'allergens', 'labels', 'countries',
].join(',')

// ── API calls ─────────────────────────────────────────────────────────────────

export async function searchFoods(filters: SearchFilters): Promise<SearchResponse> {
  const params: Record<string, string | number> = {
    search_terms:  filters.query || 'food',
    page:          filters.page,
    page_size:     PAGE_SIZE,
    sort_by:       buildSortParam(filters.sortBy),
    sort_order:    buildSortOrder(filters.sortBy),
    fields:        PRODUCT_FIELDS,
    json:          1,
  }

  if (filters.nutritionGrade) {
    params.nutrition_grades_tags = filters.nutritionGrade
  }
  if (filters.category) {
    params.categories_tags = `en:${filters.category}`
  }

  const { data } = await client.get<SearchResponse>('/cgi/search.pl', { params })
  // Normalise: ensure each product has an id field
  data.products = (data.products ?? []).map(p => ({
    ...p,
    id: (p as Product & { _id?: string })._id ?? p.id ?? '',
  }))
  return data
}

export async function getFoodById(id: string): Promise<Product> {
  const { data } = await client.get<{ product: Product; status: number }>(
    `/api/v0/product/${id}.json`,
  )
  if (data.status !== 1) throw new Error('Product not found')
  return { ...data.product, id }
}

export async function searchByCategory(category: string, page = 1): Promise<SearchResponse> {
  return searchFoods({
    query: '',
    category,
    nutritionGrade: '',
    sortBy: 'relevance',
    page,
  })
}

export async function getFeaturedFoods(): Promise<Product[]> {
  const categories = ['fruits', 'vegetables', 'cereals']
  const results = await Promise.allSettled(
    categories.map(cat => searchByCategory(cat, 1)),
  )
  return results
    .flatMap(r => (r.status === 'fulfilled' ? r.value.products.slice(0, 4) : []))
    .filter(p => p.product_name && p.image_thumb_url)
}
