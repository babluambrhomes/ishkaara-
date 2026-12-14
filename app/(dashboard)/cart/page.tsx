'use client'
import { ReactNode } from 'react'
import BrowsingHistory from '@/components/shared/browsing-history'
import { CartItemRow } from '@/components/shared/product/product-card'
import ProductPrice from '@/components/shared/product/product-price'
import { cn } from '@/lib/utils'
import useCartStore from '@/hooks/use-cart-store'
import useIsMounted from '@/hooks/use-is-mounted'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Lock, ShieldCheck, ShoppingBag, Truck } from 'lucide-react'
import { FREE_SHIPPING_MIN_PRICE } from '@/config/data'
import Breadcrumbs, { BreadcrumbItem } from '@/components/shared/breadcrumbs'

const SummaryRow = ({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) => (
  <div className='flex items-center justify-between gap-3 text-sm'>
    <span className='text-main'>{label}</span>
    <span className='font-medium text-main'>{children}</span>
  </div>
)

export default function CartPage() {
  const {
    cart: { items, itemsPrice, shippingPrice, taxPrice, totalPrice },
  } = useCartStore()
  const isMounted = useIsMounted()
  const router = useRouter()

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0)
  const youSave = items.reduce((acc, item) => {
    const listPrice = item.listPrice ?? item.price
    return acc + Math.max(0, listPrice - item.price) * item.quantity
  }, 0)
  const hasFreeShipping = itemsPrice >= FREE_SHIPPING_MIN_PRICE
  const freeShippingGap = Math.max(0, FREE_SHIPPING_MIN_PRICE - itemsPrice)
  const shippingProgress = Math.min(
    100,
    Math.round((itemsPrice / FREE_SHIPPING_MIN_PRICE) * 100)
  )

  const breadcrumbItems: BreadcrumbItem[] = [
    { label: 'Cart', href: 'Cart' },
  ]

  return (
    <div className='px-3 py-4'>
      <Breadcrumbs items={breadcrumbItems} />
      <div className='grid grid-cols-3 gap-5'>
        <div className='col-span-3 lg:col-span-2 space-y-4'>
          <div className='mt-4 flex justify-between items-center'>
            <div>
              {isMounted && totalItems > 0 && (
                <p className='mt-4 text-sm text-main uppercase'>
                  {totalItems} {totalItems === 1 ? 'item' : 'items'} In Your Cart
                </p>
              )}
            </div>
            <div className='flex items-center gap-2 text-sm text-main uppercase'>
              <button className='text-main uppercase hover:text-oranges transition-colors duration-200'>
                Remove
              </button>
              <span className='mx-2'>|</span>
              <button className='text-main uppercase hover:text-oranges transition-colors duration-200'>
                Move to wishlist
              </button>

            </div>
          </div>
          {!hasFreeShipping && (
            <div className='rounded-2xl border border-main/60 bg-light p-4 '>
              <div className='flex items-center gap-3'>
                <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-circle bg-oranges/15 text-oranges'>
                  <Truck className='h-5 w-5' />
                </span>
                <p className='text-sm leading-6'>
                  Add{' '}
                  <span className='font-semibold text-oranges'>
                    <ProductPrice price={freeShippingGap} plain />
                  </span>{' '}
                  more to qualify for{' '}
                  <span className='font-semibold'>FREE Shipping</span>
                </p>
              </div>
              <div className='mt-3 h-2 overflow-hidden rounded-full bg-secondary'>
                <div
                  className='h-full rounded-full bg-gradient-to-r from-oranges to-main transition-all duration-500'
                  style={{ width: `${shippingProgress}%` }}
                />
              </div>
            </div>
          )}

          {hasFreeShipping && (
            <div className='flex items-center gap-2  bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-700'>
              <Truck className='h-4 w-4 shrink-0' />
              Your order qualifies for FREE Shipping
            </div>
          )}


          {!isMounted ? null : items.length === 0 ? (
            <div className='flex flex-col items-center justify-center rounded-3xl border border-dashed border-main bg-light px-6 py-16 text-center  sm:py-20'>
              <span className='flex h-20 w-20 items-center justify-center rounded-circle bg-gradient-to-br from-main to-oranges text-light '>
                <ShoppingBag className='h-9 w-9' />
              </span>
              <h2 className='mt-6 text-2xl font-bold tracking-tight sm:text-3xl'>
                Your Shopping Cart is empty
              </h2>
              <p className='mt-3 max-w-md text-sm leading-6 text-main sm:text-base'>
                Looks like you haven&apos;t added anything yet. Explore our latest
                collection and find something you love.
              </p>
              <div className='mt-8 flex flex-wrap items-center justify-center gap-3'>
                <button
                  onClick={() => router.push('/search')}
                  className={cn(
                    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                    'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main',
                    'h-10 px-5 py-2',
                    'h-11 rounded-full px-7'
                  )}
                >
                  Browse all products
                </button>
                <Link
                  href='/'
                  className={cn(
                    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                    'border border-main bg-gray-light hover:bg-secondary hover:text-main',
                    'h-10 px-5 py-2',
                    'h-11 rounded-full border-oranges/60 px-7 text-main hover:bg-oranges hover:text-dark'
                  )}
                >
                  Continue shopping
                </Link>
              </div>
            </div>
          ) : (
            <div className='space-y-4 lg:col-span-2'>

              <div className='space-y-4'>
                {items.map((item) => (
                  <CartItemRow key={item.clientId} item={item} />
                ))}
              </div>
            </div>
          )}

        </div>
        <div className='lg:sticky lg:top-24'>
          <div className={cn(' text-main ', ' border-main/60 border p-2  mt-6 ')}>
            <div className={cn('flex flex-col space-y-1.5 p-4')}>
              <div className={cn('font-normal leading-none tracking-tight', 'text-lg uppercase')}>
                Price details ({totalItems} items)
              </div>
            </div>
            <div className={cn('p-2 sm:p-4 ', 'space-y-2 ')}>

              <SummaryRow label='Subtotal'>
                <ProductPrice price={itemsPrice} plain />
              </SummaryRow>
              {youSave > 0 && (
                <SummaryRow label='You Save'>
                  <ProductPrice price={youSave} plain />
                </SummaryRow>
              )}
              <SummaryRow label='Shipping'>
                {shippingPrice !== undefined ? (
                  <ProductPrice price={shippingPrice} plain />
                ) : (
                  <span className='text-main'>
                    Calculated at checkout
                  </span>
                )}
              </SummaryRow>
              <SummaryRow label='Estimated Tax'>
                {taxPrice !== undefined ? (
                  <ProductPrice price={taxPrice} plain />
                ) : (
                  <span className='text-main'>
                    Calculated at checkout
                  </span>
                )}
              </SummaryRow>
              <div role='separator' className='shrink-0 bg-main h-[1px] w-full' />
              <SummaryRow label='Total'>
                <span className='text-lg font-bold'>
                  <ProductPrice price={totalPrice} plain />
                </span>
              </SummaryRow>
              <button
                onClick={() => router.push('/checkout')}
                className={cn(
                  'inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-normal tracking-tight transition-all duration-200 h-10 w-full bg-main text-light '
                )}
              >
                Proceed to Checkout
              </button>
             
            </div>
          </div>
        </div>
      </div>
      <div className='my-6' />
      <BrowsingHistory className='mt-12' />
    </div>
  )
}
