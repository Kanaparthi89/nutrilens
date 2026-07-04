import { useState, FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'
import { APP_TAGLINE } from '@/constants'

const CATEGORIES = [
  { slug: 'fruits', label: 'Fruits', emoji: '🍎', bg: 'from-red-50 to-red-100 dark:from-red-950/40 dark:to-red-900/20', border: 'border-red-100 dark:border-red-900/30' },
  { slug: 'vegetables', label: 'Vegetables', emoji: '🥦', bg: 'from-green-50 to-green-100 dark:from-green-950/40 dark:to-green-900/20', border: 'border-green-100 dark:border-green-900/30' },
  { slug: 'dairy', label: 'Dairy', emoji: '🧀', bg: 'from-yellow-50 to-yellow-100 dark:from-yellow-950/40 dark:to-yellow-900/20', border: 'border-yellow-100 dark:border-yellow-900/30' },
  { slug: 'beverages', label: 'Beverages', emoji: '🥤', bg: 'from-blue-50 to-blue-100 dark:from-blue-950/40 dark:to-blue-900/20', border: 'border-blue-100 dark:border-blue-900/30' },
  { slug: 'cereals', label: 'Cereals', emoji: '🌾', bg: 'from-amber-50 to-amber-100 dark:from-amber-950/40 dark:to-amber-900/20', border: 'border-amber-100 dark:border-amber-900/30' },
  { slug: 'snacks', label: 'Snacks', emoji: '🍿', bg: 'from-orange-50 to-orange-100 dark:from-orange-950/40 dark:to-orange-900/20', border: 'border-orange-100 dark:border-orange-900/30' },
  { slug: 'meats', label: 'Meat & Fish', emoji: '🥩', bg: 'from-rose-50 to-rose-100 dark:from-rose-950/40 dark:to-rose-900/20', border: 'border-rose-100 dark:border-rose-900/30' },
  { slug: 'prepared-meals', label: 'Prepared Meals', emoji: '🍱', bg: 'from-purple-50 to-purple-100 dark:from-purple-950/40 dark:to-purple-900/20', border: 'border-purple-100 dark:border-purple-900/30' },
]

const STATS = [
  { value: '3M+', label: 'Food products', icon: 'leaf' },
  { value: '190+', label: 'Countries', icon: 'drop' },
  { value: '100%', label: 'Open data', icon: 'bolt' },
  { value: 'Free', label: 'Forever', icon: 'star' },
] as const

const QUICK_SEARCHES = ['Apple', 'Greek Yogurt', 'Oat Milk', 'Chicken Breast', 'Dark Chocolate']

function HeroSearch() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    if (q) navigate(`/search?q=${encodeURIComponent(q)}`)
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xl mx-auto">
      <div className="relative flex items-center">
        <div className="absolute left-4 text-slate-400 pointer-events-none">
          <Icon name="search" size={18} />
        </div>

        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search 3 million foods"
          aria-label="Search foods"
          className="input-base pl-11 pr-28 py-3.5 text-base shadow-sm"
        />

        <button
          type="submit"
          disabled={!query.trim()}
          className="btn-primary absolute right-2 py-2 px-4 text-sm"
        >
          Search
        </button>
      </div>

      <div className="flex flex-wrap justify-center gap-2 mt-4">
        {QUICK_SEARCHES.map(term => (
          <button
            key={term}
            type="button"
            onClick={() => navigate(`/search?q=${encodeURIComponent(term)}`)}
            className="px-3 py-1 rounded-full text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-brand-400 hover:text-brand-600 dark:hover:text-brand-400 transition-all"
          >
            {term}
          </button>
        ))}
      </div>
    </form>
  )
}

function StatStrip() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-16">
      {STATS.map(stat => (
        <div key={stat.label} className="card flex flex-col items-center py-5 gap-1.5">
          <Icon name={stat.icon} size={20} className="text-brand-500" />
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">{stat.label}</p>
        </div>
      ))}
    </div>
  )
}

function CategoryGrid() {
  return (
    <section className="mt-20">
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="section-label mb-1">Browse by type</p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Food categories
          </h2>
        </div>

        <Link to="/search" className="btn-ghost text-sm">
          View all <Icon name="arrow-right" size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {CATEGORIES.map(cat => (
          <Link
            key={cat.slug}
            to={`/search?category=${cat.slug}`}
            className={`group relative flex flex-col items-center justify-center gap-2 p-5 rounded-2xl bg-gradient-to-br ${cat.bg} border ${cat.border} transition-all duration-300 hover:shadow-card-hover hover:-translate-y-0.5`}
          >
            <span className="text-3xl">{cat.emoji}</span>
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 text-center">
              {cat.label}
            </span>
            <span className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
              <Icon name="arrow-right" size={13} className="text-slate-400" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function FeatureHighlights() {
  const features = [
    { icon: 'scale', title: 'Compare foods', desc: 'Compare nutrients side by side.', to: '/compare' },
    { icon: 'calendar', title: 'Meal planning', desc: 'Plan and track your meals easily.', to: '/meal-planner' },
    { icon: 'chart-pie', title: 'Nutrition dashboard', desc: 'Visualize macros clearly.', to: '/dashboard' },
    { icon: 'download', title: 'Export reports', desc: 'Download nutrition reports as PDF.', to: '/meal-planner' },
  ]

  return (
    <section className="mt-20">
      <div className="mb-6">
        <p className="section-label mb-1">What you can do</p>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Everything in one place
        </h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {features.map(f => (
          <Link key={f.to} to={f.to} className="card-hover p-5 flex flex-col gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center">
              <Icon name={f.icon} size={18} className="text-brand-600 dark:text-brand-400" />
            </div>

            <div>
              <h3 className="font-semibold">{f.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{f.desc}</p>
            </div>

            <span className="mt-auto text-sm text-brand-600 opacity-0 group-hover:opacity-100 transition-opacity">
              Get started <Icon name="arrow-right" size={13} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default function HomePage() {
  return (
    <div className="page-container py-12 md:py-20 animate-fade-in">
      <section className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 dark:bg-brand-900/30 border border-brand-100 dark:border-brand-800 mb-6">
          <Icon name="leaf" size={13} className="text-brand-600" />
          <span className="text-xs font-semibold">Powered by Open Food Facts</span>
        </div>

        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-5">
          Know what's in <span className="text-brand-600">your food</span>
        </h1>

        <p className="text-lg text-slate-500 mb-10">
          {APP_TAGLINE}
        </p>

        <HeroSearch />
      </section>

      <StatStrip />
      <CategoryGrid />
      <FeatureHighlights />

      <section className="mt-20 rounded-3xl bg-brand-600 p-10 text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
          Ready to explore
        </h2>

        <p className="text-brand-100 mb-8 max-w-md mx-auto">
          Discover millions of food products and nutrition data
        </p>

        <Link to="/search" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-brand-700 font-semibold">
          Start searching <Icon name="arrow-right" size={16} />
        </Link>
      </section>
    </div>
  )
}