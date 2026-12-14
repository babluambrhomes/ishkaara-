import { PackageSearch } from 'lucide-react'
import Link from 'next/link'

export default function ProductNotFound() {
  return (
    <div className='flex min-h-[60vh] flex-col items-center justify-center bg-gradient-to-br from-gray-light via-main/[0.04] to-oranges/[0.08] px-4 py-16'>
      <div className='flex h-24 w-24 items-center justify-center rounded-circle border border-main/15 bg-light '>
        <PackageSearch className='h-10 w-10 text-main' />
      </div>
      <h1 className='premium-title mt-6 text-2xl font-bold tracking-tight lg:text-3xl'>
        This product is no longer available
      </h1>
      <p className='mt-2 max-w-md text-center text-main'>
        We couldn&apos;t find the product you&apos;re looking for. It may have
        been sold out or removed from our collection.
      </p>
      <div className='mt-8 flex flex-wrap items-center justify-center gap-3'>
        <Link
          href='/search'
          className='inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 text-light active:scale-[0.98] h-11 px-8 rounded-full bg-gradient-to-r from-main to-dark'
        >
          Browse all products
        </Link>
        <Link
          href='/'
          className='inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-11 px-8 rounded-full'
        >
          Back to home
        </Link>
      </div>
    </div>
  )
}
