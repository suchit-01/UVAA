import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Heart, Minus, Plus, ShoppingBag, ChevronLeft, Star } from 'lucide-react'
import { supabase, Tables } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'
import { useWishlist } from '../contexts/WishlistContext'
import ProductCard from '../components/ProductCard'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

function ProductPage() {
  const { slug } = useParams()
  const { user } = useAuth()
  const { addItem: addToCart } = useCart()
  const { isInWishlist, addItem: addToWishlist, removeItem: removeFromWishlist } = useWishlist()

  const [product, setProduct] = useState<Tables<'products'> | null>(null)
  const [category, setCategory] = useState<Tables<'categories'> | null>(null)
  const [relatedProducts, setRelatedProducts] = useState<Tables<'products'>[]>([])
  const [loading, setLoading] = useState(true)

  const [selectedSize, setSelectedSize] = useState<string>('')
  const [selectedColor, setSelectedColor] = useState<string>('')
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(0)

  useEffect(() => {
    if (slug) {
      fetchProduct()
    }
  }, [slug])

  const fetchProduct = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle()

    if (data) {
      setProduct(data)
      if (data.category_id) {
        const { data: catData } = await supabase
          .from('categories')
          .select('*')
          .eq('id', data.category_id)
          .maybeSingle()
        setCategory(catData)

        const { data: relatedData } = await supabase
          .from('products')
          .select('*')
          .eq('category_id', data.category_id)
          .neq('id', data.id)
          .eq('is_active', true)
          .limit(4)
        setRelatedProducts(relatedData || [])
      }

      if (data.sizes.length > 0) setSelectedSize(data.sizes[0])
      if (data.colors.length > 0) setSelectedColor(data.colors[0])
    }
    setLoading(false)
  }

  const handleAddToCart = () => {
    if (!user) {
      toast.error('Please sign in to add items to your cart')
      return
    }
    if (!selectedSize) {
      toast.error('Please select a size')
      return
    }
    if (!selectedColor) {
      toast.error('Please select a color')
      return
    }
    addToCart(product!.id, selectedSize, selectedColor, quantity)
  }

  const handleWishlistToggle = () => {
    if (!user) {
      toast.error('Please sign in to add items to your wishlist')
      return
    }
    if (isInWishlist(product!.id)) {
      removeFromWishlist(product!.id)
    } else {
      addToWishlist(product!.id)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <p className="text-secondary-600 mb-4">Product not found</p>
        <Link to="/shop" className="btn-primary">
          Continue Shopping
        </Link>
      </div>
    )
  }

  const discount =
    product.compare_at_price && product.compare_at_price > product.price
      ? Math.round(
          ((product.compare_at_price - product.price) / product.compare_at_price) * 100
        )
      : null

  const inWishlist = isInWishlist(product.id)

  return (
    <div className="min-h-screen pb-16">
      <div className="container-custom py-8">
        <Link
          to="/shop"
          className="inline-flex items-center text-secondary-600 hover:text-secondary-900 mb-8 transition-colors"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back to Shop
        </Link>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          <div className="space-y-4">
            <div className="aspect-[3/4] bg-secondary-100 rounded-sm overflow-hidden">
              <img
                src={product.images[activeImage] || ''}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveImage(index)}
                    className={`flex-shrink-0 w-20 h-24 rounded-sm overflow-hidden border-2 transition-colors ${
                      activeImage === index
                        ? 'border-secondary-900'
                        : 'border-transparent hover:border-secondary-300'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="mb-6">
              {category && (
                <Link
                  to={`/shop/${category.slug}`}
                  className="text-sm text-secondary-500 hover:text-secondary-700 uppercase tracking-wider"
                >
                  {category.name}
                </Link>
              )}
              <h1 className="text-3xl font-display font-semibold text-secondary-900 mt-2">
                {product.name}
              </h1>

              <div className="flex items-center gap-4 mt-4">
                <p className="text-2xl font-semibold text-secondary-900">
                  Rs.{product.price.toFixed(0)}
                </p>
                {product.compare_at_price && (
                  <p className="text-lg text-secondary-400 line-through">
                    Rs.{product.compare_at_price.toFixed(0)}
                  </p>
                )}
                {discount && (
                  <span className="bg-accent-100 text-accent-700 text-sm font-medium px-2 py-1 rounded-sm">
                    {discount}% OFF
                  </span>
                )}
              </div>
            </div>

            {product.description && (
              <p className="text-secondary-600 leading-relaxed mb-8">
                {product.description}
              </p>
            )}

            <div className="space-y-6">
              {product.colors.length > 0 && (
                <div>
                  <label className="label">Color</label>
                  <div className="flex flex-wrap gap-3">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-4 py-2 rounded-sm border text-sm font-medium transition-colors ${
                          selectedColor === color
                            ? 'bg-secondary-900 text-white border-secondary-900'
                            : 'bg-white text-secondary-700 border-secondary-200 hover:border-secondary-400'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {product.sizes.length > 0 && (
                <div>
                  <label className="label flex items-center justify-between">
                    <span>Size</span>
                    <span className="text-xs text-secondary-500 cursor-pointer hover:text-secondary-700">
                      Size Guide
                    </span>
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-4 py-2 rounded-sm border text-sm font-medium transition-colors ${
                          selectedSize === size
                            ? 'bg-secondary-900 text-white border-secondary-900'
                            : 'bg-white text-secondary-700 border-secondary-200 hover:border-secondary-400'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="label">Quantity</label>
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-secondary-200 rounded-sm">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-3 text-secondary-600 hover:text-secondary-900 transition-colors"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-12 text-center font-medium">{quantity}</span>
                    <button
                      onClick={() =>
                        setQuantity(Math.min(product.inventory, quantity + 1))
                      }
                      className="p-3 text-secondary-600 hover:text-secondary-900 transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="text-sm text-secondary-500">
                    {product.inventory > 0
                      ? `${product.inventory} in stock`
                      : 'Out of stock'}
                  </span>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={handleAddToCart}
                  disabled={product.inventory === 0}
                  className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingBag className="h-5 w-5 mr-2" />
                  Add to Cart
                </button>
                <button
                  onClick={handleWishlistToggle}
                  className={`p-4 rounded-sm border transition-colors ${
                    inWishlist
                      ? 'bg-error-50 border-error-200 text-error-500'
                      : 'border-secondary-200 text-secondary-600 hover:border-secondary-400'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${inWishlist ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-secondary-200 space-y-4">
              <div className="flex items-start gap-3">
                <Star className="h-5 w-5 text-accent-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-secondary-900">Premium Quality</p>
                  <p className="text-sm text-secondary-600">
                    Made from the finest fabrics for lasting comfort
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Star className="h-5 w-5 text-accent-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-secondary-900">Easy Care</p>
                  <p className="text-sm text-secondary-600">
                    Machine washable and durable
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Star className="h-5 w-5 text-accent-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-secondary-900">Hassle-Free Returns</p>
                  <p className="text-sm text-secondary-600">
                    30-day easy return policy
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <div className="mt-16 pt-16 border-t border-secondary-200">
            <h2 className="text-2xl font-display font-semibold text-secondary-900 mb-8">
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductPage
