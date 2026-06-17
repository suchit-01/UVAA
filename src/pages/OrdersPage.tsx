import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Package, Eye, ChevronRight } from 'lucide-react'
import { supabase, Tables } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'

interface OrderWithItems extends Tables<'orders'> {
  order_items: {
    id: string
    product_name: string
    price: number
    size: string
    color: string
    quantity: number
    product_id: string | null
  }[]
}

const statusColors: Record<string, string> = {
  pending: 'bg-warning-100 text-warning-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped: 'bg-primary-100 text-secondary-700',
  delivered: 'bg-success-100 text-success-700',
  cancelled: 'bg-error-100 text-error-700',
}

function OrdersPage() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const orderNumber = searchParams.get('order')

  const [orders, setOrders] = useState<OrderWithItems[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null)

  useEffect(() => {
    if (user) {
      fetchOrders()
    }
  }, [user])

  const fetchOrders = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false })

    if (!error && data) {
      setOrders(data as OrderWithItems[])
      if (orderNumber) {
        const found = data.find((o) => o.order_number === orderNumber)
        if (found) setSelectedOrder(found as OrderWithItems)
      }
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <Package className="h-16 w-16 text-secondary-300 mb-4" />
        <h2 className="text-2xl font-display font-semibold text-secondary-900 mb-2">
          Sign in to view your orders
        </h2>
        <Link to="/auth" className="btn-primary">
          Sign In
        </Link>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <Package className="h-16 w-16 text-secondary-300 mb-4" />
        <h2 className="text-2xl font-display font-semibold text-secondary-900 mb-2">
          No orders yet
        </h2>
        <p className="text-secondary-600 mb-6 text-center">
          Start shopping and your orders will appear here
        </p>
        <Link to="/shop" className="btn-primary">
          Start Shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-16 bg-secondary-50">
      <div className="bg-primary-200 py-12">
        <div className="container-custom text-center">
          <h1 className="text-3xl font-display font-semibold text-secondary-900">
            My Orders
          </h1>
          <p className="text-secondary-600 mt-2">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </p>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="max-w-4xl mx-auto">
          {selectedOrder ? (
            <div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-secondary-600 hover:text-secondary-900 mb-6 flex items-center"
              >
                <ChevronRight className="h-4 w-4 rotate-180 mr-1" />
                Back to Orders
              </button>

              <div className="bg-white rounded-sm shadow-sm p-6 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                  <div>
                    <p className="text-sm text-secondary-500">Order Number</p>
                    <p className="text-lg font-semibold text-secondary-900">
                      {selectedOrder.order_number}
                    </p>
                  </div>
                  <span
                    className={`badge ${
                      statusColors[selectedOrder.status] || statusColors.pending
                    }`}
                  >
                    {selectedOrder.status.charAt(0).toUpperCase() +
                      selectedOrder.status.slice(1)}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-6 mb-6">
                  <div>
                    <p className="text-sm text-secondary-500 mb-1">Order Date</p>
                    <p className="text-secondary-900">
                      {new Date(selectedOrder.created_at).toLocaleDateString(
                        'en-IN',
                        {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        }
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500 mb-1">Payment Status</p>
                    <p className="text-secondary-900">
                      {selectedOrder.payment_status.charAt(0).toUpperCase() +
                        selectedOrder.payment_status.slice(1)}
                    </p>
                  </div>
                </div>

                <div className="border-t pt-6 mb-6">
                  <p className="text-sm font-medium text-secondary-900 mb-3">
                    Shipping Address
                  </p>
                  <div className="text-sm text-secondary-600">
                    <p>{(selectedOrder.shipping_address as any).full_name}</p>
                    <p>{(selectedOrder.shipping_address as any).address_line1}</p>
                    {(selectedOrder.shipping_address as any).address_line2 && (
                      <p>{(selectedOrder.shipping_address as any).address_line2}</p>
                    )}
                    <p>
                      {(selectedOrder.shipping_address as any).city},{' '}
                      {(selectedOrder.shipping_address as any).state} -{' '}
                      {(selectedOrder.shipping_address as any).pincode}
                    </p>
                    <p>Phone: {(selectedOrder.shipping_address as any).phone}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-sm shadow-sm p-6 mb-6">
                <h3 className="font-medium text-secondary-900 mb-4">Order Items</h3>
                <div className="space-y-4">
                  {selectedOrder.order_items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center py-3 border-b last:border-0"
                    >
                      <div>
                        <p className="font-medium text-secondary-900">
                          {item.product_name}
                        </p>
                        <p className="text-sm text-secondary-500">
                          {item.size} | {item.color} x {item.quantity}
                        </p>
                      </div>
                      <p className="font-medium text-secondary-900">
                        Rs.{(item.price * item.quantity).toFixed(0)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-sm shadow-sm p-6">
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-secondary-600">Subtotal</span>
                    <span className="font-medium">
                      Rs.{selectedOrder.subtotal.toFixed(0)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-secondary-600">Shipping</span>
                    <span className="font-medium">
                      {selectedOrder.shipping === 0 ? (
                        <span className="text-success-600">FREE</span>
                      ) : (
                        `Rs.${selectedOrder.shipping.toFixed(0)}`
                      )}
                    </span>
                  </div>
                  {selectedOrder.discount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-secondary-600">Discount</span>
                      <span className="font-medium text-success-600">
                        -Rs.{selectedOrder.discount.toFixed(0)}
                      </span>
                    </div>
                  )}
                  <hr />
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span>Rs.{selectedOrder.total.toFixed(0)}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-sm shadow-sm p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-secondary-900">
                        {order.order_number}
                      </p>
                      <p className="text-sm text-secondary-500 mt-1">
                        {new Date(order.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                        {' - '}
                        {order.order_items.length}{' '}
                        {order.order_items.length === 1 ? 'item' : 'items'}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <span
                        className={`badge ${
                          statusColors[order.status] || statusColors.pending
                        }`}
                      >
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                      <span className="font-semibold text-secondary-900">
                        Rs.{order.total.toFixed(0)}
                      </span>
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="p-2 text-secondary-600 hover:text-secondary-900 transition-colors"
                      >
                        <Eye className="h-5 w-5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                    {order.order_items.slice(0, 4).map((item) => (
                      <div
                        key={item.id}
                        className="w-16 h-20 bg-secondary-100 rounded-sm flex-shrink-0 flex items-center justify-center"
                      >
                        <Package className="h-6 w-6 text-secondary-400" />
                      </div>
                    ))}
                    {order.order_items.length > 4 && (
                      <div className="w-16 h-20 bg-secondary-50 rounded-sm flex-shrink-0 flex items-center justify-center">
                        <span className="text-sm text-secondary-600">
                          +{order.order_items.length - 4}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default OrdersPage
