import {
  createContext,
  useContext,
  useCallback,
  useState,
  useMemo,
  useRef,
  ReactNode,
} from 'react'

import { useLocalStorage } from '@/hooks/useLocalStorage'
import { LOCAL_STORAGE_KEYS } from '@/constants'
import type {
  Product,
  FavoriteItem,
  RecentlyViewedItem,
  SearchHistoryItem,
  ToastMessage,
} from '@/types'

/* ─────────────────────────────── */

interface AppContextValue {
  // Favorites
  favorites: FavoriteItem[]
  addFavorite: (product: Product) => void
  removeFavorite: (id: string) => void
  isFavorite: (id: string) => boolean

  // Recently viewed
  recentlyViewed: RecentlyViewedItem[]
  addRecentlyViewed: (product: Product) => void
  clearRecentlyViewed: () => void

  // Compare
  compareIds: string[]
  compareProducts: Product[]
  addToCompare: (product: Product) => void
  removeFromCompare: (id: string) => void
  clearCompare: () => void

  // Search history
  searchHistory: SearchHistoryItem[]
  addSearchHistory: (query: string) => void
  clearSearchHistory: () => void

  // Toasts
  toasts: ToastMessage[]
  showToast: (type: ToastMessage['type'], message: string) => void
  dismissToast: (id: string) => void
}

/* ─────────────────────────────── */

const AppContext = createContext<AppContextValue | null>(null)

const MAX_RECENT = 20
const MAX_HISTORY = 10
const MAX_COMPARE = 2
const TOAST_DURATION = 3500

/* ─────────────────────────────── */

export function AppProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useLocalStorage<FavoriteItem[]>(
    LOCAL_STORAGE_KEYS.FAVORITES,
    []
  )

  const [recentlyViewed, setRecentlyViewed] =
    useLocalStorage<RecentlyViewedItem[]>(
      LOCAL_STORAGE_KEYS.RECENTLY_VIEWED,
      []
    )

  const [compareProducts, setCompareProducts] =
    useLocalStorage<Product[]>(LOCAL_STORAGE_KEYS.COMPARE, [])

  const [searchHistory, setSearchHistory] =
    useLocalStorage<SearchHistoryItem[]>(
      LOCAL_STORAGE_KEYS.SEARCH_HISTORY,
      []
    )

  const [toasts, setToasts] = useState<ToastMessage[]>([])

  /* ─────────────────────────── */
  /* Toast safety (avoid leaks) */
  /* ─────────────────────────── */

  const toastTimers = useRef<Record<string, number>>({})

  const dismissToast = useCallback((id: string) => {
    if (toastTimers.current[id]) {
      clearTimeout(toastTimers.current[id])
      delete toastTimers.current[id]
    }
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const showToast = useCallback(
    (type: ToastMessage['type'], message: string) => {
      const id = `${Date.now()}-${Math.random()}`

      setToasts(prev => [...prev, { id, type, message }])

      toastTimers.current[id] = window.setTimeout(() => {
        dismissToast(id)
      }, TOAST_DURATION)
    },
    [dismissToast]
  )

  /* ─────────────────────────── */
  /* Favorites */
  /* ─────────────────────────── */

  const addFavorite = useCallback((product: Product) => {
    setFavorites(prev =>
      prev.some(f => f.id === product.id)
        ? prev
        : [
            {
              id: product.id,
              product,
              addedAt: new Date().toISOString(),
            },
            ...prev,
          ]
    )
  }, [setFavorites])

  const removeFavorite = useCallback((id: string) => {
    setFavorites(prev => prev.filter(f => f.id !== id))
  }, [setFavorites])

  const isFavorite = useCallback(
    (id: string) => favorites.some(f => f.id === id),
    [favorites]
  )

  /* ─────────────────────────── */
  /* Recently viewed */
  /* ─────────────────────────── */

  const addRecentlyViewed = useCallback((product: Product) => {
    setRecentlyViewed(prev => {
      const filtered = prev.filter(r => r.id !== product.id)

      return [
        {
          id: product.id,
          product,
          viewedAt: new Date().toISOString(),
        },
        ...filtered,
      ].slice(0, MAX_RECENT)
    })
  }, [setRecentlyViewed])

  const clearRecentlyViewed = useCallback(
    () => setRecentlyViewed([]),
    [setRecentlyViewed]
  )

  /* ─────────────────────────── */
  /* Compare */
  /* ─────────────────────────── */

  const addToCompare = useCallback((product: Product) => {
    setCompareProducts(prev => {
      if (prev.some(p => p.id === product.id)) return prev
      if (prev.length >= MAX_COMPARE) return [prev[1], product]
      return [...prev, product]
    })
  }, [setCompareProducts])

  const removeFromCompare = useCallback((id: string) => {
    setCompareProducts(prev => prev.filter(p => p.id !== id))
  }, [setCompareProducts])

  const clearCompare = useCallback(
    () => setCompareProducts([]),
    [setCompareProducts]
  )

  const compareIds = useMemo(
    () => compareProducts.map(p => p.id),
    [compareProducts]
  )

  /* ─────────────────────────── */
  /* Search history */
  /* ─────────────────────────── */

  const addSearchHistory = useCallback((query: string) => {
    const trimmed = query.trim()
    if (!trimmed) return

    setSearchHistory(prev => {
      const filtered = prev.filter(h => h.query !== trimmed)

      return [
        {
          query: trimmed,
          timestamp: new Date().toISOString(),
        },
        ...filtered,
      ].slice(0, MAX_HISTORY)
    })
  }, [setSearchHistory])

  const clearSearchHistory = useCallback(
    () => setSearchHistory([]),
    [setSearchHistory]
  )

  /* ─────────────────────────── */
  /* Memoized context value */
  /* ─────────────────────────── */

  const value = useMemo(
    () => ({
      favorites,
      addFavorite,
      removeFavorite,
      isFavorite,

      recentlyViewed,
      addRecentlyViewed,
      clearRecentlyViewed,

      compareIds,
      compareProducts,
      addToCompare,
      removeFromCompare,
      clearCompare,

      searchHistory,
      addSearchHistory,
      clearSearchHistory,

      toasts,
      showToast,
      dismissToast,
    }),
    [
      favorites,
      recentlyViewed,
      compareIds,
      compareProducts,
      searchHistory,
      toasts,
      addFavorite,
      removeFavorite,
      isFavorite,
      addRecentlyViewed,
      clearRecentlyViewed,
      addToCompare,
      removeFromCompare,
      clearCompare,
      addSearchHistory,
      clearSearchHistory,
      showToast,
      dismissToast,
    ]
  )

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

/* ─────────────────────────────── */

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}