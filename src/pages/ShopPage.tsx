import { useState, useEffect } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { SlidersHorizontal, ChevronDown } from 'lucide-react'
import { supabase, Tables } from '../lib/supabase'
import ProductCard from '../components/ProductCard'
import LoadingSpinner from '../components/LoadingSpinner'

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
]

function ShopPage() {
  const { category } = useParams()
  const [searchParams] = useSearchParams()
  const searchQuery = searchParams.get('search') || ''

  const [products, setProducts] = useState<Tables<'products'>[]>([])
  const [categories, setCategories] = useState<Tables<'categories'>[]>([])
  const [loading, setLoading] = useState(true)
  const [filterOpen, setFilterOpen] = useState(false)
  const [sortBy, setSortBy] = useState('featured')
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 3000])
  const [selectedSizes, setSelectedSizes] = useState<string[]>([])

  const allSizes = ['XS', 'S', 'M', 'L', 'XL']

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [category, sortBy, priceRange, selectedSizes, searchQuery])

  const fetchCategories = async () => {
    const { data } = await supabase.from('categories').select('*')
    setCategories(data || [])
  }

  const fetchProducts = async () => {
    setLoading(true)
    let query = supabase.from('products').select('*').eq('is_active', true)

    if (category) {
      const catSlug = decodeURIComponent(category)
      const { data: catData } = await supabase
        .from('categories')
        .select('id')
        .eq('slug', catSlug)
        .maybeSingle()

      if (catData) {
        query = query.eq('category_id', catData.id)
      }
    }

    if (searchQuery) {
      query = query.or(`name.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`)
    }

    if (sortBy === 'newest') {
      query = query.order('created_at', { ascending: false })
    } else if (sortBy === 'price_asc') {
      query = query.order('price', { ascending: true })
    } else if (sortBy === 'price_desc') {
      query = query.order('price', { ascending: false })
    } else {
      query = query.order('is_featured', { ascending: false })
    }

    const { data } = await query

    let filtered = data || []

    filtered = filtered.filter(
      (p) => p.price >= priceRange[0] && p.price <= priceRange[1]
    )

    if (selectedSizes.length > 0) {
      filtered = filtered.filter((p) =>
        p.sizes.some((s: string) => selectedSizes.includes(s))
      )
    }

    setProducts(filtered)
    setLoading(false)
  }

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    )
  }

  const clearFilters = () => {
    setPriceRange([0, 3000])
    setSelectedSizes([])
    setSortBy('featured')
  }

  const currentCategory = category
    ? categories.find((c) => c.slug === decodeURIComponent(category))
    : null

  return (
    <div className="min-h-screen">
      <div className="bg-primary-200 py-16">
        <div className="container-custom text-center">
          <h1 className="text-4xl font-display font-semibold text-secondary-900 mb-4">
            {searchQuery
              ? `Search Results for "${searchQuery}"`
              : currentCategory
              ? currentCategory.name
              : 'Shop All'}
          </h1>
          {currentCategory?.description && (
            <p className="text-secondary-600 max-w-2xl mx-auto">
              {currentCategory.description}
            </p>
          )}
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className="lg:hidden flex items-center justify-center space-x-2 btn-secondary"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filters</span>
          </button>

          <aside
            className={`lg:w-64 flex-shrink-0 ${
              filterOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="sticky top-24 space-y-6">
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-secondary-900">Categories</h3>
                </div>
                <nav className="space-y-2">
                  <Link
                    to="/shop"
                    className={`block py-2 px-3 rounded-sm text-sm transition-colors ${
                      !category
                        ? 'bg-secondary-900 text-white'
                        : 'text-secondary-700 hover:bg-secondary-50'
                    }`}
                  >
                    All Products
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/shop/${cat.slug}`}
                      className={`block py-2 px-3 rounded-sm text-sm transition-colors ${
                        currentCategory?.id === cat.id
                          ? 'bg-secondary-900 text-white'
                          : 'text-secondary-700 hover:bg-secondary-50'
                      }`}
                    >
                      {cat.name}
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="card p-6">
                <h3 className="font-semibold text-secondary-900 mb-4">Price Range</h3>
                <div className="space-y-4">
                  <div>
                    <label className="label">Min Price</label>
                    <input
                      type="number"
                      value={priceRange[0]}
                      onChange={(e) =>
                        setPriceRange([Number(e.target.value), priceRange[1]])
                      }
                      className="input text-sm"
                      min={0}
                      max={priceRange[1]}
                    />
                  </div>
                  <div>
                    <label className="label">Max Price</label>
                    <input
                      type="number"
                      value={priceRange[1]}
                      onChange={(e) =>
                        setPriceRange([priceRange[0], Number(e.target.value)])
                      }
                      className="input text-sm"
                      min={priceRange[0]}
                    />
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <h3 className="font-semibold text-secondary-900 mb-4">Size</h3>
                <div className="flex flex-wrap gap-2">
                  {allSizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => toggleSize(size)}
                      className={`px-4 py-2 text-sm rounded-sm border transition-colors ${
                        selectedSizes.includes(size)
                          ? 'bg-secondary-900 text-white border-secondary-900'
                          : 'bg-white text-secondary-700 border-secondary-200 hover:border-secondary-400'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {(selectedSizes.length > 0 || priceRange[0] > 0 || priceRange[1] < 3000) && (
                <button
                  onClick={clearFilters}
                  className="w-full btn-ghost text-secondary-600 hover:text-secondary-900"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          </aside>

          <div className="flex-1">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <p className="text-secondary-600 text-sm">
                Showing {products.length} products
              </p>

              <div className="relative w-full sm:w-48">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="input text-sm appearance-none pr-10 cursor-pointer"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary-500 pointer-events-none" />
              </div>
            </div>

            {loading ? (
              <div className="py-20">
                <LoadingSpinner size="lg" />
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-secondary-600 mb-4">No products found</p>
                <button onClick={clearFilters} className="btn-secondary">
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ShopPage
