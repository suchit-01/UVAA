import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react'
import { supabase, Tables } from '../lib/supabase'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

interface WishlistItem extends Tables<'wishlist_items'> {
  products: Tables<'products'>
}

interface WishlistContextType {
  items: WishlistItem[]
  loading: boolean
  addItem: (productId: string) => Promise<void>
  removeItem: (productId: string) => Promise<void>
  isInWishlist: (productId: string) => boolean
  itemCount: number
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined)

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  const fetchWishlist = useCallback(async () => {
    if (!user) {
      setItems([])
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('wishlist_items')
      .select('*, products(*)')
      .eq('user_id', user.id)

    if (!error && data) {
      setItems(data as WishlistItem[])
    }
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchWishlist()
  }, [fetchWishlist])

  const addItem = async (productId: string) => {
    if (!user) {
      toast.error('Please sign in to add items to wishlist')
      return
    }

    if (isInWishlist(productId)) {
      toast.error('Item already in wishlist')
      return
    }

    const { error } = await supabase.from('wishlist_items').insert({
      user_id: user.id,
      product_id: productId,
    })

    if (error) {
      toast.error('Failed to add item to wishlist')
    } else {
      await fetchWishlist()
      toast.success('Added to wishlist')
    }
  }

  const removeItem = async (productId: string) => {
    const { error } = await supabase
      .from('wishlist_items')
      .delete()
      .eq('user_id', user!.id)
      .eq('product_id', productId)

    if (error) {
      toast.error('Failed to remove item from wishlist')
    } else {
      setItems(prev => prev.filter(item => item.product_id !== productId))
      toast.success('Removed from wishlist')
    }
  }

  const isInWishlist = (productId: string) => {
    return items.some(item => item.product_id === productId)
  }

  const itemCount = items.length

  return (
    <WishlistContext.Provider
      value={{
        items,
        loading,
        addItem,
        removeItem,
        isInWishlist,
        itemCount,
      }}
    >
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider')
  }
  return context
}
