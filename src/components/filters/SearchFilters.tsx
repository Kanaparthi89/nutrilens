import { Icon } from '@/components/ui/Icon'
import { SORT_OPTIONS, CATEGORY_OPTIONS, GRADE_OPTIONS } from '@/constants'
import type { SearchFilters as Filters } from '@/types'

interface Props {
  filters: Filters
  total?: number
  onChange: (patch: Partial<Filters>) => void
  onReset: () => void
}

interface SelectProps {
  label: string
  value: string
  options: readonly { value: string; label: string }[]
  onChange: (v: string) => void
}

function FilterSelect({ label, value, options, onChange }: SelectProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-0.5">
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          className="input-base pr-8 appearance-none cursor-pointer text-sm py-2"
          aria-label={label}
        >
          {options.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
          <Icon name="chevron-down" size={13} />
        </div>
      </div>
    </div>
  )
}

function ActiveChips({ filters, onChange }: Pick<Props, 'filters' | 'onChange'>) {
  const chips: { label: string; clear: () => void }[] = []

  if (filters.nutritionGrade) {
    const opt = GRADE_OPTIONS.find(o => o.value === filters.nutritionGrade)
    chips.push({ label: `Grade: ${opt?.label ?? filters.nutritionGrade}`, clear: () => onChange({ nutritionGrade: '', page: 1 }) })
  }
  if (filters.category) {
    const opt = CATEGORY_OPTIONS.find(o => o.value === filters.category)
    chips.push({ label: opt?.label ?? filters.category, clear: () => onChange({ category: '', page: 1 }) })
  }
  if (filters.sortBy !== 'relevance') {
    const opt = SORT_OPTIONS.find(o => o.value === filters.sortBy)
    chips.push({ label: `Sort: ${opt?.label}`, clear: () => onChange({ sortBy: 'relevance', page: 1 }) })
  }

  if (!chips.length) return null
  return (
    <div className="flex flex-wrap gap-2 mt-3" role="list" aria-label="Active filters">
      {chips.map(chip => (
        <span
          key={chip.label}
          role="listitem"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 border border-brand-100 dark:border-brand-800"
        >
          {chip.label}
          <button
            onClick={chip.clear}
            aria-label={`Remove ${chip.label} filter`}
            className="hover:text-brand-900 dark:hover:text-brand-100 transition-colors"
          >
            <Icon name="x" size={11} />
          </button>
        </span>
      ))}
    </div>
  )
}

export function SearchFiltersBar({ filters, total, onChange, onReset }: Props) {
  const hasActiveFilters =
    filters.nutritionGrade !== '' ||
    filters.category !== '' ||
    filters.sortBy !== 'relevance'

  return (
    <div className="card p-4">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
        {/* Filter icon + label */}
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 shrink-0 self-end pb-2">
          <Icon name="filter" size={15} />
          <span className="text-sm font-medium hidden sm:inline">Filters</span>
        </div>

        {/* Selects */}
        <div className="flex flex-1 flex-wrap gap-3">
          <div className="min-w-[140px] flex-1">
            <FilterSelect
              label="Category"
              value={filters.category}
              options={CATEGORY_OPTIONS}
              onChange={v => onChange({ category: v, page: 1 })}
            />
          </div>
          <div className="min-w-[130px] flex-1">
            <FilterSelect
              label="Nutri-Score"
              value={filters.nutritionGrade}
              options={GRADE_OPTIONS}
              onChange={v => onChange({ nutritionGrade: v, page: 1 })}
            />
          </div>
          <div className="min-w-[140px] flex-1">
            <FilterSelect
              label="Sort by"
              value={filters.sortBy}
              options={SORT_OPTIONS}
              onChange={v => onChange({ sortBy: v as Filters['sortBy'], page: 1 })}
            />
          </div>
        </div>

        {/* Results count + reset */}
        <div className="flex items-end gap-3 shrink-0">
          {total !== undefined && (
            <span className="text-sm text-slate-400 dark:text-slate-500 pb-2 whitespace-nowrap">
              {total.toLocaleString()} results
            </span>
          )}
          {hasActiveFilters && (
            <button
              onClick={onReset}
              className="btn-ghost py-2 text-xs text-slate-500 self-end"
              aria-label="Reset all filters"
            >
              <Icon name="refresh" size={13} />
              Reset
            </button>
          )}
        </div>
      </div>

      <ActiveChips filters={filters} onChange={onChange} />
    </div>
  )
}
