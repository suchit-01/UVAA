import { Link } from 'react-router-dom'
import { Heart, ShoppingBag } from 'lucide-react'
import { Tables } from '../lib/supabase'
import { useWishlist } from '../contexts/WishlistContext'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'

interface ProductCardProps {
  product: Tables<'products'>
}

function ProductCard({ product }: ProductCardProps) {
  const { isInWishlist, addItem: addToWishlist, removeItem: removeFromWishlist } = useWishlist()
  const { addItem: addToCart } = useCart()
  const { user } = useAuth()

  const discount =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round(
          ((product.compare_at_price - product.price) / product.compare_at_price) * 100
        )
      : null

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id)
    } else {
      addToWishlist(product.id)
    }
  }

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (product.sizes.length > 0 && product.colors.length > 0) {
      addToCart(product.id, product.sizes[0], product.colors[0])
    }
  }

  const inWishlist = isInWishlist(product.id)

  return (
    <div className="group">
      <Link to={`/product/${product.slug}`} className="card block">
        <div className="relative aspect-[3/4] overflow-hidden bg-secondary-100">
          <img
            src={product.images[0] || '/placeholder.jpg'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {discount && (
            <span className="absolute top-3 left-3 bg-accent-500 text-white text-xs font-medium px-2 py-1 rounded-sm">
              -{discount}%
            </span>
          )}

          <button
            onClick={handleWishlistToggle}
            className={`absolute top-3 right-3 p-2 rounded-full transition-all duration-200 ${
              inWishlist
                ? 'bg-error-500 text-white'
                : 'bg-white/90 text-secondary-700 hover:bg-white'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${inWishlist ? 'fill-current' : ''}`}
            />
          </button>

          {user && product.inventory > 0 && product.sizes.length > 0 && (
            <button
              onClick={handleAddToCart}
              className="absolute bottom-3 right-3 p-2 bg-secondary-900 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-secondary-700"
            >
              <ShoppingBag className="h-4 w-4" />
            </button>
          )}

          {product.inventory === 0 && (
            <div className="absolute inset-0 bg-secondary-900/50 flex items-center justify-center">
              <span className="bg-white text-secondary-900 text-sm font-medium px-4 py-2 rounded-sm">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        <div className="p-4">
          <p className="text-xs text-secondary-500 uppercase tracking-wider mb-1">
            {product.sizes.join(', ')}
          </p>
          <h3 className="text-sm font-medium text-secondary-900 mb-2 line-clamp-2">
            {product.name}
          </h3>
          <div className="flex items-center space-x-2">
            <span className="text-sm font-semibold text-secondary-900">
              Rs.{product.price.toFixed(0)}
            </span>
            {product.compare_at_price && (
              <span className="text-sm text-secondary-400 line-through">
                Rs.{product.compare_at_price.toFixed(0)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </div>
  )
}

export default ProductCard
