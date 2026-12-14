'use client'
import Link from 'next/link'

import { cn } from '@/lib/utils'

export default function NotFound() {
  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-gray-light via-main/[0.04] to-oranges/[0.08] px-4'>
      <span className='text-[110px] font-extrabold leading-none tracking-tight text-transparent lg:text-[140px]'>
        <span className='bg-clip-text bg-gradient-to-br from-oranges to-red-600'>
          404
        </span>
      </span>
      <h1 className='mt-4 text-2xl font-bold tracking-tight lg:text-3xl'>
        Page not found
      </h1>
      <p className='mt-2 max-w-md text-center text-main'>
        Sorry, the page you&apos;re looking for doesn&apos;t exist or may have
        been moved. Let&apos;s get you back to the good stuff.
      </p>
      <div className='mt-8 flex flex-wrap items-center justify-center gap-3'>
        <Link
          href='/'
          className={cn(
            'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
            'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main',
            'h-11 rounded-lg px-8',
            'rounded-full bg-gradient-to-r from-main to-dark  '
          )}
        >
          Back to home
        </Link>
        <Link
          href='/search'
          className={cn(
            'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
            'border border-main bg-gray-light hover:bg-secondary hover:text-main',
            'h-11 rounded-lg px-8',
            'rounded-full'
          )}
        >
          Browse all products
        </Link>
      </div>
    </div>
  )
}