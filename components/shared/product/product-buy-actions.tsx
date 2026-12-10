'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { CartItem } from '@/types'
import AddToCart from './add-to-cart'

export default function ProductBuyActions({
  item,
  sizes,
}: {
  item: CartItem
  sizes: string[]
}) {
  const [selectedSize, setSelectedSize] = useState(sizes[0] ?? '')

  useEffect(() => {
    if (!sizes.includes(selectedSize)) {
      setSelectedSize(sizes[0] ?? '')
    }
  }, [sizes, selectedSize])

  return (
    <div className='space-y-4'>
      {sizes.length > 0 && (
        <div className='space-y-2'>
          <p className='text-sm font-semibold text-main'>Size</p>
          <div className='flex flex-wrap gap-2'>
            {sizes.map((size) => (
              <button
                key={size}
                type='button'
                onClick={() => setSelectedSize(size)}
                className={cn(
                  'inline-flex h-9 min-w-[44px] items-center justify-center rounded-full border-2 px-3.5 text-sm font-medium transition-all',
                  selectedSize === size
                    ? 'border-main bg-main/5 text-main'
                    : 'border-main bg-light text-main hover:border-main/40 hover:text-main'
                )}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className='rounded-3xl border border-oranges/30 bg-gradient-to-br from-gray-light via-gray-light to-secondary max-w-md p-4 sm:p-5'>
        <AddToCart item={{ ...item, size: selectedSize }} />
      </div>
    </div>
  )
}