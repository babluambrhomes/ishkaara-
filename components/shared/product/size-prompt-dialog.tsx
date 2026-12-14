'use client'

import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { UseAddToCartReturn } from '@/hooks/use-add-to-cart'

export default function SizePromptDialog({
  cart,
  sizes,
  itemName,
}: {
  cart: UseAddToCartReturn
  sizes: string[]
  itemName: string
}) {
  return (
    <DialogPrimitive.Root
      open={cart.sizePromptOpen}
      onOpenChange={cart.setSizePromptOpen}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className='fixed inset-0 z-50 bg-black/50 backdrop-blur-sm' />
        <DialogPrimitive.Content
          className={cn(
            'fixed left-[50%] top-[50%] z-50 w-full max-w-md translate-x-[-50%] translate-y-[-50%] rounded-2xl border border-main/60 bg-light p-6 shadow-xl'
          )}
        >
          <div className='flex items-start justify-between gap-4'>
            <div>
              <DialogPrimitive.Title className='text-base font-semibold text-main'>
                Select Size
              </DialogPrimitive.Title>
              <p className='mt-1 text-sm text-main/70'>
                Please choose a size for {itemName}
              </p>
            </div>
            <DialogPrimitive.Close asChild>
              <button
                type='button'
                aria-label='Close'
                className='text-main/60 transition-colors hover:text-main'
              >
                <X className='h-4 w-4' />
              </button>
            </DialogPrimitive.Close>
          </div>

          <div className='mt-4 flex flex-wrap gap-2'>
            {sizes.map((size) => (
              <button
                key={size}
                type='button'
                onClick={() => cart.setSelectedSize(size)}
                className={cn(
                  'rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                  cart.selectedSize === size
                    ? 'border-main bg-main text-light'
                    : 'border-main/40 text-main hover:border-main'
                )}
              >
                {size}
              </button>
            ))}
          </div>

          <div className='mt-6 flex justify-end gap-3'>
            <DialogPrimitive.Close asChild>
              <button
                type='button'
                className='inline-flex items-center justify-center whitespace-nowrap rounded-lg border border-main/40 px-4 py-2 text-sm font-semibold text-main transition-colors hover:border-main'
              >
                Cancel
              </button>
            </DialogPrimitive.Close>
            <button
              type='button'
              disabled={!cart.selectedSize}
              onClick={() => cart.confirmSize()}
              className='inline-flex items-center justify-center whitespace-nowrap rounded-lg bg-main px-4 py-2 text-sm font-semibold text-light transition-colors hover:bg-main disabled:pointer-events-none disabled:opacity-50'
            >
              {cart.pendingAction === 'buy' ? 'Buy Now' : 'Add to Cart'}
            </button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
