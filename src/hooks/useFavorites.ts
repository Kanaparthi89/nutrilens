import { useCallback } from 'react'
import { useApp } from '@/context/AppContext'
import type { Product } from '@/types'

export function useFavorites() {
  const { favorites, addFavorite, removeFavorite, isFavorite, showToast } = useApp()

  const toggle = useCallback((product: Product) => {
    if (isFavorite(product.id)) {
      removeFavorite(product.id)
      showToast('info', 'Removed from favorites')
    } else {
      addFavorite(product)
      showToast('success', 'Added to favorites')
    }
  }, [isFavorite, addFavorite, removeFavorite, showToast])

  return { favorites, toggle, isFavorite }
}
