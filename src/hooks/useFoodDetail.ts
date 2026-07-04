import { useQuery } from '@tanstack/react-query'
import { getFoodById } from '@/services/foodApi'

export function useFoodDetail(id: string | undefined) {
  return useQuery({
    queryKey: ['foods', 'detail', id],
    queryFn:  () => getFoodById(id!),
    enabled:  !!id,
    staleTime: 1000 * 60 * 10,
  })
}
