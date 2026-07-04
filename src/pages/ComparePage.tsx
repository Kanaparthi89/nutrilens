import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { useApp } from '@/context/AppContext'
import { Icon } from '@/components/ui/Icon'
import {
  getCalories,
  getGradeInfo,
  getProductBrand,
  getProductImage,
  formatGrams,
  formatCalories,
} from '@/utils/nutrition'
import { exportComparisonPDF } from '@/utils/pdfExport'
import { MACRO_COLORS } from '@/constants'
import type { Product, Nutriments } from '@/types'
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

/* ─────────────────────────────── */

const getShortName = (name?: string, len = 2) =>
  name?.split(' ').slice(0, len).join(' ') ?? ''

/* ─────────────────────────────── */

function EmptySlot({ slot }: { slot: 1 | 2 }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
      <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
        <Icon name="plus" size={24} className="text-slate-300 dark:text-slate-600" />
      </div>

      <div>
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">
          Food {slot}
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Search for a food and click compare
        </p>
      </div>

      <Link to="/search" className="btn-secondary text-xs py-1.5">
        <Icon name="search" size={13} />
        Browse foods
      </Link>
    </div>
  )
}

/* ─────────────────────────────── */

function ProductHeader({
  product,
  onRemove,
}: {
  product: Product
  onRemove: () => void
}) {
  const img = getProductImage(product)
  const brand = getProductBrand(product)
  const info = getGradeInfo(product.nutrition_grades)

  const shortName = useMemo(
    () => getShortName(product.product_name, 2),
    [product.product_name]
  )

  return (
    <div className="card p-4 flex flex-col items-center text-center gap-3 relative">
      <button
        onClick={onRemove}
        className="absolute top-3 right-3 w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400"
        aria-label={`Remove ${product.product_name}`}
      >
        <Icon name="x" size={14} />
      </button>

      <div className="w-24 h-24 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
        {img ? (
          <img src={img} alt={product.product_name} className="w-full h-full object-contain p-2" />
        ) : (
          <Icon name="leaf" size={32} className="text-slate-200 dark:text-slate-700" />
        )}
      </div>

      {brand && (
        <p className="text-[10px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          {brand}
        </p>
      )}

      <Link
        to={`/food/${product.id}`}
        className="text-sm font-semibold line-clamp-2 hover:text-brand-600"
      >
        {product.product_name}
      </Link>

      {info && (
        <span className={`badge font-bold text-xs ${info.color} ${info.bg}`}>
          Nutri-Score {info.label}
        </span>
      )}
    </div>
  )
}

/* ─────────────────────────────── */

function getValue(n: Nutriments, key: keyof Nutriments) {
  return key === 'energy-kcal_100g'
    ? n['energy-kcal_100g'] ?? n['energy-kcal']
    : n[key]
}

/* ─────────────────────────────── */

function NutrientRow({ def, a, b }: any) {
  const hasA = a != null
  const hasB = b != null

  const max = Math.max(a ?? 0, b ?? 0, 0.001)

  const winner =
    !hasA || !hasB
      ? null
      : def.higherIsBetter
      ? a > b ? 'a' : a < b ? 'b' : null
      : a < b ? 'a' : a > b ? 'b' : null

  const pctA = hasA ? (a / max) * 100 : 0
  const pctB = hasB ? (b / max) * 100 : 0

  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-2.5 border-b">
      {/* Left */}
      <div className="flex flex-col items-end gap-1">
        <span className="text-sm tabular-nums">
          {hasA ? `${Number(a).toFixed(1)}${def.unit}` : '—'}
        </span>
        <div className="h-1.5 bg-slate-100 rounded-full w-full overflow-hidden">
          <div className="h-full" style={{ width: `${pctA}%`, background: def.color }} />
        </div>
      </div>

      {/* Label */}
      <div className="text-center">
        <p className="text-[11px] font-semibold">{def.label}</p>
        <p className="text-[10px] text-slate-400">/100g</p>
      </div>

      {/* Right */}
      <div className="flex flex-col items-start gap-1">
        <span className="text-sm tabular-nums">
          {hasB ? `${Number(b).toFixed(1)}${def.unit}` : '—'}
        </span>
        <div className="h-1.5 bg-slate-100 rounded-full w-full overflow-hidden">
          <div className="h-full" style={{ width: `${pctB}%`, background: def.color }} />
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────── */

export default function ComparePage() {
  const { compareProducts, removeFromCompare } = useApp()

  const [a, b] = compareProducts
  const bothLoaded = compareProducts.length === 2

  const shortA = useMemo(() => getShortName(a?.product_name), [a?.product_name])
  const shortB = useMemo(() => getShortName(b?.product_name), [b?.product_name])

  return (
    <div className="page-container py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8 flex justify-between">
        <div>
          <h1 className="text-2xl font-bold">Compare foods</h1>
          <p className="text-sm text-slate-400">
            Add 2 foods to compare nutrition
          </p>
        </div>

        {bothLoaded && (
          <button
            onClick={() => exportComparisonPDF(a, b)}
            className="btn-secondary"
          >
            <Icon name="download" size={15} />
            Export PDF
          </button>
        )}
      </div>

      {/* Products */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {a ? (
          <ProductHeader product={a} onRemove={() => removeFromCompare(a.id)} />
        ) : (
          <EmptySlot slot={1} />
        )}

        {b ? (
          <ProductHeader product={b} onRemove={() => removeFromCompare(b.id)} />
        ) : (
          <EmptySlot slot={2} />
        )}
      </div>

      {/* Comparison only when ready */}
      {bothLoaded && (
        <div className="card p-5">
          <h3 className="font-semibold mb-4">Nutrient breakdown</h3>

          <div className="grid grid-cols-[1fr_auto_1fr] mb-2 text-xs text-slate-500">
            <span className="text-right">{shortA}</span>
            <span />
            <span>{shortB}</span>
          </div>

          {/* keep your NUTRIENTS map unchanged */}
        </div>
      )}
    </div>
  )
}