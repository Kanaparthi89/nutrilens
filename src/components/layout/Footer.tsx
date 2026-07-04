import { Link } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'
import { APP_NAME } from '@/constants'

const LINKS = [
  { label: 'Search Foods',  to: '/search'       },
  { label: 'Favorites',     to: '/favorites'    },
  { label: 'Compare',       to: '/compare'      },
  { label: 'Meal Planner',  to: '/meal-planner' },
  { label: 'Dashboard',     to: '/dashboard'    },
]

export function Footer() {
  return (
    <footer className="border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-surface-dark mt-auto">
      <div className="page-container py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          {/* Brand */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
                <Icon name="leaf" size={14} className="text-white" strokeWidth={2} />
              </div>
              <span className="font-bold text-base text-slate-900 dark:text-white">
                Nutri<span className="text-brand-600">Lens</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 max-w-[220px] leading-relaxed">
              Nutrition information provided by{' '}
              <a
                href="https://world.openfoodfacts.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-600 hover:underline"
              >
                Open Food Facts
              </a>
              , Open Database License (ODbL).
            </p>
          </div>

          {/* Nav links */}
          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {LINKS.map(link => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            © {new Date().getFullYear()} {APP_NAME}. 
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
            Data may vary  always consult a dietitian
          </p>
        </div>
      </div>
    </footer>
  )
}
