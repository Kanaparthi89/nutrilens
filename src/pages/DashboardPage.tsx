import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useMealPlan } from '@/hooks/useMealPlan'
import { useApp } from '@/context/AppContext'
import { Icon } from '@/components/ui/Icon'
import { MACRO_COLORS, MEAL_TYPES } from '@/constants'
import { getCalories, getProductImage, getProductBrand, formatGrams, scaleNutrients } from '@/utils/nutrition'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts'

const DAILY_GOAL = 2000

// ── Helpers ───────────────────────────────────────────────────────────────────
function getLast7Days(): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return d.toISOString().slice(0, 10)
  })
}

function shortDay(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString(undefined, { weekday: 'short' })
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({
  label, value, unit, icon, color, sub,
}: {
  label: string; value: string; unit: string
  icon: Parameters<typeof Icon>[0]['name']
  color: string; sub?: string
}) {
  return (
    <div className="card p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="section-label">{label}</span>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${color}18` }}>
          <Icon name={icon} size={16} style={{ color }} />
        </div>
      </div>
      <div>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-slate-900 dark:text-white">{value}</span>
          <span className="text-sm text-slate-400">{unit}</span>
        </div>
        {sub && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{sub}</p>}
      </div>
    </div>
  )
}

// ── Weekly calorie bar chart ───────────────────────────────────────────────────
function WeeklyCaloriesChart({ data }: {
  data: { day: string; calories: number; date: string }[]
}) {
  const CustomTooltip = ({ active, payload, label }: {
    active?: boolean
    payload?: { value: number }[]
    label?: string
  }) => {
    if (!active || !payload?.length) return null
    return (
      <div className="card px-3 py-2 text-xs shadow-lg">
        <p className="font-semibold text-slate-700 dark:text-slate-200 mb-0.5">{label}</p>
        <p className="text-slate-500">{payload[0].value} kcal</p>
        {payload[0].value > 0 && (
          <p className="text-slate-400 mt-0.5">
            {payload[0].value >= DAILY_GOAL ? '✓ Goal met' : `${DAILY_GOAL - payload[0].value} kcal under goal`}
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">Weekly calories</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Last 7 days vs {DAILY_GOAL} kcal goal</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: MACRO_COLORS.calories }} />
          <span className="text-xs text-slate-400">Calories</span>
          <div className="w-2.5 h-2.5 rounded-sm border-2 border-dashed border-slate-300 dark:border-slate-600 ml-2" />
          <span className="text-xs text-slate-400">Goal</span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-100 dark:text-slate-800" />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 11, fill: 'currentColor' }}
            className="text-slate-500"
            axisLine={false} tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'currentColor' }}
            className="text-slate-400"
            axisLine={false} tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(148,163,184,0.06)' }} />
          {/* Goal reference line rendered as a custom bar at 0 width */}
          <Bar dataKey="calories" radius={[5, 5, 0, 0]} maxBarSize={40}>
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.calories === 0
                  ? 'var(--slate-100, #f1f5f9)'
                  : entry.calories >= DAILY_GOAL
                    ? MACRO_COLORS.calories
                    : `${MACRO_COLORS.calories}99`
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ── Today's macro pie ─────────────────────────────────────────────────────────
function TodayMacroPie({ totals }: {
  totals: { calories: number; protein: number; carbohydrates: number; fat: number; fiber: number }
}) {
  const pieData = [
    { name: 'Protein',       value: +(totals.protein * 4).toFixed(1),       color: MACRO_COLORS.protein       },
    { name: 'Carbohydrates', value: +(totals.carbohydrates * 4).toFixed(1), color: MACRO_COLORS.carbohydrates },
    { name: 'Fat',           value: +(totals.fat * 9).toFixed(1),           color: MACRO_COLORS.fat           },
  ].filter(d => d.value > 0)

  const empty = pieData.length === 0

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: { name: string; value: number }[] }) => {
    if (!active || !payload?.length) return null
    return (
      <div className="card px-3 py-2 text-xs shadow-lg">
        <p className="font-medium text-slate-700 dark:text-slate-200">{payload[0].name}</p>
        <p className="text-slate-500">{payload[0].value} kcal</p>
      </div>
    )
  }

  return (
    <div className="card p-5">
      <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm mb-1">Today's macros</h3>
      <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">Calories from protein, carbs & fat</p>

      {empty ? (
        <div className="flex flex-col items-center justify-center h-40 gap-2 text-slate-300 dark:text-slate-700">
          <Icon name="chart-pie" size={36} />
          <p className="text-xs text-slate-400 dark:text-slate-500">No meals logged today</p>
        </div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={74}
                paddingAngle={2} dataKey="value" strokeWidth={0}>
                {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                formatter={(value) => (
                  <span className="text-xs text-slate-500 dark:text-slate-400">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="grid grid-cols-3 gap-2 mt-2">
            {[
              { label: 'Protein',  value: totals.protein,       unit: 'g', color: MACRO_COLORS.protein       },
              { label: 'Carbs',    value: totals.carbohydrates, unit: 'g', color: MACRO_COLORS.carbohydrates },
              { label: 'Fat',      value: totals.fat,           unit: 'g', color: MACRO_COLORS.fat           },
            ].map(m => (
              <div key={m.label} className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-2.5 text-center">
                <p className="text-[10px] text-slate-400 dark:text-slate-500">{m.label}</p>
                <p className="text-sm font-bold mt-0.5" style={{ color: m.color }}>
                  {m.value.toFixed(1)}<span className="text-[10px] font-normal text-slate-400 ml-0.5">{m.unit}</span>
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// ── Meal breakdown bar ────────────────────────────────────────────────────────
function MealBreakdownCard({ mealTotals }: {
  mealTotals: Record<string, number>
}) {
  const total = Object.values(mealTotals).reduce((s, v) => s + v, 0)
  if (total === 0) return null

  const mealColors: Record<string, string> = {
    breakfast: '#f59e0b',
    lunch:     '#3b82f6',
    dinner:    '#8b5cf6',
    snack:     '#10b981',
  }

  return (
    <div className="card p-5">
      <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm mb-4">Calories by meal</h3>

      <div className="flex rounded-full overflow-hidden h-3 gap-0.5 mb-4">
        {MEAL_TYPES.map(m => {
          const pct = total > 0 ? (mealTotals[m.value] / total) * 100 : 0
          return pct > 0 ? (
            <div key={m.value} style={{ width: `${pct}%`, background: mealColors[m.value] }}
              title={`${m.label}: ${Math.round(mealTotals[m.value])} kcal`}
            />
          ) : null
        })}
      </div>

      <div className="flex flex-col gap-2">
        {MEAL_TYPES.map(m => {
          const kcal = Math.round(mealTotals[m.value] ?? 0)
          if (kcal === 0) return null
          const pct = total > 0 ? (kcal / total) * 100 : 0
          return (
            <div key={m.value} className="flex items-center gap-3">
              <span className="text-base w-6">{m.emoji}</span>
              <span className="text-xs text-slate-600 dark:text-slate-300 w-20">{m.label}</span>
              <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: mealColors[m.value] }} />
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 w-16 text-right">
                {kcal} kcal
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Recently viewed ───────────────────────────────────────────────────────────
function RecentlyViewedCard() {
  const { recentlyViewed, clearRecentlyViewed } = useApp()
  const recent = recentlyViewed.slice(0, 6)

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">Recently viewed</h3>
        {recent.length > 0 && (
          <button
            onClick={clearRecentlyViewed}
            className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      {recent.length === 0 ? (
        <div className="flex flex-col items-center py-8 gap-2 text-slate-300 dark:text-slate-700">
          <Icon name="eye" size={28} />
          <p className="text-xs text-slate-400 dark:text-slate-500">No foods viewed yet</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {recent.map(({ product, viewedAt }) => {
            const img = getProductImage(product)
            const brand = getProductBrand(product)
            const cals = getCalories(product.nutriments)
            return (
              <Link
                key={`${product.id}-${viewedAt}`}
                to={`/food/${product.id}`}
                className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
              >
                <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 overflow-hidden">
                  {img
                    ? <img src={img} alt="" className="w-full h-full object-contain p-1" />
                    : <Icon name="leaf" size={14} className="text-slate-300 dark:text-slate-600" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  {brand && <p className="text-[10px] font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-wide">{brand}</p>}
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">{product.product_name}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {cals != null ? `${Math.round(cals)} kcal` : '—'}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {new Date(viewedAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ── Search history ────────────────────────────────────────────────────────────
function SearchHistoryCard() {
  const { searchHistory, clearSearchHistory } = useApp()

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">Search history</h3>
        {searchHistory.length > 0 && (
          <button
            onClick={clearSearchHistory}
            className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      {searchHistory.length === 0 ? (
        <div className="flex flex-col items-center py-8 gap-2 text-slate-300 dark:text-slate-700">
          <Icon name="clock" size={28} />
          <p className="text-xs text-slate-400 dark:text-slate-500">No searches yet</p>
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          {searchHistory.slice(0, 8).map((item, i) => (
            <Link
              key={i}
              to={`/search?q=${encodeURIComponent(item.query)}`}
              className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
            >
              <Icon name="clock" size={13} className="text-slate-300 dark:text-slate-600 shrink-0" />
              <span className="flex-1 text-sm text-slate-600 dark:text-slate-300 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors truncate">
                {item.query}
              </span>
              <span className="text-[10px] text-slate-400 shrink-0">
                {new Date(item.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { getDayTotals, getMealEntries, plans } = useMealPlan()
  const days = getLast7Days()
  const today = days[days.length - 1]
  const todayTotals = getDayTotals(today)

  // Weekly bar chart data
  const weeklyData = useMemo(() => days.map(date => ({
    day:      shortDay(date),
    date,
    calories: Math.round(getDayTotals(date).calories),
  })), [plans]) // eslint-disable-line react-hooks/exhaustive-deps

  // Per-meal calorie breakdown for today
  const mealTotals = useMemo(() => {
    const result: Record<string, number> = {}
    MEAL_TYPES.forEach(m => {
      const entries = getMealEntries(m.value as import('@/types').MealType, today)
      result[m.value] = entries.reduce((sum, e) => {
        const scaled = scaleNutrients(e.product.nutriments, e.servingGrams)
        return sum + (getCalories(scaled as Parameters<typeof getCalories>[0]) ?? 0)
      }, 0)
    })
    return result
  }, [plans]) // eslint-disable-line react-hooks/exhaustive-deps

  // Logged days count
  const loggedDays = weeklyData.filter(d => d.calories > 0).length
  const avgCalories = loggedDays > 0
    ? Math.round(weeklyData.reduce((s, d) => s + d.calories, 0) / loggedDays)
    : 0

  return (
    <div className="page-container py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <p className="section-label mb-1">Your overview</p>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Nutrition Dashboard</h1>
        <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
          Tracking data from your meal planner
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Today's calories"
          value={Math.round(todayTotals.calories).toLocaleString()}
          unit="kcal"
          icon="fire"
          color={MACRO_COLORS.calories}
          sub={`Goal: ${DAILY_GOAL} kcal`}
        />
        <StatCard
          label="Today's protein"
          value={todayTotals.protein.toFixed(1)}
          unit="g"
          icon="bolt"
          color={MACRO_COLORS.protein}
          sub={`${formatGrams(todayTotals.fiber)} fibre`}
        />
        <StatCard
          label="Avg calories"
          value={avgCalories > 0 ? avgCalories.toLocaleString() : '—'}
          unit={avgCalories > 0 ? 'kcal' : ''}
          icon="chart-bar"
          color="#6366f1"
          sub={`Over ${loggedDays} logged day${loggedDays !== 1 ? 's' : ''}`}
        />
        <StatCard
          label="Days logged"
          value={String(loggedDays)}
          unit={`/ 7`}
          icon="calendar"
          color="#10b981"
          sub="This week"
        />
      </div>

      {/* Main grid */}
      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        {/* Left column */}
        <div className="flex flex-col gap-6">
          <WeeklyCaloriesChart data={weeklyData} />

          <div className="grid sm:grid-cols-2 gap-6">
            <TodayMacroPie totals={todayTotals} />
            <MealBreakdownCard mealTotals={mealTotals} />
          </div>

          {/* Quick actions */}
          <div className="card p-5">
            <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm mb-4">Quick actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: 'Log a meal',     to: '/meal-planner', icon: 'plus'      as const, color: '#16a34a' },
                { label: 'Search foods',   to: '/search',       icon: 'search'    as const, color: '#3b82f6' },
                { label: 'Compare foods',  to: '/compare',      icon: 'scale'     as const, color: '#8b5cf6' },
                { label: 'My favorites',   to: '/favorites',    icon: 'heart'     as const, color: '#ef4444' },
              ].map(a => (
                <Link
                  key={a.to}
                  to={a.to}
                  className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all group"
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: `${a.color}18` }}
                  >
                    <Icon name={a.icon} size={15} style={{ color: a.color }} />
                  </div>
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300 group-hover:text-slate-800 dark:group-hover:text-slate-100 transition-colors">
                    {a.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6">
          <RecentlyViewedCard />
          <SearchHistoryCard />
        </div>
      </div>
    </div>
  )
}
