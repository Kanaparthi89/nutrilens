import { Outlet } from 'react-router-dom'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { ToastContainer } from '@/components/ui/Toast'

export default function RootLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-surface-muted dark:bg-surface-dark transition-colors duration-300">
      
      {/* Accessibility: Skip to content */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 bg-black text-white px-3 py-2 rounded-md z-[999]"
      >
        Skip to content
      </a>

      {/* Header */}
      <header className="sticky top-0 z-40">
        <Navbar />
      </header>

      {/* Main Content */}
      <main
        id="main-content"
        className="flex-1 outline-none"
        tabIndex={-1}
      >
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />

      {/* Toasts (always on top) */}
      <div className="fixed z-50">
        <ToastContainer />
      </div>
    </div>
  )
}