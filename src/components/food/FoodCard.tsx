import { memo } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'
import { useApp } from '@/context/AppContext'
import { useFavorites } from '@/hooks/useFavorites'
import {
  getCalories, formatGrams, getGradeInfo,
  getProductImage, getProductBrand, truncate,
} from '@/utils/nutrition'
import type { Product } from '@/types'

interface FoodCardProps {
  product: Product
  /** show the compare toggle (hidden on compare page itself) */
  showCompare?: boolean
}

function GradeBadge({ grade }: { grade?: string }) {
  const info = getGradeInfo(grade)
  if (!info) return null
  return (
    <span
      className={`badge font-bold text-[11px] ${info.color} ${info.bg}`}
      title={`Nutri-Score ${info.label}`}
      aria-label={`Nutri-Score ${info.label}`}
    >
      {info.label}
    </span>
  )
}

function MacroChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{value}</span>
      <span className="text-[10px] text-slate-400 dark:text-slate-500">{label}</span>
    </div>
  )
}

function FoodCardImpl({ product, showCompare = true }: FoodCardProps) {
  const { toggle, isFavorite } = useFavorites()
  const { compareIds, addToCompare, removeFromCompare, showToast } = useApp()

  const isCompared = compareIds.includes(product.id)
  const fav = isFavorite(product.id)
  const img = getProductImage(product)
  const brand = getProductBrand(product)
  const calories = getCalories(product.nutriments)
  const n = product.nutriments

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault()
    if (isCompared) {
      removeFromCompare(product.id)
    } else if (compareIds.length >= 2) {
      showToast('info', 'Compare is full — remove one first')
    } else {
      addToCompare(product)
      showToast('success', 'Added to compare')
    }
  }

  const handleFav = (e: React.MouseEvent) => {
    e.preventDefault()
    toggle(product)
  }

  return (
    <Link
      to={`/food/${product.id}`}
      className="card-hover group flex flex-col overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      aria-label={`View ${product.product_name}`}
    >
      {/* Image area */}
      <div className="relative h-40 bg-slate-50 dark:bg-slate-800 overflow-hidden">
        {img ? (
          <img
            src={img}
            alt={product.product_name}
            loading="lazy"
            className="w-full h-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
            onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Icon name="leaf" size={32} className="text-slate-200 dark:text-slate-700" />
          </div>
        )}

        {/* Action buttons */}
        <div className="absolute top-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleFav}
            aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
            className="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center hover:bg-brand-50 dark:hover:bg-brand-900/30 transition-colors"
          >
            <Icon
              name={fav ? 'heart-filled' : 'heart'}
              size={14}
              className={fav ? 'text-red-500' : 'text-slate-400'}
            />
          </button>

          {showCompare && (
            <button
              onClick={handleCompare}
              aria-label={isCompared ? 'Remove from compare' : 'Add to compare'}
              className={`w-7 h-7 rounded-lg shadow-sm flex items-center justify-center transition-colors
                ${isCompared
                  ? 'bg-brand-500 text-white'
                  : 'bg-white dark:bg-slate-800 text-slate-400 hover:bg-brand-50 dark:hover:bg-brand-900/30'
                }`}
            >
              <Icon name="scale" size={13} />
            </button>
          )}
        </div>

        {/* Grade badge */}
        <div className="absolute top-2 left-2">
          <GradeBadge grade={product.nutrition_grades} />
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        {/* Name + brand */}
        <div className="flex-1">
          {brand && (
            <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400 mb-0.5">
              {truncate(brand, 24)}
            </p>
          )}
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-snug line-clamp-2">
            {product.product_name || 'Unknown product'}
          </h3>
        </div>

        {/* Macro strip */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700/50">
          <MacroChip
            label="kcal"
            value={calories != null ? String(Math.round(calories)) : '—'}
          />
          <div className="w-px h-6 bg-slate-100 dark:bg-slate-700" />
          <MacroChip label="protein" value={formatGrams(n.proteins_100g)} />
          <div className="w-px h-6 bg-slate-100 dark:bg-slate-700" />
          <MacroChip label="carbs"   value={formatGrams(n.carbohydrates_100g)} />
          <div className="w-px h-6 bg-slate-100 dark:bg-slate-700" />
          <MacroChip label="fat"     value={formatGrams(n.fat_100g)} />
        </div>
      </div>
    </Link>
  )
}

// Memoized — FoodCard renders in grids of 24+; only re-render when the
// product identity or compare visibility actually changes. Favorite/compare
// state is read from context inside the component, so toggling those for
// OTHER cards won't trigger a re-render of this one.
export const FoodCard = memo(FoodCardImpl, (prev, next) =>
  prev.product.id === next.product.id &&
  prev.showCompare === next.showCompare,
)
