import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'

export default function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div className="page-container py-24 flex flex-col items-center justify-center text-center gap-6 animate-fade-in">
      <div className="relative">
        <p className="text-[120px] font-black text-slate-100 dark:text-slate-800 leading-none select-none">
          404
        </p>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-20 h-20 rounded-3xl bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center">
            <Icon name="search" size={36} className="text-brand-400" />
          </div>
        </div>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          Page not found
        </h1>
        <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xs leading-relaxed">
          The page you're looking for doesn't exist or may have been moved.
        </p>
      </div>

      <div className="flex items-center gap-3 mt-2">
        <button onClick={() => navigate(-1)} className="btn-secondary">
          <Icon name="arrow-left" size={15} />
          Go back
        </button>
        <Link to="/" className="btn-primary">
          <Icon name="home" size={15} />
          Home
        </Link>
      </div>
    </div>
  )
}
