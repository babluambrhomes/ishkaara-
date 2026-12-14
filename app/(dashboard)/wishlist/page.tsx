'use client'

import { Heart } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import useIsMounted from '@/hooks/use-is-mounted'
import useWishlistStore from '@/hooks/use-wishlist-store'
import { WishlistProductCard } from '@/components/shared/product/product-card'
import Breadcrumbs, { BreadcrumbItem } from '@/components/shared/breadcrumbs'
import Image from 'next/image'

export default function WishlistPage() {
  const isMounted = useIsMounted()
  const items = useWishlistStore((state) => state.items)
  const removeItem = useWishlistStore((state) => state.removeItem)

  const breadcrumbItems: BreadcrumbItem[] = [
    { label: 'wishlist', href: 'wishlist' },
  ]


  return (
    <div>
      <div className='py-4'>
        <Breadcrumbs items={breadcrumbItems} />
      </div>

      <div className='px-3'>
        <Image src='/common/wishlist.png' alt='' width={200} height={100} className='w-full h-auto' />
      </div>
      {/* Hero / header band */}
      <div className='px-4 '>
        {isMounted && items.length > 0 && (
          <p className='mt-3 text-2xl text-main '>
            My Wishlist  {items.length} {items.length === 1 ? 'item' : 'items'} items
          </p>
        )}
      </div>

      <div className=' py-8 px-3'>
        {isMounted && items.length > 0 ? (
          <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
            {items.map((item) => (
              <WishlistProductCard
                key={item._id}
                product={item}
                onRemove={removeItem}
              />
            ))}
          </div>
        ) : (
          <div className='rounded-2xl border border-dashed border-main/70 py-20 text-center'>
            <Heart className='mx-auto h-12 w-12 text-main/40' />
            <h3 className='mt-4 text-lg font-semibold'>
              Your wishlist is empty
            </h3>
            <p className='mt-1 text-sm text-main'>
              Tap the heart on any product to save it here.
            </p>
            <Link
              href='/search'
              className={cn(
                'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main',
                'h-10 px-5 py-2',
                'mt-6 rounded-full'
              )}
            >
              Start shopping
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}