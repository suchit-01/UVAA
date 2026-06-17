import { Link } from 'react-router-dom'
import { Heart, Trash2, ArrowRight } from 'lucide-react'
import { useWishlist } from '../contexts/WishlistContext'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'

function WishlistPage() {
  const { items, loading, removeItem } = useWishlist()
  const { addItem: addToCart } = useCart()
  const { user } = useAuth()

  const handleMoveToCart = (item: typeof items[0]) => {
    if (item.products.sizes.length > 0 && item.products.colors.length > 0) {
      addToCart(item.product_id, item.products.sizes[0], item.products.colors[0])
      removeItem(item.product_id)
    }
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
        <Heart className="h-16 w-16 text-secondary-300 mb-4" />
        <h2 className="text-2xl font-display font-semibold text-secondary-900 mb-2">
          Sign in to view your wishlist
        </h2>
        <p className="text-secondary-600 mb-6 text-center">
          Save your favorite items for later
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
        <Heart className="h-16 w-16 text-secondary-300 mb-4" />
        <h2 className="text-2xl font-display font-semibold text-secondary-900 mb-2">
          Your wishlist is empty
        </h2>
        <p className="text-secondary-600 mb-6 text-center">
          Start adding items you love to your wishlist
        </p>
        <Link to="/shop" className="btn-primary">
          Explore Products
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-16">
      <div className="bg-primary-200 py-12">
        <div className="container-custom text-center">
          <h1 className="text-3xl font-display font-semibold text-secondary-900">
            My Wishlist
          </h1>
          <p className="text-secondary-600 mt-2">
            {items.length} {items.length === 1 ? 'item' : 'items'} saved
          </p>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
          {items.map((item) => {
            const discount =
              item.products.compare_at_price &&
              item.products.compare_at_price > item.products.price
                ? Math.round(
                    ((item.products.compare_at_price - item.products.price) /
                      item.products.compare_at_price) *
                      100
                  )
                : null

            return (
              <div key={item.id} className="group">
                <div className="card relative">
                  <Link
                    to={`/product/${item.products.slug}`}
                    className="block"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden">
                      <img
                        src={item.products.images[0] || ''}
                        alt={item.products.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {discount && (
                        <span className="absolute top-3 left-3 bg-accent-500 text-white text-xs font-medium px-2 py-1 rounded-sm">
                          -{discount}%
                        </span>
                      )}
                      {item.products.inventory === 0 && (
                        <div className="absolute inset-0 bg-secondary-900/50 flex items-center justify-center">
                          <span className="bg-white text-secondary-900 text-sm font-medium px-4 py-2 rounded-sm">
                            Out of Stock
                          </span>
                        </div>
                      )}
                    </div>
                  </Link>

                  <div className="p-4">
                    <Link
                      to={`/product/${item.products.slug}`}
                      className="block text-sm font-medium text-secondary-900 mb-2 line-clamp-2 hover:text-secondary-700"
                    >
                      {item.products.name}
                    </Link>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-sm font-semibold">
                        Rs.{item.products.price.toFixed(0)}
                      </span>
                      {item.products.compare_at_price && (
                        <span className="text-sm text-secondary-400 line-through">
                          Rs.{item.products.compare_at_price.toFixed(0)}
                        </span>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleMoveToCart(item)}
                        disabled={item.products.inventory === 0}
                        className="flex-1 btn-sm btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ArrowRight className="h-4 w-4 mr-1" />
                        Move to Cart
                      </button>
                      <button
                        onClick={() => removeItem(item.product_id)}
                        className="p-2 border border-secondary-200 rounded-sm hover:border-error-200 hover:text-error-500 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default WishlistPage
