import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Package, ShoppingBag, Users, TrendingUp, ArrowUpRight } from 'lucide-react'
import { supabase, Tables } from '../../lib/supabase'
import LoadingSpinner from '../../components/LoadingSpinner'

interface Stats {
  totalProducts: number
  totalOrders: number
  totalUsers: number
  revenue: number
  pendingOrders: number
  lowStockProducts: number
}

interface RecentOrder extends Tables<'orders'> {
  profiles: { full_name: string | null } | null
}

function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    revenue: 0,
    pendingOrders: 0,
    lowStockProducts: 0,
  })
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [productsRes, ordersRes, usersRes, recentOrdersRes] = await Promise.all([
        supabase.from('products').select('id, inventory', { count: 'exact' }),
        supabase.from('orders').select('total, status'),
        supabase.from('profiles').select('id'),
        supabase
          .from('orders')
          .select('*, profiles(full_name)')
          .order('created_at', { ascending: false })
          .limit(10),
      ])

      const products = productsRes.data || []
      const orders = ordersRes.data || []
      const users = usersRes.data || []
      const recent = recentOrdersRes.data || []

      const revenue = orders.reduce((sum, o) => sum + (o.total || 0), 0)
      const pendingOrders = orders.filter((o) => o.status === 'pending' || o.status === 'confirmed').length
      const lowStock = products.filter((p) => p.inventory < 10).length

      setStats({
        totalProducts: products.length,
        totalOrders: orders.length,
        totalUsers: users.length,
        revenue,
        pendingOrders,
        lowStockProducts: lowStock,
      })

      setRecentOrders(recent as RecentOrder[])
    } catch {
      console.error('Failed to fetch dashboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const statCards = [
    {
      name: 'Total Revenue',
      value: `Rs.${stats.revenue.toFixed(0)}`,
      icon: TrendingUp,
      color: 'bg-success-500',
    },
    {
      name: 'Total Orders',
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: 'bg-blue-500',
      extra: stats.pendingOrders > 0 ? `${stats.pendingOrders} pending` : undefined,
    },
    {
      name: 'Total Products',
      value: stats.totalProducts,
      icon: Package,
      color: 'bg-purple-500',
      extra: stats.lowStockProducts > 0 ? `${stats.lowStockProducts} low stock` : undefined,
    },
    {
      name: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-accent-500',
    },
  ]

  const statusColors: Record<string, string> = {
    pending: 'bg-warning-100 text-warning-700',
    confirmed: 'bg-blue-100 text-blue-700',
    processing: 'bg-purple-100 text-purple-700',
    shipped: 'bg-primary-100 text-secondary-700',
    delivered: 'bg-success-100 text-success-700',
    cancelled: 'bg-error-100 text-error-700',
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-semibold text-secondary-900">
          Dashboard
        </h1>
        <p className="text-secondary-600 mt-1">
          Welcome back! Here is an overview of your store.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => (
          <div key={stat.name} className="bg-white rounded-sm shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-full ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              {stat.extra && (
                <span
                  className={`text-xs font-medium ${
                    stat.extra.includes('pending') || stat.extra.includes('low stock')
                      ? 'text-warning-600'
                      : 'text-secondary-500'
                  }`}
                >
                  {stat.extra}
                </span>
              )}
            </div>
            <p className="text-2xl font-semibold text-secondary-900">{stat.value}</p>
            <p className="text-sm text-secondary-500 mt-1">{stat.name}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-sm shadow-sm">
          <div className="p-6 border-b border-secondary-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-secondary-900">
                Recent Orders
              </h2>
              <Link
                to="/admin/orders"
                className="text-sm text-secondary-600 hover:text-secondary-900 flex items-center"
              >
                View all
                <ArrowUpRight className="h-4 w-4 ml-1" />
              </Link>
            </div>
          </div>

          <div className="divide-y divide-secondary-100">
            {recentOrders.length === 0 ? (
              <p className="p-6 text-secondary-500 text-center">No orders yet</p>
            ) : (
              recentOrders.map((order) => (
                <div key={order.id} className="p-4 flex items-center justify-between hover:bg-secondary-50">
                  <div>
                    <p className="font-medium text-secondary-900">
                      {order.order_number}
                    </p>
                    <p className="text-sm text-secondary-500">
                      {order.profiles?.full_name || 'Guest'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-secondary-900">
                      Rs.{order.total.toFixed(0)}
                    </p>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        statusColors[order.status] || statusColors.pending
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <div className="bg-white rounded-sm shadow-sm p-6 mb-6">
            <h3 className="font-semibold text-secondary-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link
                to="/admin/products"
                className="block w-full btn-secondary text-center"
              >
                <Package className="h-4 w-4 inline mr-2" />
                Manage Products
              </Link>
              <Link
                to="/admin/orders"
                className="block w-full btn-secondary text-center"
              >
                <ShoppingBag className="h-4 w-4 inline mr-2" />
                View Orders
              </Link>
              <Link
                to="/admin/users"
                className="block w-full btn-secondary text-center"
              >
                <Users className="h-4 w-4 inline mr-2" />
                Manage Users
              </Link>
            </div>
          </div>

          <div className="bg-accent-50 rounded-sm p-6">
            <h3 className="font-semibold text-secondary-900 mb-2">Need Help?</h3>
            <p className="text-sm text-secondary-600 mb-4">
              Check out our documentation for tips on managing your store.
            </p>
            <a
              href="#"
              className="text-sm font-medium text-accent-600 hover:text-accent-700"
            >
              View Documentation
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
