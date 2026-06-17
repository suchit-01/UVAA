import { useState, useEffect } from 'react'
import { Search, Shield, User } from 'lucide-react'
import { supabase, Tables } from '../../lib/supabase'
import LoadingSpinner from '../../components/LoadingSpinner'
import toast from 'react-hot-toast'

interface UserWithProfile extends Tables<'profiles'> {
  email?: string
  order_count?: number
}

function AdminUsers() {
  const [users, setUsers] = useState<UserWithProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) {
      const usersWithOrders = await Promise.all(
        data.map(async (user) => {
          const { count } = await supabase
            .from('orders')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', user.user_id)

          return {
            ...user,
            order_count: count || 0,
          }
        })
      )

      setUsers(usersWithOrders as UserWithProfile[])
    }
    setLoading(false)
  }

  const handleToggleAdmin = async (userId: string, isCurrentlyAdmin: boolean) => {
    const { error } = await supabase
      .from('profiles')
      .update({ is_admin: !isCurrentlyAdmin })
      .eq('user_id', userId)

    if (error) {
      toast.error('Failed to update admin status')
    } else {
      toast.success(isCurrentlyAdmin ? 'Admin role removed' : 'Admin role granted')
      fetchUsers()
    }
  }

  const filteredUsers = users.filter(
    (u) =>
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.phone?.includes(search)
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
            Users
          </h1>
          <p className="text-secondary-600 mt-1">{users.length} users registered</p>
        </div>
      </div>

      <div className="bg-white rounded-sm shadow-sm">
        <div className="p-4 border-b border-secondary-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users..."
              className="input pl-10"
            />
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <p className="p-6 text-secondary-500 text-center">No users found</p>
        ) : (
          <div className="divide-y divide-secondary-100">
            {filteredUsers.map((user) => (
              <div
                key={user.id}
                className="p-4 flex items-center justify-between hover:bg-secondary-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary-200 rounded-full flex items-center justify-center flex-shrink-0">
                    {user.avatar_url ? (
                      <img
                        src={user.avatar_url}
                        alt={user.full_name || ''}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <User className="h-6 w-6 text-secondary-500" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-secondary-900">
                        {user.full_name || 'Unknown'}
                      </p>
                      {user.is_admin && (
                        <span className="badge bg-accent-100 text-accent-700 text-xs">
                          <Shield className="h-3 w-3 mr-1" />
                          Admin
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-secondary-500">
                      {user.phone || 'No phone'}
                    </p>
                    <p className="text-xs text-secondary-400">
                      {user.order_count} orders
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs text-secondary-500">
                    Joined{' '}
                    {new Date(user.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                  <button
                    onClick={() => handleToggleAdmin(user.user_id, user.is_admin)}
                    className={`mt-2 text-xs px-3 py-1 rounded-sm transition-colors ${
                      user.is_admin
                        ? 'text-error-600 hover:bg-error-50'
                        : 'text-accent-600 hover:bg-accent-50'
                    }`}
                  >
                    {user.is_admin ? 'Remove Admin' : 'Make Admin'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminUsers
