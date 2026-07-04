import { useApp } from '@/context/AppContext'
import type { Product } from '@/types'
import { useCallback } from 'react'

export function useRecentlyViewed() {
  const { recentlyViewed, addRecentlyViewed, clearRecentlyViewed } = useApp()

  const track = useCallback((product: Product) => {
    addRecentlyViewed(product)
  }, [addRecentlyViewed])

  return { recentlyViewed, track, clearRecentlyViewed }
}
