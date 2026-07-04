import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from '@/context/ThemeContext'
import { AppProvider } from '@/context/AppContext'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import RootLayout from '@/layouts/RootLayout'

// Lazy-loaded pages for code splitting
const HomePage        = lazy(() => import('@/pages/HomePage'))
const SearchPage      = lazy(() => import('@/pages/SearchPage'))
const FoodDetailPage  = lazy(() => import('@/pages/FoodDetailPage'))
const FavoritesPage   = lazy(() => import('@/pages/FavoritesPage'))
const ComparePage     = lazy(() => import('@/pages/ComparePage'))
const MealPlannerPage = lazy(() => import('@/pages/MealPlannerPage'))
const DashboardPage   = lazy(() => import('@/pages/DashboardPage'))
const NotFoundPage    = lazy(() => import('@/pages/NotFoundPage'))

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-brand-200 border-t-brand-600 animate-spin" />
        <p className="text-sm text-slate-400">Loading…</p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AppProvider>
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route element={<RootLayout />}>
                  <Route path="/"              element={<HomePage />} />
                  <Route path="/search"        element={<SearchPage />} />
                  <Route path="/food/:id"      element={<FoodDetailPage />} />
                  <Route path="/favorites"     element={<FavoritesPage />} />
                  <Route path="/compare"       element={<ComparePage />} />
                  <Route path="/meal-planner"  element={<MealPlannerPage />} />
                  <Route path="/dashboard"     element={<DashboardPage />} />
                  <Route path="*"              element={<NotFoundPage />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AppProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}
