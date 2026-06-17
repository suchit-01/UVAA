import { Link } from 'react-router-dom'
import { Minus, Plus, X, ShoppingBag, ArrowRight } from 'lucide-react'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'

function CartPage() {
  const { items, loading, removeItem, updateQuantity, total } = useCart()
  const { user } = useAuth()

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
        <ShoppingBag className="h-16 w-16 text-secondary-300 mb-4" />
        <h2 className="text-2xl font-display font-semibold text-secondary-900 mb-2">
          Sign in to view your cart
        </h2>
        <p className="text-secondary-600 mb-6 text-center">
          Add items to your cart and check out securely
        </p>
        <Link to="/auth" className="btn-primary">
          Sign In
        </Link>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <ShoppingBag className="h-16 w-16 text-secondary-300 mb-4" />
        <h2 className="text-2xl font-display font-semibold text-secondary-900 mb-2">
          Your cart is empty
        </h2>
        <p className="text-secondary-600 mb-6 text-center">
          Looks like you have not added anything to your cart yet
        </p>
        <Link to="/shop" className="btn-primary">
          Start Shopping
        </Link>
      </div>
    )
  }

  const shipping = total >= 999 ? 0 : 99
  const orderTotal = total + shipping

  return (
    <div className="min-h-screen pb-16">
      <div className="bg-primary-200 py-12">
        <div className="container-custom text-center">
          <h1 className="text-3xl font-display font-semibold text-secondary-900">
            Shopping Cart
          </h1>
          <p className="text-secondary-600 mt-2">
            {items.length} {items.length === 1 ? 'item' : 'items'} in your cart
          </p>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="bg-white rounded-sm shadow-sm p-4 sm:p-6"
                >
                  <div className="flex gap-4">
                    <Link
                      to={`/product/${item.products.slug}`}
                      className="flex-shrink-0 w-20 h-24 sm:w-32 sm:h-40 bg-secondary-100 rounded-sm overflow-hidden"
                    >
                      <img
                        src={item.products.images[0] || ''}
                        alt={item.products.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <div>
                          <Link
                            to={`/product/${item.products.slug}`}
                            className="font-medium text-secondary-900 hover:text-secondary-700 line-clamp-2"
                          >
                            {item.products.name}
                          </Link>
                          <p className="text-sm text-secondary-500 mt-1">
                            Size: {item.size} | Color: {item.color}
                          </p>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-secondary-400 hover:text-error-500 transition-colors p-1"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center border border-secondary-200 rounded-sm">
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            className="p-2 text-secondary-600 hover:text-secondary-900 transition-colors"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-10 text-center text-sm font-medium">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                Math.min(
                                  item.products.inventory,
                                  item.quantity + 1
                                )
                              )
                            }
                            className="p-2 text-secondary-600 hover:text-secondary-900 transition-colors"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        <p className="font-semibold text-secondary-900">
                          Rs.{(item.products.price * item.quantity).toFixed(0)}
                        </p>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4 mt-8 lg:mt-0">
            <div className="bg-white rounded-sm shadow-sm p-6 lg:sticky lg:top-24">
              <h2 className="text-lg font-semibold text-secondary-900 mb-6">
                Order Summary
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-secondary-600">Subtotal</span>
                  <span className="font-medium text-secondary-900">
                    Rs.{total.toFixed(0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-secondary-600">Shipping</span>
                  <span className="font-medium text-secondary-900">
                    {shipping === 0 ? (
                      <span className="text-success-600">FREE</span>
                    ) : (
                      `Rs.${shipping}`
                    )}
                  </span>
                </div>
                {shipping > 0 && (
                  <p className="text-xs text-success-600">
                    Add Rs.{(999 - total).toFixed(0)} more for free shipping
                  </p>
                )}
              </div>

              <hr className="my-6" />

              <div className="flex justify-between text-lg font-semibold">
                <span className="text-secondary-900">Total</span>
                <span className="text-secondary-900">
                  Rs.{orderTotal.toFixed(0)}
                </span>
              </div>

              <Link
                to="/checkout"
                className="btn-primary w-full mt-6"
              >
                Checkout
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>

              <Link
                to="/shop"
                className="btn-ghost w-full mt-4 text-secondary-600"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CartPage
