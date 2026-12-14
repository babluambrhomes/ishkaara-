'use client'

import { Heart } from 'lucide-react'
import Image from 'next/image'

import useAddToWishlist from '@/hooks/use-add-to-wishlist'
import { WishlistItem } from '@/hooks/use-wishlist-store'
import { cn } from '@/lib/utils'

export default function WishlistButton({
  item,
  className,
  imageIcon = false,
}: {
  item: WishlistItem
  className?: string
  imageIcon?: boolean
}) {
  const { isActive, isPending, toggle } = useAddToWishlist(item)

  return (
    <button
      type='button'
      aria-label={isActive ? 'Remove from wishlist' : 'Add to wishlist'}
      aria-pressed={isActive}
      onClick={toggle}
      disabled={isPending}
      className={cn(
        'flex h-9 w-9 items-center justify-center rounded-full transition-all duration-200 hover:scale-110 disabled:opacity-60',
        className
      )}
    >
      {imageIcon ? (
        <Image
          src='/product/heart.png'
          alt=''
          width={20}
          height={20}
          className={cn(
            'h-5 w-5 object-contain transition-opacity',
            isActive ? 'opacity-100' : 'opacity-60'
          )}
        />
      ) : (
        <Heart className={cn('h-5 w-5', isActive && 'fill-current')} />
      )}
    </button>
  )
}
