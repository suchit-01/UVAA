import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Star, Truck, RefreshCw, Shield } from 'lucide-react'
import { supabase, Tables } from '../lib/supabase'
import ProductCard from '../components/ProductCard'
import LoadingSpinner from '../components/LoadingSpinner'

const features = [
  {
    icon: Truck,
    title: 'Free Shipping',
    description: 'On orders over Rs.999',
  },
  {
    icon: RefreshCw,
    title: 'Easy Returns',
    description: '30-day return policy',
  },
  {
    icon: Shield,
    title: 'Secure Payment',
    description: '100% secure checkout',
  },
]

const testimonials = [
  {
    name: 'Priya S.',
    rating: 5,
    text: 'The softest bras I have ever worn! UVAA has become my go-to for all my innerwear needs.',
  },
  {
    name: 'Ananya R.',
    rating: 5,
    text: 'Beautiful sleepwear that keeps me comfortable all night. The quality is exceptional.',
  },
  {
    name: 'Meera K.',
    rating: 5,
    text: 'Finally found loungewear that looks as good as it feels. Love the neutral colors!',
  },
]

function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Tables<'products'>[]>([])
  const [categories, setCategories] = useState<Tables<'categories'>[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      const [productsRes, categoriesRes] = await Promise.all([
        supabase.from('products').select('*').eq('is_featured', true).eq('is_active', true).limit(8),
        supabase.from('categories').select('*'),
      ])

      setFeaturedProducts(productsRes.data || [])
      setCategories(categoriesRes.data || [])
      setLoading(false)
    }

    fetchData()
  }, [])

  return (
    <div>
      <section className="relative min-h-[90vh] flex items-center">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://images.pexels.com/photos/6311392/pexels-photo-6311392.jpeg?auto=compress&cs=tinysrgb&w=1920')`,
          }}
        >
          <div className="absolute inset-0 bg-secondary-900/40" />
        </div>

        <div className="container-custom relative z-10 py-20">
          <div className="max-w-2xl animate-fade-in">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-semibold text-white mb-6 leading-tight">
              Comfort Meets
              <br />
              Everyday Style
            </h1>
            <p className="text-lg text-white/90 mb-8 max-w-lg">
              Premium women's innerwear, loungewear, sleepwear, and everyday
              essentials. Designed for your comfort, crafted with care.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/shop" className="btn-primary btn-lg">
                Shop Collection
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link to="/about" className="btn-secondary btn-lg bg-white">
                Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-secondary-900">
        <div className="container-custom">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="flex items-center justify-center space-x-4"
              >
                <feature.icon className="h-8 w-8 text-accent-400 flex-shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-secondary-300">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-semibold text-secondary-900 mb-4">
              Shop by Category
            </h2>
            <p className="text-secondary-600 max-w-2xl mx-auto">
              Explore our curated collections designed for your comfort and style
            </p>
          </div>

          {loading ? (
            <LoadingSpinner size="lg" />
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to={`/shop/${category.slug}`}
                  className="group relative aspect-[3/4] rounded-sm overflow-hidden"
                >
                  <img
                    src={category.image_url || ''}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-secondary-900/80 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="text-xl font-display font-semibold text-white mb-1">
                      {category.name}
                    </h3>
                    <p className="text-white/80 text-sm flex items-center">
                      Shop Now
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-2 transition-transform" />
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-primary-100">
        <div className="container-custom">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12">
            <div>
              <h2 className="text-3xl font-display font-semibold text-secondary-900 mb-4">
                Featured Products
              </h2>
              <p className="text-secondary-600">
                Handpicked essentials that you will love
              </p>
            </div>
            <Link
              to="/shop"
              className="mt-4 lg:mt-0 text-secondary-900 font-medium flex items-center hover:text-secondary-700 transition-colors"
            >
              View All Products
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner size="lg" />
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-20">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1">
              <h2 className="text-3xl font-display font-semibold text-secondary-900 mb-6">
                Designed for Your
                <br />
                Everyday Comfort
              </h2>
              <p className="text-secondary-600 mb-6 leading-relaxed">
                At UVAA, we believe that comfort should never compromise on style.
                Our collections are thoughtfully designed using premium fabrics
                that feel soft against your skin while offering the support you need
                throughout the day.
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-secondary-700">
                  <Star className="h-5 w-5 text-accent-500 mr-3 flex-shrink-0" />
                  Premium quality fabrics
                </li>
                <li className="flex items-center text-secondary-700">
                  <Star className="h-5 w-5 text-accent-500 mr-3 flex-shrink-0" />
                  Inclusive size range
                </li>
                <li className="flex items-center text-secondary-700">
                  <Star className="h-5 w-5 text-accent-500 mr-3 flex-shrink-0" />
                  Thoughtful, feminine designs
                </li>
                <li className="flex items-center text-secondary-700">
                  <Star className="h-5 w-5 text-accent-500 mr-3 flex-shrink-0" />
                  Sustainably minded production
                </li>
              </ul>
              <Link to="/shop" className="btn-primary">
                Explore Collection
              </Link>
            </div>

            <div className="order-1 lg:order-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="aspect-[3/4] rounded-sm overflow-hidden">
                    <img
                      src="https://images.pexels.com/photos/6934728/pexels-photo-6934728.jpeg?auto=compress&cs=tinysrgb&w=800"
                      alt="Premium innerwear"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="aspect-square rounded-sm overflow-hidden">
                    <img
                      src="https://images.pexels.com/photos/6945898/pexels-photo-6945898.jpeg?auto=compress&cs=tinysrgb&w=800"
                      alt="Comfortable essentials"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="space-y-4 pt-8">
                  <div className="aspect-square rounded-sm overflow-hidden">
                    <img
                      src="https://images.pexels.com/photos/6945634/pexels-photo-6945634.jpeg?auto=compress&cs=tinysrgb&w=800"
                      alt="Beautiful sleepwear"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="aspect-[3/4] rounded-sm overflow-hidden">
                    <img
                      src="https://images.pexels.com/photos/6945703/pexels-photo-6945703.jpeg?auto=compress&cs=tinysrgb&w=800"
                      alt="Cozy loungewear"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-secondary-900">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-semibold text-white mb-4">
              What Our Customers Say
            </h2>
            <p className="text-secondary-300 max-w-2xl mx-auto">
              Join thousands of happy customers who have made UVAA their trusted choice
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <div
                key={testimonial.name}
                className="bg-secondary-800 rounded-sm p-6"
              >
                <div className="flex mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-5 w-5 text-accent-400 fill-current"
                    />
                  ))}
                </div>
                <p className="text-secondary-200 mb-4 leading-relaxed">
                  "{testimonial.text}"
                </p>
                <p className="text-white font-medium">{testimonial.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container-custom">
          <div className="relative rounded-sm overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url('https://images.pexels.com/photos/6945669/pexels-photo-6945669.jpeg?auto=compress&cs=tinysrgb&w=1920')`,
              }}
            />
            <div className="absolute inset-0 bg-secondary-900/70" />

            <div className="relative z-10 py-20 px-8 text-center">
              <h2 className="text-3xl lg:text-4xl font-display font-semibold text-white mb-4">
                Get 15% Off Your First Order
              </h2>
              <p className="text-white/80 mb-8 max-w-lg mx-auto">
                Subscribe to our newsletter and receive exclusive offers, new arrivals,
                and styling tips.
              </p>
              <form className="flex flex-col sm:flex-row max-w-md mx-auto gap-4">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-3 rounded-sm text-secondary-900 focus:outline-none"
                />
                <button type="submit" className="btn-accent">
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
