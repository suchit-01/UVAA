import { useState, useEffect } from 'react'
import { Search, Eye, ChevronDown, X } from 'lucide-react'
import { supabase, Tables } from '../../lib/supabase'
import LoadingSpinner from '../../components/LoadingSpinner'
import toast from 'react-hot-toast'

interface OrderWithDetails extends Tables<'orders'> {
  profiles: { full_name: string | null; phone: string | null } | null
  order_items: {
    id: string
    product_name: string
    price: number
    size: string
    color: string
    quantity: number
  }[]
}

const statusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

const statusColors: Record<string, string> = {
  pending: 'bg-warning-100 text-warning-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped: 'bg-primary-100 text-secondary-700',
  delivered: 'bg-success-100 text-success-700',
  cancelled: 'bg-error-100 text-error-700',
}

function AdminOrders() {
  const [orders, setOrders] = useState<OrderWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<OrderWithDetails | null>(null)

  useEffect(() => {
    fetchOrders()
  }, [statusFilter])

  const fetchOrders = async () => {
    setLoading(true)
    let query = supabase
      .from('orders')
      .select('*, profiles(full_name, phone), order_items(*)')
      .order('created_at', { ascending: false })

    if (statusFilter) {
      query = query.eq('status', statusFilter)
    }

    const { data } = await query
    setOrders(data as OrderWithDetails[] || [])
    setLoading(false)
  }

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId)

    if (error) {
      toast.error('Failed to update status')
    } else {
      toast.success('Status updated')
      fetchOrders()
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => prev ? { ...prev, status: newStatus } : null)
      }
    }
  }

  const filteredOrders = orders.filter(
    (o) =>
      o.order_number.toLowerCase().includes(search.toLowerCase()) ||
      (o.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()))
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-semibold text-secondary-900">
            Orders
          </h1>
          <p className="text-secondary-600 mt-1">{orders.length} orders total</p>
        </div>
      </div>

      <div className="bg-white rounded-sm shadow-sm mb-6">
        <div className="p-4 border-b border-secondary-200 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by order number or customer..."
              className="input pl-10"
            />
          </div>
          <div className="relative w-full sm:w-48">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input appearance-none pr-10"
            >
              <option value="">All Status</option>
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary-400 pointer-events-none" />
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <p className="p-6 text-secondary-500 text-center">No orders found</p>
        ) : (
          <div className="divide-y divide-secondary-100">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="p-4 hover:bg-secondary-50 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <p className="font-semibold text-secondary-900">
                        {order.order_number}
                      </p>
                      <span
                        className={`badge ${statusColors[order.status] || statusColors.pending}`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="text-sm text-secondary-600">
                      {order.profiles?.full_name || 'Guest'} | {order.profiles?.phone || ''}
                    </p>
                    <p className="text-xs text-secondary-500 mt-1">
                      {new Date(order.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-semibold text-secondary-900">
                        Rs.{order.total.toFixed(0)}
                      </p>
                      <p className="text-xs text-secondary-500">
                        {order.order_items.length} items
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                        className="text-xs px-3 py-1.5 border border-secondary-200 rounded-sm focus:outline-none focus:ring-1 focus:ring-secondary-400"
                      >
                        {statusOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="p-2 text-secondary-600 hover:text-secondary-900 transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 bg-secondary-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-sm shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-secondary-200">
              <div>
                <h2 className="text-xl font-semibold text-secondary-900">
                  Order Details
                </h2>
                <p className="text-sm text-secondary-500">{selectedOrder.order_number}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 text-secondary-400 hover:text-secondary-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs text-secondary-500 uppercase tracking-wider mb-1">
                    Customer
                  </p>
                  <p className="font-medium text-secondary-900">
                    {selectedOrder.profiles?.full_name || 'Guest'}
                  </p>
                  <p className="text-sm text-secondary-600">
                    {selectedOrder.profiles?.phone || ''}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-secondary-500 uppercase tracking-wider mb-1">
                    Date
                  </p>
                  <p className="text-secondary-900">
                    {new Date(selectedOrder.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-secondary-500 uppercase tracking-wider mb-1">
                  Shipping Address
                </p>
                <p className="text-secondary-900">
                  {(selectedOrder.shipping_address as any)?.full_name}
                </p>
                <p className="text-sm text-secondary-600">
                  {(selectedOrder.shipping_address as any)?.address_line1}
                  {(selectedOrder.shipping_address as any)?.address_line2 &&
                    `, ${(selectedOrder.shipping_address as any)?.address_line2}`}
                </p>
                <p className="text-sm text-secondary-600">
                  {(selectedOrder.shipping_address as any)?.city},{' '}
                  {(selectedOrder.shipping_address as any)?.state} -{' '}
                  {(selectedOrder.shipping_address as any)?.pincode}
                </p>
                <p className="text-sm text-secondary-600">
                  Phone: {(selectedOrder.shipping_address as any)?.phone}
                </p>
              </div>

              <div>
                <p className="text-xs text-secondary-500 uppercase tracking-wider mb-2">
                  Order Items
                </p>
                <div className="space-y-3">
                  {selectedOrder.order_items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center py-2 border-b border-secondary-100 last:border-0"
                    >
                      <div>
                        <p className="font-medium text-secondary-900">
                          {item.product_name}
                        </p>
                        <p className="text-xs text-secondary-500">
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

              <div className="border-t border-secondary-200 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-secondary-600">Subtotal</span>
                  <span>Rs.{selectedOrder.subtotal.toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-secondary-600">Shipping</span>
                  <span>
                    {selectedOrder.shipping === 0 ? (
                      <span className="text-success-600">FREE</span>
                    ) : (
                      `Rs.${selectedOrder.shipping.toFixed(0)}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>Rs.{selectedOrder.total.toFixed(0)}</span>
                </div>
              </div>

              <div className="flex gap-3">
                {statusOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      handleStatusUpdate(selectedOrder.id, opt.value)
                    }}
                    className={`flex-1 py-2 text-sm font-medium rounded-sm transition-colors ${
                      selectedOrder.status === opt.value
                        ? 'bg-secondary-900 text-white'
                        : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminOrders
