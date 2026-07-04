import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDebounce } from '@/hooks/useDebounce'
import { useFoodSearch } from '@/hooks/useFoodSearch'
import { useApp } from '@/context/AppContext'
import { FoodCard } from '@/components/food/FoodCard'
import { FoodGridSkeleton } from '@/components/food/FoodCardSkeleton'
import { SearchFiltersBar } from '@/components/filters/SearchFilters'
import { Icon } from '@/components/ui/Icon'
import type { SearchFilters } from '@/types'

const DEFAULT_FILTERS: SearchFilters = {
  query: '',
  category: '',
  nutritionGrade: '',
  sortBy: 'relevance',
  page: 1,
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState({ query }: { query: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
        <Icon name="search" size={28} className="text-slate-300 dark:text-slate-600" />
      </div>
      <div>
        <p className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-1">
          No results for "{query}"
        </p>
        <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xs">
          Try a different spelling, fewer words, or remove some filters.
        </p>
      </div>
    </div>
  )
}

// ── Error state ───────────────────────────────────────────────────────────────
function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
      <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-950/30 flex items-center justify-center">
        <Icon name="warning" size={28} className="text-red-400" />
      </div>
      <div>
        <p className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-1">
          Something went wrong
        </p>
        <p className="text-sm text-slate-400 dark:text-slate-500 mb-4">
          Could not reach the food database. Check your connection and try again.
        </p>
        <button onClick={onRetry} className="btn-secondary">
          <Icon name="refresh" size={15} />
          Try again
        </button>
      </div>
    </div>
  )
}

