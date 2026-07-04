import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useFoodDetail } from '@/hooks/useFoodDetail'
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed'
import { useFavorites } from '@/hooks/useFavorites'
import { useApp } from '@/context/AppContext'
import { NutritionTable } from '@/components/food/NutritionTable'
import { MacroPieChart, NutritionBarChart } from '@/components/food/MacroChart'
import { Skeleton } from '@/components/ui/Skeleton'
import { Icon } from '@/components/ui/Icon'
import {
  formatCalories, formatGrams, getCalories,
  getGradeInfo, getProductBrand, getProductImage,
} from '@/utils/nutrition'
import { useEffect } from 'react'

// ── Loading skeleton ──────────────────────────────────────────────────────────
function DetailSkeleton() {
  return (
    <div className="page-container py-8 animate-fade-in">
      <Skeleton className="h-4 w-32 mb-6" />
      <div className="grid lg:grid-cols-[340px_1fr] gap-8">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-72 w-full rounded-2xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
        <div className="flex flex-col gap-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-5 w-1/3" />
          <div className="grid grid-cols-4 gap-3 mt-2">
            {[0,1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-2xl" />)}
          </div>
          <Skeleton className="h-64 w-full rounded-2xl mt-2" />
        </div>
      </div>
    </div>
  )
}

// ── Error state ───────────────────────────────────────────────────────────────
function DetailError() {
  const navigate = useNavigate()
  return (
    <div className="page-container py-24 flex flex-col items-center gap-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-950/30 flex items-center justify-center">
        <Icon name="warning" size={28} className="text-red-400" />
      </div>
      <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">Product not found</p>
      <p className="text-sm text-slate-400 max-w-xs">
        This product may have been removed or the ID is incorrect.
      </p>
      <button onClick={() => navigate(-1)} className="btn-secondary mt-2">
        <Icon name="arrow-left" size={15} /> Go back
      </button>
    </div>
  )
}

// ── Macro stat card ───────────────────────────────────────────────────────────
function MacroStat({
  label, value, unit, color,
}: { label: string; value: string; unit: string; color: string }) {
  return (
    <div className="card flex flex-col items-center py-4 px-3 gap-1 text-center">
      <span className="section-label">{label}</span>
      <span className="text-xl font-bold text-slate-900 dark:text-white leading-none">{value}</span>
      <span className="text-xs" style={{ color }}>{unit}</span>
    </div>
  )
}

// ── Grade badge (large) ───────────────────────────────────────────────────────
function GradePanel({ grade }: { grade?: string }) {
  const info = getGradeInfo(grade)
  if (!info) return null
  return (
    <div className={`flex items-center gap-3 p-4 rounded-xl border ${info.bg} ${info.color.replace('text-', 'border-').replace('700','200').replace('600','200')}`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl font-black ${info.bg} ${info.color}`}>
        {info.label}
      </div>
      <div>
        <p className={`text-sm font-semibold ${info.color}`}>Nutri-Score {info.label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">Nutritional quality indicator</p>
      </div>
    </div>
  )
}

// ── Serving size slider ───────────────────────────────────────────────────────
function ServingControl({ grams, onChange }: { grams: number; onChange: (g: number) => void }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Serving size</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onChange(Math.max(10, grams - 10))}
            className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Decrease serving"
          >
            <Icon name="minus" size={13} />
          </button>
          <span className="text-sm font-mono font-semibold text-slate-800 dark:text-slate-100 w-14 text-center">
            {grams}g
          </span>
          <button
            onClick={() => onChange(Math.min(1000, grams + 10))}
            className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Increase serving"
          >
            <Icon name="plus" size={13} />
          </button>
        </div>
      </div>
      <input
        type="range"
        min={10} max={500} step={5}
        value={grams}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full accent-brand-600"
        aria-label="Serving size slider"
      />
      <div className="flex justify-between text-[10px] text-slate-400 mt-1">
        <span>10g</span><span>250g</span><span>500g</span>
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function FoodDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: product, isLoading, isError } = useFoodDetail(id)
  const { track } = useRecentlyViewed()
  const { toggle, isFavorite } = useFavorites()
  const { addToCompare, compareIds, removeFromCompare, showToast } = useApp()
  const [servingGrams, setServingGrams] = useState(100)

  // Track view
  useEffect(() => {
    if (product) track(product)
  }, [product]) // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading) return <DetailSkeleton />
  if (isError || !product) return <DetailError />

  const img = getProductImage(product)
  const brand = getProductBrand(product)
  const n = product.nutriments
  const calories = getCalories(n)
  const fav = isFavorite(product.id)
  const inCompare = compareIds.includes(product.id)

  const handleCompare = () => {
    if (inCompare) {
      removeFromCompare(product.id)
      showToast('info', 'Removed from compare')
    } else if (compareIds.length >= 2) {
      showToast('info', 'Compare is full — remove one first')
    } else {
      addToCompare(product)
      showToast('success', 'Added to compare')
    }
  }

  return (
    <div className="page-container py-8 animate-fade-in">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-slate-400 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="hover:text-slate-600 dark:hover:text-slate-200 transition-colors flex items-center gap-1"
        >
          <Icon name="arrow-left" size={14} />
          Back
        </button>
        <span>/</span>
        <Link to="/search" className="hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
          Search
        </Link>
        <span>/</span>
        <span className="text-slate-600 dark:text-slate-300 truncate max-w-[200px]">
          {product.product_name}
        </span>
      </nav>

      <div className="grid lg:grid-cols-[340px_1fr] gap-8">
        {/* ── Left column ── */}
        <div className="flex flex-col gap-4">
          {/* Product image */}
          <div className="card flex items-center justify-center h-72 overflow-hidden bg-white dark:bg-slate-800">
            {img ? (
              <img
                src={img.replace('thumb', 'display') || img}
                alt={product.product_name}
                className="max-h-full max-w-full object-contain p-4"
                onError={e => {
                  const t = e.currentTarget
                  t.src = img
                }}
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-slate-200 dark:text-slate-700">
                <Icon name="leaf" size={48} />
                <span className="text-sm text-slate-400">No image</span>
              </div>
            )}
          </div>

          {/* Grade */}
          <GradePanel grade={product.nutrition_grades} />

          {/* Action buttons */}
          <button
            onClick={() => toggle(product)}
            className={`btn-secondary justify-center w-full ${fav ? 'text-red-500 dark:text-red-400 border-red-200 dark:border-red-900' : ''}`}
          >
            <Icon name={fav ? 'heart-filled' : 'heart'} size={16} className={fav ? 'text-red-500' : ''} />
            {fav ? 'Saved to favorites' : 'Save to favorites'}
          </button>

          <button
            onClick={handleCompare}
            className={`btn-secondary justify-center w-full ${inCompare ? 'text-brand-600 dark:text-brand-400 border-brand-200 dark:border-brand-800' : ''}`}
          >
            <Icon name="scale" size={16} />
            {inCompare ? 'In compare' : 'Add to compare'}
          </button>

          {/* Meta info */}
          {(product.quantity || product.serving_size || product.labels) && (
            <div className="card p-4 flex flex-col gap-2">
              <p className="section-label mb-1">Product info</p>
              {product.quantity && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Quantity</span>
                  <span className="font-medium text-slate-700 dark:text-slate-200">{product.quantity}</span>
                </div>
              )}
              {product.serving_size && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Serving size</span>
                  <span className="font-medium text-slate-700 dark:text-slate-200">{product.serving_size}</span>
                </div>
              )}
              {product.countries && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Country</span>
                  <span className="font-medium text-slate-700 dark:text-slate-200 text-right max-w-[160px] truncate">
                    {product.countries.split(',')[0]}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Right column ── */}
        <div className="flex flex-col gap-6">
          {/* Header */}
          <div>
            {brand && (
              <p className="text-sm font-semibold text-brand-600 dark:text-brand-400 mb-1 uppercase tracking-wide">
                {brand}
              </p>
            )}
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white leading-tight mb-2">
              {product.product_name}
            </h1>
            {product.categories && (
              <p className="text-sm text-slate-400 dark:text-slate-500 line-clamp-1">
                {product.categories.split(',').slice(0, 3).map(c => c.trim()).join(' · ')}
              </p>
            )}
          </div>

          {/* Macro stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <MacroStat
              label="Calories"
              value={calories != null ? String(Math.round(calories)) : '—'}
              unit="kcal / 100g"
              color="#f59e0b"
            />
            <MacroStat
              label="Protein"
              value={n.proteins_100g != null ? n.proteins_100g.toFixed(1) : '—'}
              unit="g / 100g"
              color="#3b82f6"
            />
            <MacroStat
              label="Carbs"
              value={n.carbohydrates_100g != null ? n.carbohydrates_100g.toFixed(1) : '—'}
              unit="g / 100g"
              color="#8b5cf6"
            />
            <MacroStat
              label="Fat"
              value={n.fat_100g != null ? n.fat_100g.toFixed(1) : '—'}
              unit="g / 100g"
              color="#ef4444"
            />
          </div>

          {/* Serving slider */}
          <ServingControl grams={servingGrams} onChange={setServingGrams} />

          {/* Nutrition table (scales with serving) */}
          <NutritionTable nutriments={n} servingGrams={servingGrams} />

          {/* Charts */}
          <MacroPieChart nutriments={n} />
          <NutritionBarChart nutriments={n} />

          {/* Ingredients */}
          {product.ingredients_text && (
            <div className="card p-5">
              <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm mb-3">
                Ingredients
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {product.ingredients_text}
              </p>
            </div>
          )}

          {/* Allergens */}
          {product.allergens && product.allergens.trim() && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Icon name="warning" size={15} className="text-amber-600 dark:text-amber-400" />
                <span className="text-sm font-semibold text-amber-700 dark:text-amber-300">Allergens</span>
              </div>
              <p className="text-sm text-amber-700 dark:text-amber-400">
                {product.allergens.replace(/en:/g, '').replace(/,/g, ', ')}
              </p>
            </div>
          )}

          {/* Open Food Facts link */}
          <a
            href={`https://world.openfoodfacts.org/product/${product.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost text-sm self-start"
          >
            <Icon name="external-link" size={14} />
            View on Open Food Facts
          </a>
        </div>
      </div>
    </div>
  )
}
