import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react'
import { supabase, Tables } from '../lib/supabase'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

interface CartItem extends Tables<'cart_items'> {
  products: Tables<'products'>
}

interface CartContextType {
  items: CartItem[]
  loading: boolean
  addItem: (productId: string, size: string, color: string, quantity?: number) => Promise<void>
  removeItem: (id: string) => Promise<void>
  updateQuantity: (id: string, quantity: number) => Promise<void>
  clearCart: () => Promise<void>
  total: number
  itemCount: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  const fetchCart = useCallback(async () => {
    if (!user) {
      setItems([])
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('cart_items')
      .select('*, products(*)')
      .eq('user_id', user.id)

    if (!error && data) {
      setItems(data as CartItem[])
    }
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  const addItem = async (productId: string, size: string, color: string, quantity = 1) => {
    if (!user) {
      toast.error('Please sign in to add items to cart')
      return
    }

    const existingItem = items.find(
      item => item.product_id === productId && item.size === size && item.color === color
    )

    if (existingItem) {
      await updateQuantity(existingItem.id, existingItem.quantity + quantity)
      return
    }

    const { error } = await supabase.from('cart_items').insert({
      user_id: user.id,
      product_id: productId,
      size,
      color,
      quantity,
    })

    if (error) {
      toast.error('Failed to add item to cart')
    } else {
      await fetchCart()
      toast.success('Added to cart')
    }
  }

  const removeItem = async (id: string) => {
    const { error } = await supabase.from('cart_items').delete().eq('id', id)

    if (error) {
      toast.error('Failed to remove item')
    } else {
      setItems(prev => prev.filter(item => item.id !== id))
      toast.success('Item removed')
    }
  }

  const updateQuantity = async (id: string, quantity: number) => {
    if (quantity < 1) {
      await removeItem(id)
      return
    }

    const { error } = await supabase
      .from('cart_items')
      .update({ quantity })
      .eq('id', id)

    if (error) {
      toast.error('Failed to update quantity')
    } else {
      setItems(prev =>
        prev.map(item => (item.id === id ? { ...item, quantity } : item))
      )
    }
  }

  const clearCart = async () => {
    if (!user) return

    const { error } = await supabase.from('cart_items').delete().eq('user_id', user.id)

    if (error) {
      toast.error('Failed to clear cart')
    } else {
      setItems([])
    }
  }

  const total = items.reduce((sum, item) => {
    return sum + (item.products?.price || 0) * item.quantity
  }, 0)

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        total,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
