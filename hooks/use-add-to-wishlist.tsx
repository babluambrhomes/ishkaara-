'use client'

import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'

import useIsMounted from '@/hooks/use-is-mounted'
import { useToast } from '@/hooks/use-toast'
import useWishlistStore, { WishlistItem } from '@/hooks/use-wishlist-store'

export default function useAddToWishlist(item: WishlistItem) {
  const isMounted = useIsMounted()
  const router = useRouter()
  const pathname = usePathname()
  const { toast } = useToast()
  const items = useWishlistStore((state) => state.items)
  const toggleItem = useWishlistStore((state) => state.toggleItem)
  const [isPending, setIsPending] = useState(false)

  const isActive = isMounted && items.some((x) => x._id === item._id)

  const toggle = async () => {
    try {
      setIsPending(true)
      const result = await toggleItem(item._id)
      if (result === 'error') {
        toast({
          variant: 'destructive',
          description: 'Please sign in to save items to your wishlist.',
        })
        router.push(`/sign-in?callbackUrl=${encodeURIComponent(pathname || '/')}`)
        return result
      }
      toast({
        description:
          result === 'added' ? 'Added to Wishlist' : 'Removed from Wishlist',
      })
      return result
    } finally {
      setIsPending(false)
    }
  }

  return { isActive, isPending, toggle }
}

export type UseAddToWishlistReturn = ReturnType<typeof useAddToWishlist>
