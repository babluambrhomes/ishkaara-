'use client'

import { useEffect, useState } from 'react'
import { Minus, Plus, ShoppingCart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CartItem } from '@/types'
import useAddToCart from '@/hooks/use-add-to-cart'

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

  const cart = useAddToCart({ item: { ...item, size: selectedSize } })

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
                    ? 'border-main bg-main/40 text-main'
                    : 'border-main bg-light text-main hover:border-main/40 hover:text-main'
                )}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className=' max-w-md py-4'>
        <div className='space-y-3'>
          <div className='flex items-center gap-2'>
            <button
              type='button'
              aria-label='Decrease quantity'
              disabled={cart.quantity <= 1}
              onClick={cart.decreaseQuantity}
              className='flex h-11 w-11 shrink-0 items-center justify-center rounded-circle border border-main bg-gray-light text-main transition-colors hover:border-main/40 hover:text-main disabled:opacity-40'
            >
              <Minus className='h-4 w-4' />
            </button>
            <span className='w-8 text-center text-sm font-bold text-main'>
              {cart.quantity}
            </span>
            <button
              type='button'
              aria-label='Increase quantity'
              disabled={cart.quantity >= item.countInStock}
              onClick={cart.increaseQuantity}
              className='flex h-11 w-11 shrink-0 items-center justify-center rounded-circle border border-main bg-gray-light text-main transition-colors hover:border-main/40 hover:text-main disabled:opacity-40'
            >
              <Plus className='h-4 w-4' />
            </button>
            <button
              type='button'
              onClick={cart.addToCart}
              disabled={item.countInStock <= 0 || cart.isAdding}
              className='inline-flex items-center uppercase justify-center whitespace-nowrap text-sm font-medium tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98] px-5 py-2 h-11 flex-1 gap-2 rounded-md bg-main text-light'
            >
              <ShoppingCart className='h-4 w-4' />
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}