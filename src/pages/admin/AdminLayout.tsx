import { Outlet, Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, Package, ShoppingBag, Users, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import LoadingSpinner from '../../components/LoadingSpinner'

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Products', href: '/admin/products', icon: Package },
  { name: 'Orders', href: '/admin/orders', icon: ShoppingBag },
  { name: 'Users', href: '/admin/users', icon: Users },
]

function AdminLayout() {
  const { profile, signOut, loading } = useAuth()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary-50">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!profile?.is_admin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-secondary-50 px-4">
        <h2 className="text-2xl font-display font-semibold text-secondary-900 mb-2">
          Access Denied
        </h2>
        <p className="text-secondary-600 mb-6 text-center">
          You do not have permission to access this page.
        </p>
        <Link to="/" className="btn-primary">
          Go Home
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      <div className="lg:hidden fixed inset-0 z-50 flex">
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-secondary-900/50"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        <div
          className={`fixed inset-y-0 left-0 w-64 bg-secondary-900 transform transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between p-4 border-b border-secondary-700">
            <Link to="/" className="text-xl font-display font-semibold text-white">
              UVAA
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="text-secondary-400">
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="p-4 space-y-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-sm text-sm font-medium transition-colors ${
                  location.pathname === item.href ||
                  (item.href !== '/admin' && location.pathname.startsWith(item.href))
                    ? 'bg-secondary-800 text-white'
                    : 'text-secondary-300 hover:bg-secondary-800 hover:text-white'
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:block">
        <div className="h-full bg-secondary-900 flex flex-col">
          <div className="p-6 border-b border-secondary-700">
            <Link to="/" className="text-2xl font-display font-semibold text-white">
              UVAA
            </Link>
            <p className="text-secondary-400 text-sm mt-1">Admin Panel</p>
          </div>
          <nav className="flex-1 p-4 space-y-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-sm text-sm font-medium transition-colors ${
                  location.pathname === item.href ||
                  (item.href !== '/admin' && location.pathname.startsWith(item.href))
                    ? 'bg-secondary-800 text-white'
                    : 'text-secondary-300 hover:bg-secondary-800 hover:text-white'
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            ))}
          </nav>
          <div className="p-4 border-t border-secondary-700">
            <button
              onClick={signOut}
              className="flex items-center gap-3 px-4 py-3 w-full text-secondary-300 hover:text-white transition-colors"
            >
              <LogOut className="h-5 w-5" />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="lg:pl-64">
        <div className="sticky top-0 z-40 lg:hidden bg-white border-b px-4 py-3">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-xl font-display font-semibold text-secondary-900">
              UVAA
            </Link>
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-secondary-700"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>

        <main className="p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
