import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '@/context/AppContext'
import { FoodCard } from '@/components/food/FoodCard'
import { Icon } from '@/components/ui/Icon'
import { exportFavoritesPDF } from '@/utils/pdfExport'

type SortKey = 'newest' | 'oldest' | 'name'

function EmptyFavorites() {
  return (
    <div className="flex flex-col items-center justify-center py-28 text-center gap-5">
      <div className="w-20 h-20 rounded-3xl bg-red-50 dark:bg-red-950/30 flex items-center justify-center">
        <Icon name="heart" size={36} className="text-red-200 dark:text-red-900" />
      </div>
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          No favorites yet
        </h2>
        <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xs leading-relaxed">
          Browse foods and tap the heart icon on any product card to save it here.
        </p>
      </div>
      <Link to="/search" className="btn-primary mt-2">
        <Icon name="search" size={15} />
        Explore foods
      </Link>
    </div>
  )
}

export default function FavoritesPage() {
  const { favorites, removeFavorite } = useApp()
  const [sort, setSort] = useState<SortKey>('newest')
  const [confirmClear, setConfirmClear] = useState(false)
  const { showToast } = useApp()

  const sorted = [...favorites].sort((a, b) => {
    if (sort === 'newest') return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
    if (sort === 'oldest') return new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime()
    return a.product.product_name.localeCompare(b.product.product_name)
  })

  const handleClearAll = () => {
    if (!confirmClear) { setConfirmClear(true); return }
    favorites.forEach(f => removeFavorite(f.id))
    setConfirmClear(false)
    showToast('info', 'All favorites cleared')
  }

  return (
    <div className="page-container py-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <p className="section-label mb-1">Your collection</p>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Favorites
            {favorites.length > 0 && (
              <span className="ml-2 text-base font-normal text-slate-400">
                ({favorites.length})
              </span>
            )}
          </h1>
        </div>

        {favorites.length > 0 && (
          <div className="flex items-center gap-3">
            {/* Sort */}
            <div className="relative">
              <select
                value={sort}
                onChange={e => setSort(e.target.value as SortKey)}
                className="input-base py-2 pr-8 appearance-none text-sm cursor-pointer"
                aria-label="Sort favorites"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="name">Name A–Z</option>
              </select>
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <Icon name="chevron-down" size={13} />
              </div>
            </div>

            {/* Export */}
            <button onClick={() => exportFavoritesPDF(sorted)} className="btn-secondary text-sm">
              <Icon name="download" size={14} />
              Export PDF
            </button>

            {/* Clear all */}
            <button
              onClick={handleClearAll}
              onBlur={() => setConfirmClear(false)}
              className={`btn-ghost text-sm transition-colors ${
                confirmClear ? 'text-red-500 dark:text-red-400' : 'text-slate-500'
              }`}
            >
              <Icon name="trash" size={14} />
              {confirmClear ? 'Confirm clear?' : 'Clear all'}
            </button>
          </div>
        )}
      </div>

      {/* Grid */}
      {favorites.length === 0 ? (
        <EmptyFavorites />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {sorted.map(({ product, addedAt }) => (
            <div key={product.id} className="flex flex-col gap-1">
              <FoodCard product={product} />
              <p className="text-[10px] text-slate-400 dark:text-slate-500 px-1">
                Saved {new Date(addedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
