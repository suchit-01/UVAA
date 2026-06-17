import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { User, Mail, Phone, MapPin, Plus, Edit2 } from 'lucide-react'
import { supabase, Tables } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

function ProfilePage() {
  const { user, profile, updateProfile } = useAuth()
  const [addresses, setAddresses] = useState<Tables<'addresses'>[]>([])
  const [loading, setLoading] = useState(true)
  const [editingProfile, setEditingProfile] = useState(false)
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null)

  const [profileForm, setProfileForm] = useState({
    full_name: '',
    phone: '',
  })

  const [addressForm, setAddressForm] = useState({
    full_name: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: 'Maharashtra',
    pincode: '',
  })

  useEffect(() => {
    if (user) {
      fetchData()
    }
  }, [user])

  useEffect(() => {
    if (profile) {
      setProfileForm({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
      })
    }
  }, [profile])

  const fetchData = async () => {
    setLoading(true)
    const { data: addressData } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user!.id)
      .order('is_default', { ascending: false })
    setAddresses(addressData || [])
    setLoading(false)
  }

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    const { error } = await updateProfile(profileForm)
    if (error) {
      toast.error('Failed to update profile')
    } else {
      toast.success('Profile updated successfully')
      setEditingProfile(false)
    }
  }

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const addressData = {
      user_id: user!.id,
      ...addressForm,
      address_line2: addressForm.address_line2 || null,
    }

    if (editingAddressId) {
      const { error } = await supabase
        .from('addresses')
        .update(addressForm)
        .eq('id', editingAddressId)

      if (error) {
        toast.error('Failed to update address')
      } else {
        toast.success('Address updated successfully')
        setEditingAddressId(null)
        setAddressForm({
          full_name: '',
          phone: '',
          address_line1: '',
          address_line2: '',
          city: '',
          state: 'Maharashtra',
          pincode: '',
        })
        setShowAddressForm(false)
        fetchData()
      }
    } else {
      const { error } = await supabase.from('addresses').insert({
        ...addressData,
        is_default: addresses.length === 0,
      })

      if (error) {
        toast.error('Failed to add address')
      } else {
        toast.success('Address added successfully')
        setAddressForm({
          full_name: '',
          phone: '',
          address_line1: '',
          address_line2: '',
          city: '',
          state: 'Maharashtra',
          pincode: '',
        })
        setShowAddressForm(false)
        fetchData()
      }
    }
  }

  const handleDeleteAddress = async (id: string) => {
    if (!confirm('Are you sure you want to delete this address?')) return

    const { error } = await supabase.from('addresses').delete().eq('id', id)

    if (error) {
      toast.error('Failed to delete address')
    } else {
      toast.success('Address deleted')
      fetchData()
    }
  }

  const handleSetDefault = async (id: string) => {
    await supabase
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', user!.id)

    await supabase
      .from('addresses')
      .update({ is_default: true })
      .eq('id', id)

    fetchData()
    toast.success('Default address updated')
  }

  const editAddress = (address: Tables<'addresses'>) => {
    setEditingAddressId(address.id)
    setAddressForm({
      full_name: address.full_name,
      phone: address.phone,
      address_line1: address.address_line1,
      address_line2: address.address_line2 || '',
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    })
    setShowAddressForm(true)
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
        <User className="h-16 w-16 text-secondary-300 mb-4" />
        <h2 className="text-2xl font-display font-semibold text-secondary-900 mb-2">
          Sign in to view your profile
        </h2>
        <Link to="/auth" className="btn-primary">
          Sign In
        </Link>
      </div>
    )
  }

  const indianStates = [
    'Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Gujarat',
    'Uttar Pradesh', 'West Bengal', 'Rajasthan', 'Kerala', 'Haryana',
  ]

  return (
    <div className="min-h-screen pb-16 bg-secondary-50">
      <div className="bg-primary-200 py-12">
        <div className="container-custom text-center">
          <h1 className="text-3xl font-display font-semibold text-secondary-900">
            My Profile
          </h1>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="card p-6 mb-6">
              <div className="text-center">
                <div className="w-20 h-20 bg-primary-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="h-10 w-10 text-secondary-500" />
                </div>
                <h2 className="text-xl font-semibold text-secondary-900">
                  {profile?.full_name || 'User'}
                </h2>
                <p className="text-secondary-500 text-sm">{user.email}</p>
              </div>
            </div>

            <nav className="space-y-2">
              <Link
                to="/profile"
                className="block p-4 rounded-sm bg-secondary-900 text-white"
              >
                <User className="h-5 w-5 inline mr-3" />
                Profile
              </Link>
              <Link
                to="/orders"
                className="block p-4 rounded-sm hover:bg-secondary-50 text-secondary-700"
              >
                <MapPin className="h-5 w-5 inline mr-3" />
                My Orders
              </Link>
              <Link
                to="/wishlist"
                className="block p-4 rounded-sm hover:bg-secondary-50 text-secondary-700"
              >
                <MapPin className="h-5 w-5 inline mr-3" />
                Wishlist
              </Link>
            </nav>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-secondary-900">
                  Personal Information
                </h2>
                {!editingProfile && (
                  <button
                    onClick={() => setEditingProfile(true)}
                    className="btn-ghost text-secondary-600"
                  >
                    <Edit2 className="h-4 w-4 mr-2" />
                    Edit
                  </button>
                )}
              </div>

              {editingProfile ? (
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div>
                    <label className="label">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary-400" />
                      <input
                        type="text"
                        value={profileForm.full_name}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, full_name: e.target.value }))
                        }
                        className="input pl-10"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary-400" />
                      <input
                        type="email"
                        value={user.email || ''}
                        disabled
                        className="input pl-10 bg-secondary-50 text-secondary-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="label">Phone</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary-400" />
                      <input
                        type="tel"
                        value={profileForm.phone}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, phone: e.target.value }))
                        }
                        className="input pl-10"
                        placeholder="9876543210"
                      />
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <button type="submit" className="btn-primary">
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProfile(false)}
                      className="btn-ghost"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <User className="h-5 w-5 text-secondary-400" />
                    <div>
                      <p className="text-xs text-secondary-500">Full Name</p>
                      <p className="text-secondary-900">
                        {profile?.full_name || 'Not set'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Mail className="h-5 w-5 text-secondary-400" />
                    <div>
                      <p className="text-xs text-secondary-500">Email</p>
                      <p className="text-secondary-900">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Phone className="h-5 w-5 text-secondary-400" />
                    <div>
                      <p className="text-xs text-secondary-500">Phone</p>
                      <p className="text-secondary-900">
                        {profile?.phone || 'Not set'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-secondary-900">
                  Saved Addresses
                </h2>
                {!showAddressForm && (
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="btn-ghost text-secondary-600"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add New
                  </button>
                )}
              </div>

              {showAddressForm ? (
                <form onSubmit={handleAddressSubmit} className="space-y-4 border-t pt-6">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label">Full Name</label>
                      <input
                        type="text"
                        value={addressForm.full_name}
                        onChange={(e) =>
                          setAddressForm((a) => ({ ...a, full_name: e.target.value }))
                        }
                        className="input"
                        required
                      />
                    </div>
                    <div>
                      <label className="label">Phone</label>
                      <input
                        type="tel"
                        value={addressForm.phone}
                        onChange={(e) =>
                          setAddressForm((a) => ({ ...a, phone: e.target.value }))
                        }
                        className="input"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="label">Address Line 1</label>
                    <input
                      type="text"
                      value={addressForm.address_line1}
                      onChange={(e) =>
                        setAddressForm((a) => ({ ...a, address_line1: e.target.value }))
                      }
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Address Line 2</label>
                    <input
                      type="text"
                      value={addressForm.address_line2}
                      onChange={(e) =>
                        setAddressForm((a) => ({ ...a, address_line2: e.target.value }))
                      }
                      className="input"
                    />
                  </div>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className="label">City</label>
                      <input
                        type="text"
                        value={addressForm.city}
                        onChange={(e) =>
                          setAddressForm((a) => ({ ...a, city: e.target.value }))
                        }
                        className="input"
                        required
                      />
                    </div>
                    <div>
                      <label className="label">State</label>
                      <select
                        value={addressForm.state}
                        onChange={(e) =>
                          setAddressForm((a) => ({ ...a, state: e.target.value }))
                        }
                        className="input"
                      >
                        {indianStates.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label">Pincode</label>
                      <input
                        type="text"
                        value={addressForm.pincode}
                        onChange={(e) =>
                          setAddressForm((a) => ({ ...a, pincode: e.target.value }))
                        }
                        className="input"
                        maxLength={6}
                        required
                      />
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <button type="submit" className="btn-primary">
                      {editingAddressId ? 'Update Address' : 'Save Address'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddressForm(false)
                        setEditingAddressId(null)
                        setAddressForm({
                          full_name: '',
                          phone: '',
                          address_line1: '',
                          address_line2: '',
                          city: '',
                          state: 'Maharashtra',
                          pincode: '',
                        })
                      }}
                      className="btn-ghost"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : addresses.length === 0 ? (
                <p className="text-secondary-500">No saved addresses</p>
              ) : (
                <div className="space-y-4">
                  {addresses.map((address) => (
                    <div
                      key={address.id}
                      className="p-4 border rounded-sm relative"
                    >
                      {address.is_default && (
                        <span className="absolute top-2 right-2 badge-success text-xs">
                          Default
                        </span>
                      )}
                      <p className="font-medium text-secondary-900">
                        {address.full_name}
                      </p>
                      <p className="text-sm text-secondary-600 mt-1">
                        {address.address_line1}
                        {address.address_line2 && `, ${address.address_line2}`}
                      </p>
                      <p className="text-sm text-secondary-600">
                        {address.city}, {address.state} - {address.pincode}
                      </p>
                      <p className="text-sm text-secondary-600">
                        Phone: {address.phone}
                      </p>
                      <div className="flex gap-4 mt-3">
                        <button
                          onClick={() => editAddress(address)}
                          className="text-sm link text-secondary-600"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteAddress(address.id)}
                          className="text-sm text-error-500 hover:underline"
                        >
                          Delete
                        </button>
                        {!address.is_default && (
                          <button
                            onClick={() => handleSetDefault(address.id)}
                            className="text-sm link text-secondary-600"
                          >
                            Set as default
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