// ── Idle / no query ───────────────────────────────────────────────────────────
function IdleState() {
  const SUGGESTIONS = ['Banana', 'Almond milk', 'Whole wheat bread', 'Salmon', 'Greek yogurt', 'Avocado']
  const [, setSearchParams] = useSearchParams()
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center gap-6">
      <div className="w-16 h-16 rounded-2xl bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center">
        <Icon name="leaf" size={28} className="text-brand-400" />
      </div>
      <div>
        <p className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-1">
          Search for a food
        </p>
        <p className="text-sm text-slate-400 dark:text-slate-500">
          Type in the search bar above to explore nutrition data.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {SUGGESTIONS.map(s => (
          <button
            key={s}
            onClick={() => setSearchParams({ q: s })}
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-brand-400 hover:text-brand-600 transition-all"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}

// ── Pagination ────────────────────────────────────────────────────────────────
function Pagination({
  page, pageCount, onChange,
}: { page: number; pageCount: number; onChange: (p: number) => void }) {
  if (pageCount <= 1) return null
  const pages = Array.from({ length: Math.min(pageCount, 7) }, (_, i) => {
    if (pageCount <= 7) return i + 1
    if (page <= 4) return i + 1
    if (page >= pageCount - 3) return pageCount - 6 + i
    return page - 3 + i
  })

  return (
    <nav aria-label="Search results pagination" className="flex items-center justify-center gap-1 mt-10">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className="btn-ghost px-2.5 py-2 disabled:opacity-30 disabled:cursor-not-allowed"
        aria-label="Previous page"
      >
        <Icon name="arrow-left" size={16} />
      </button>

      {pages[0] > 1 && (
        <>
          <PageBtn n={1} current={page} onClick={onChange} />
          {pages[0] > 2 && <span className="px-1 text-slate-400">…</span>}
        </>
      )}

      {pages.map(n => <PageBtn key={n} n={n} current={page} onClick={onChange} />)}

      {pages[pages.length - 1] < pageCount && (
        <>
          {pages[pages.length - 1] < pageCount - 1 && <span className="px-1 text-slate-400">…</span>}
          <PageBtn n={pageCount} current={page} onClick={onChange} />
        </>
      )}

      <button
        onClick={() => onChange(page + 1)}
        disabled={page === pageCount}
        className="btn-ghost px-2.5 py-2 disabled:opacity-30 disabled:cursor-not-allowed"
        aria-label="Next page"
      >
        <Icon name="arrow-right" size={16} />
      </button>
    </nav>
  )
}

function PageBtn({ n, current, onClick }: { n: number; current: number; onClick: (n: number) => void }) {
  return (
    <button
      onClick={() => onClick(n)}
      aria-current={n === current ? 'page' : undefined}
      className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${
        n === current
          ? 'bg-brand-600 text-white shadow-sm'
          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
      }`}
    >
      {n}
    </button>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { addSearchHistory } = useApp()

  // Sync filters from URL
  const [filters, setFilters] = useState<SearchFilters>({
    ...DEFAULT_FILTERS,
    query:          searchParams.get('q') ?? '',
    category:       searchParams.get('category') ?? '',
    nutritionGrade: searchParams.get('grade') ?? '',
    sortBy:         (searchParams.get('sort') as SearchFilters['sortBy']) ?? 'relevance',
    page:           Number(searchParams.get('page') ?? 1),
  })

  const [inputValue, setInputValue] = useState(filters.query)
  const debouncedQuery = useDebounce(inputValue, 400)

  // Apply debounced query → filters + URL
  useEffect(() => {
    if (debouncedQuery === filters.query) return
    const next = { ...filters, query: debouncedQuery, page: 1 }
    setFilters(next)
    syncUrl(next)
    if (debouncedQuery.trim()) addSearchHistory(debouncedQuery.trim())
  }, [debouncedQuery]) // eslint-disable-line react-hooks/exhaustive-deps

  const syncUrl = useCallback((f: SearchFilters) => {
    const p: Record<string, string> = {}
    if (f.query)          p.q        = f.query
    if (f.category)       p.category = f.category
    if (f.nutritionGrade) p.grade    = f.nutritionGrade
    if (f.sortBy !== 'relevance') p.sort = f.sortBy
    if (f.page > 1)       p.page     = String(f.page)
    setSearchParams(p, { replace: true })
  }, [setSearchParams])

  const patchFilters = useCallback((patch: Partial<SearchFilters>) => {
    setFilters(prev => {
      const next = { ...prev, ...patch }
      syncUrl(next)
      return next
    })
  }, [syncUrl])

  const resetFilters = useCallback(() => {
    const next = { ...DEFAULT_FILTERS, query: filters.query }
    setFilters(next)
    setInputValue(next.query)
    syncUrl(next)
  }, [filters.query, syncUrl])

  const { data, isLoading, isError, isFetching, refetch } = useFoodSearch(
    filters,
    filters.query.trim().length >= 1,
  )

  const showSkeleton = isLoading || (isFetching && !data)
  const products = data?.products ?? []
  const pageCount = data?.page_count ?? 1

  return (
    <div className="page-container py-8 animate-fade-in">
      {/* Search input */}
      <div className="mb-6">
        <div className="relative max-w-2xl">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            {isLoading || isFetching
              ? <div className="w-4 h-4 rounded-full border-2 border-brand-300 border-t-brand-600 animate-spin" />
              : <Icon name="search" size={18} />
            }
          </div>
          <input
            type="search"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            placeholder="Search foods, brands, categories…"
            aria-label="Search foods"
            className="input-base pl-11 py-3.5 text-base pr-10"
            autoFocus
          />
          {inputValue && (
            <button
              onClick={() => { setInputValue(''); patchFilters({ query: '', page: 1 }) }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Clear search"
            >
              <Icon name="x" size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Filters bar */}
      <div className="mb-6">
        <SearchFiltersBar
          filters={filters}
          total={data?.count}
          onChange={patchFilters}
          onReset={resetFilters}
        />
      </div>

      {/* Results */}
      {showSkeleton ? (
        <FoodGridSkeleton count={24} />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : filters.query.trim().length < 1 ? (
        <IdleState />
      ) : products.length === 0 ? (
        <EmptyState query={filters.query} />
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map(product => (
              <FoodCard key={product.id} product={product} />
            ))}
          </div>
          <Pagination
            page={filters.page}
            pageCount={pageCount}
            onChange={p => {
              patchFilters({ page: p })
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        </>
      )}
    </div>
  )
}
