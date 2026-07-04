import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { searchFoods } from '@/services/foodApi'
import type { SearchFilters } from '@/types'

export function useFoodSearch(filters: SearchFilters, enabled = true) {
  return useQuery({
    queryKey: ['foods', 'search', filters],
    queryFn:  () => searchFoods(filters),
    enabled:  enabled && filters.query.trim().length >= 1,
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 3,
  })
}
