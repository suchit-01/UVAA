import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, CreditCard, MapPin, User, Phone, Check } from 'lucide-react'
import { supabase, Tables } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

declare global {
  interface Window {
    Razorpay: any
  }
}

function CheckoutPage() {
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const { items, total, clearCart } = useCart()

  const [loading, setLoading] = useState(false)
  const [addresses, setAddresses] = useState<Tables<'addresses'>[]>([])
  const [selectedAddress, setSelectedAddress] = useState<string>('')
  const [showNewAddress, setShowNewAddress] = useState(false)

  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: 'Maharashtra',
    pincode: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (user) {
      fetchAddresses()
    }
  }, [user])

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddress) {
      const defaultAddress = addresses.find((a) => a.is_default)
      setSelectedAddress(defaultAddress?.id || addresses[0].id)
    }
  }, [addresses])

  const fetchAddresses = async () => {
    const { data } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user!.id)
      .order('is_default', { ascending: false })

    setAddresses(data || [])
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.full_name.trim()) newErrors.full_name = 'Full name is required'
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required'
    else if (!/^[6-9]\d{9}$/.test(formData.phone)) newErrors.phone = 'Invalid phone number'
    if (!formData.address_line1.trim()) newErrors.address_line1 = 'Address is required'
    if (!formData.city.trim()) newErrors.city = 'City is required'
    if (!formData.state.trim()) newErrors.state = 'State is required'
    if (!formData.pincode.trim()) newErrors.pincode = 'Pincode is required'
    else if (!/^\d{6}$/.test(formData.pincode)) newErrors.pincode = 'Invalid pincode'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const saveAddress = async () => {
    if (!validateForm()) return null

    const { data, error } = await supabase
      .from('addresses')
      .insert({
        user_id: user!.id,
        full_name: formData.full_name,
        phone: formData.phone,
        address_line1: formData.address_line1,
        address_line2: formData.address_line2 || null,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        is_default: addresses.length === 0,
      })
      .select()
      .maybeSingle()

    if (error) {
      toast.error('Failed to save address')
      return null
    }

    await fetchAddresses()
    return data
  }

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const handlePayment = async () => {
    if (!showNewAddress && !selectedAddress) {
      toast.error('Please select or add a shipping address')
      return
    }

    let addressToUse = addresses.find((a) => a.id === selectedAddress)

    if (showNewAddress) {
      const newAddress = await saveAddress()
      if (!newAddress) return
      addressToUse = newAddress as Tables<'addresses'>
    }

    if (!addressToUse) {
      toast.error('Please select a shipping address')
      return
    }

    setLoading(true)

    const res = await loadRazorpay()
    if (!res) {
      toast.error('Failed to load payment gateway')
      setLoading(false)
      return
    }

    const orderNumber = `UVAA${Date.now().toString().slice(-8)}`
    const shipping = total >= 999 ? 0 : 99
    const orderTotal = total + shipping

    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user!.id,
        order_number: orderNumber,
        total: orderTotal,
        subtotal: total,
        shipping: shipping,
        shipping_address: addressToUse,
        payment_method: 'razorpay',
        payment_status: 'pending',
        status: 'pending',
      })
      .select()
      .maybeSingle()

    if (orderError || !orderData) {
      toast.error('Failed to create order')
      setLoading(false)
      return
    }

    const orderItems = items.map((item) => ({
      order_id: orderData.id,
      product_id: item.product_id,
      product_name: item.products.name,
      price: item.products.price,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
    }))

    const { error: itemsError } = await supabase.from('order_items').insert(orderItems)

    if (itemsError) {
      toast.error('Failed to add order items')
      setLoading(false)
      return
    }

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_DEMO',
      amount: Math.round(orderTotal * 100),
      currency: 'INR',
      name: 'UVAA',
      description: `Order ${orderNumber}`,
      order_id: undefined,
      handler: async (response: any) => {
        const { error } = await supabase
          .from('orders')
          .update({
            payment_id: response.razorpay_payment_id,
            payment_status: 'paid',
            status: 'confirmed',
          })
          .eq('id', orderData.id)

        if (error) {
          toast.error('Failed to update order')
          return
        }

        await clearCart()
        toast.success('Order placed successfully!')
        navigate(`/orders?order=${orderNumber}`)
      },
      prefill: {
        name: addressToUse.full_name,
        email: user!.email,
        contact: addressToUse.phone,
      },
      notes: {
        order_number: orderNumber,
      },
      theme: {
        color: '#312826',
      },
      modal: {
        ondismiss: async () => {
          await supabase
            .from('orders')
            .update({
              status: 'cancelled',
              payment_status: 'failed',
            })
            .eq('id', orderData.id)

          toast.error('Payment cancelled')
          setLoading(false)
        },
      },
    }

    const rzp = new window.Razorpay(options)
    rzp.open()
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <Lock className="h-16 w-16 text-secondary-300 mb-4" />
        <h2 className="text-2xl font-display font-semibold text-secondary-900 mb-2">
          Sign in to checkout
        </h2>
        <p className="text-secondary-600 mb-6 text-center">
          Sign in to complete your purchase securely
        </p>
        <Link to="/auth?redirect=/checkout" className="btn-primary">
          Sign In
        </Link>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <h2 className="text-2xl font-display font-semibold text-secondary-900 mb-2">
          Your cart is empty
        </h2>
        <p className="text-secondary-600 mb-6 text-center">
          Add some items to your cart to checkout
        </p>
        <Link to="/shop" className="btn-primary">
          Start Shopping
        </Link>
      </div>
    )
  }

  const shipping = total >= 999 ? 0 : 99
  const orderTotal = total + shipping

  const indianStates = [
    'Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Gujarat',
    'Uttar Pradesh', 'West Bengal', 'Rajasthan', 'Kerala', 'Haryana',
    'Punjab', 'Telangana', 'Madhya Pradesh', 'Bihar', 'Andhra Pradesh',
    'Odisha', 'Jharkhand', 'Chhattisgarh', 'Goa', 'Assam',
  ]

  return (
    <div className="min-h-screen pb-16 bg-secondary-50">
      <div className="bg-primary-200 py-12">
        <div className="container-custom text-center">
          <h1 className="text-3xl font-display font-semibold text-secondary-900">
            Checkout
          </h1>
          <p className="text-secondary-600 mt-2">Secure checkout with Razorpay</p>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="bg-white rounded-sm shadow-sm p-6 mb-6">
              <h2 className="text-lg font-semibold text-secondary-900 mb-6 flex items-center">
                <MapPin className="h-5 w-5 mr-2 text-secondary-500" />
                Shipping Address
              </h2>

              {addresses.length > 0 && !showNewAddress && (
                <div className="space-y-4 mb-6">
                  {addresses.map((address) => (
                    <label
                      key={address.id}
                      className={`block p-4 border rounded-sm cursor-pointer transition-colors ${
                        selectedAddress === address.id
                          ? 'border-secondary-900 bg-secondary-50'
                          : 'border-secondary-200 hover:border-secondary-400'
                      }`}
                    >
                      <div className="flex items-start">
                        <input
                          type="radio"
                          name="address"
                          value={address.id}
                          checked={selectedAddress === address.id}
                          onChange={(e) => setSelectedAddress(e.target.value)}
                          className="mt-1"
                        />
                        <div className="ml-3 flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-secondary-900">
                              {address.full_name}
                            </span>
                            {address.is_default && (
                              <span className="badge-success">Default</span>
                            )}
                          </div>
                          <p className="text-sm text-secondary-600 mt-1">
                            {address.address_line1}
                            {address.address_line2 && `, ${address.address_line2}`}
                          </p>
                          <p className="text-sm text-secondary-600">
                            {address.city}, {address.state} - {address.pincode}
                          </p>
                          <p className="text-sm text-secondary-600">Phone: {address.phone}</p>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {addresses.length > 0 && !showNewAddress && (
                <button
                  onClick={() => setShowNewAddress(true)}
                  className="btn-ghost w-full"
                >
                  + Add New Address
                </button>
              )}

              {(showNewAddress || addresses.length === 0) && (
                <div className="space-y-4">
                  {addresses.length > 0 && (
                    <button
                      onClick={() => setShowNewAddress(false)}
                      className="text-sm link text-secondary-600"
                    >
                      Use saved address
                    </button>
                  )}

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary-400" />
                        <input
                          type="text"
                          name="full_name"
                          value={formData.full_name}
                          onChange={handleInputChange}
                          className={`input pl-10 ${errors.full_name ? 'input-error' : ''}`}
                          placeholder="John Doe"
                        />
                      </div>
                      {errors.full_name && (
                        <p className="text-error-500 text-sm mt-1">{errors.full_name}</p>
                      )}
                    </div>

                    <div>
                      <label className="label">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary-400" />
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className={`input pl-10 ${errors.phone ? 'input-error' : ''}`}
                          placeholder="9876543210"
                        />
                      </div>
                      {errors.phone && (
                        <p className="text-error-500 text-sm mt-1">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="label">Address Line 1</label>
                    <input
                      type="text"
                      name="address_line1"
                      value={formData.address_line1}
                      onChange={handleInputChange}
                      className={`input ${errors.address_line1 ? 'input-error' : ''}`}
                      placeholder="House/Flat No., Building Name"
                    />
                    {errors.address_line1 && (
                      <p className="text-error-500 text-sm mt-1">{errors.address_line1}</p>
                    )}
                  </div>

                  <div>
                    <label className="label">Address Line 2 (Optional)</label>
                    <input
                      type="text"
                      name="address_line2"
                      value={formData.address_line2}
                      onChange={handleInputChange}
                      className="input"
                      placeholder="Street, Area, Landmark"
                    />
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="label">City</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className={`input ${errors.city ? 'input-error' : ''}`}
                        placeholder="Mumbai"
                      />
                      {errors.city && (
                        <p className="text-error-500 text-sm mt-1">{errors.city}</p>
                      )}
                    </div>

                    <div>
                      <label className="label">State</label>
                      <select
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        className={`input ${errors.state ? 'input-error' : ''}`}
                      >
                        {indianStates.map((state) => (
                          <option key={state} value={state}>
                            {state}
                          </option>
                        ))}
                      </select>
                      {errors.state && (
                        <p className="text-error-500 text-sm mt-1">{errors.state}</p>
                      )}
                    </div>

                    <div>
                      <label className="label">Pincode</label>
                      <input
                        type="text"
                        name="pincode"
                        value={formData.pincode}
                        onChange={handleInputChange}
                        className={`input ${errors.pincode ? 'input-error' : ''}`}
                        placeholder="400001"
                        maxLength={6}
                      />
                      {errors.pincode && (
                        <p className="text-error-500 text-sm mt-1">{errors.pincode}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-sm shadow-sm p-6">
              <h2 className="text-lg font-semibold text-secondary-900 mb-4 flex items-center">
                <CreditCard className="h-5 w-5 mr-2 text-secondary-500" />
                Payment Method
              </h2>
              <div className="p-4 border border-secondary-200 rounded-sm bg-secondary-50">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-secondary-900">Razorpay</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-secondary-600">
                      Cards, UPI, Net Banking, Wallets
                    </span>
                    <Check className="h-5 w-5 text-success-500" />
                  </div>
                </div>
              </div>
              <p className="text-xs text-secondary-500 mt-4 flex items-center">
                <Lock className="h-3 w-3 mr-1" />
                Your payment information is secure and encrypted
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 mt-8 lg:mt-0">
            <div className="bg-white rounded-sm shadow-sm p-6 lg:sticky lg:top-24">
              <h2 className="text-lg font-semibold text-secondary-900 mb-6">
                Order Summary
              </h2>

              <ul className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                {items.map((item) => (
                  <li key={item.id} className="flex items-center gap-4">
                    <div className="w-16 h-20 bg-secondary-100 rounded-sm overflow-hidden flex-shrink-0">
                      <img
                        src={item.products.images[0] || ''}
                        alt={item.products.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-secondary-900 line-clamp-1">
                        {item.products.name}
                      </p>
                      <p className="text-xs text-secondary-500">
                        {item.size} | {item.color} x {item.quantity}
                      </p>
                      <p className="text-sm font-medium text-secondary-900 mt-1">
                        Rs.{(item.products.price * item.quantity).toFixed(0)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <hr className="mb-4" />

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-secondary-600">Subtotal</span>
                  <span className="font-medium">Rs.{total.toFixed(0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-secondary-600">Shipping</span>
                  <span className="font-medium">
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

              <hr className="my-4" />

              <div className="flex justify-between text-lg font-semibold">
                <span>Total</span>
                <span>Rs.{orderTotal.toFixed(0)}</span>
              </div>

              <button
                onClick={handlePayment}
                disabled={loading}
                className="btn-accent w-full mt-6 font-semibold disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <LoadingSpinner size="sm" />
                    <span className="ml-2">Processing...</span>
                  </span>
                ) : (
                  `Pay Rs.${orderTotal.toFixed(0)}`
                )}
              </button>

              <Link
                to="/cart"
                className="btn-ghost w-full mt-4 text-secondary-600"
              >
                Back to Cart
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage
