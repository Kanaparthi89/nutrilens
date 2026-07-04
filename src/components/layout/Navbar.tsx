import { useState, useEffect } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { useTheme } from '@/context/ThemeContext'
import { useApp } from '@/context/AppContext'
import { Icon } from '@/components/ui/Icon'
import { APP_NAME } from '@/constants'

interface NavItem {
  to: string
  label: string
  icon: Parameters<typeof Icon>[0]['name']
}

const NAV_ITEMS: NavItem[] = [
  { to: '/',             label: 'Home',        icon: 'home'      },
  { to: '/search',       label: 'Search',      icon: 'search'    },
  { to: '/favorites',    label: 'Favorites',   icon: 'heart'     },
  { to: '/compare',      label: 'Compare',     icon: 'scale'     },
  { to: '/meal-planner', label: 'Meal Planner', icon: 'calendar' },
  { to: '/dashboard',    label: 'Dashboard',   icon: 'chart-bar' },
]

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 group" aria-label={`${APP_NAME} home`}>
      <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center shadow-sm group-hover:bg-brand-700 transition-colors">
        <Icon name="leaf" size={16} className="text-white" strokeWidth={2} />
      </div>
      <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">
        Nutri<span className="text-brand-600">Lens</span>
      </span>
    </Link>
  )
}

function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme()
  return (
    <button
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-all"
    >
      <Icon name={isDark ? 'sun' : 'moon'} size={18} />
    </button>
  )
}

function CompareIndicator() {
  const { compareProducts } = useApp()
  if (!compareProducts.length) return null
  return (
    <Link
      to="/compare"
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-400 text-xs font-semibold hover:bg-brand-100 dark:hover:bg-brand-900/50 transition-colors"
    >
      <Icon name="scale" size={13} />
      {compareProducts.length}/2
    </Link>
  )
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  // Close menu on route change
  useEffect(() => { setMenuOpen(false) }, [location.pathname])

  // Detect scroll for shadow
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const linkBase = 'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200'
  const linkActive = 'bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-400'
  const linkIdle = 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300
        ${scrolled
          ? 'bg-white/90 dark:bg-surface-dark/90 backdrop-blur-md shadow-sm border-b border-slate-100 dark:border-slate-800'
          : 'bg-white dark:bg-surface-dark border-b border-transparent'
        }`}
    >
      <nav className="page-container h-16 flex items-center justify-between" aria-label="Main navigation">
        {/* Left: Logo */}
        <Logo />

        {/* Centre: Desktop nav links */}
        <div className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkIdle}`}
            >
              <Icon name={item.icon} size={15} />
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* Right: utilities */}
        <div className="flex items-center gap-2">
          <CompareIndicator />
          <ThemeToggle />

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(o => !o)}
            aria-expanded={menuOpen}
            aria-label="Toggle mobile menu"
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-all"
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-surface-dark animate-slide-up">
          <div className="page-container py-3 flex flex-col gap-1">
            {NAV_ITEMS.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkIdle}`}
              >
                <Icon name={item.icon} size={16} />
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}
