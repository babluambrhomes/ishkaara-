'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import useCartStore from '@/hooks/use-cart-store'
import { useToast } from '@/hooks/use-toast'
import { CartItem } from '@/types'

export type SizePromptAction = 'add' | 'buy'

export default function useAddToCart({
  item,
  sizes = [],
  initialSize = '',
  onAdded,
}: {
  item: CartItem
  sizes?: string[]
  initialSize?: string
  onAdded?: (clientId: string) => void
}) {
  const router = useRouter()
  const { toast } = useToast()
  const { addItem } = useCartStore()

  const hasSizes = sizes.length > 0

  const [isAdding, setIsAdding] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [selectedSize, setSelectedSize] = useState(initialSize)
  const [sizePromptOpen, setSizePromptOpen] = useState(false)
  const [pendingAction, setPendingAction] = useState<SizePromptAction>('add')

  const increaseQuantity = () =>
    setQuantity((q) => Math.min(item.countInStock, q + 1))

  const decreaseQuantity = () => setQuantity((q) => Math.max(1, q - 1))

  const resolveSize = (action: SizePromptAction) => {
    if (hasSizes && !selectedSize) {
      setPendingAction(action)
      setSizePromptOpen(true)
      return false
    }
    return true
  }

  const itemToAdd = (): CartItem =>
    hasSizes && selectedSize ? { ...item, size: selectedSize } : item

  const addToCart = async (): Promise<string | undefined> => {
    if (!resolveSize('add')) return
    try {
      setIsAdding(true)
      const clientId = await addItem(itemToAdd(), quantity)
      toast({
        description: 'Added to Cart',
        action: (
          <button
            type='button'
            className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-10 px-5 py-2'
            onClick={() => router.push('/cart')}
          >
            Go to Cart
          </button>
        ),
      })
      onAdded?.(clientId)
      return clientId
    } catch (error) {
      toast({
        variant: 'destructive',
        description:
          error instanceof Error ? error.message : 'Failed to add item to cart',
      })
      return undefined
    } finally {
      setIsAdding(false)
    }
  }

  const buyNow = async () => {
    if (!resolveSize('buy')) return
    try {
      setIsAdding(true)
      await addItem(itemToAdd(), quantity)
      router.push('/checkout')
    } catch (error) {
      toast({
        variant: 'destructive',
        description:
          error instanceof Error ? error.message : 'Failed to add item to cart',
      })
    } finally {
      setIsAdding(false)
    }
  }

  const confirmSize = async () => {
    setSizePromptOpen(false)
    if (pendingAction === 'buy') await buyNow()
    else await addToCart()
  }

  return {
    isAdding,
    quantity,
    setQuantity,
    increaseQuantity,
    decreaseQuantity,
    hasSizes,
    selectedSize,
    setSelectedSize,
    addToCart,
    buyNow,
    sizePromptOpen,
    setSizePromptOpen,
    pendingAction,
    confirmSize,
  }
}

export type UseAddToCartReturn = ReturnType<typeof useAddToCart>
