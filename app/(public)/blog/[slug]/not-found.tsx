import { FileQuestion } from 'lucide-react'
import Link from 'next/link'

export default function BlogPostNotFound() {
  return (
    <div className='flex min-h-[60vh] flex-col items-center justify-center bg-gradient-to-br from-gray-light via-main/[0.04] to-oranges/[0.08] px-4 py-16'>
      <div className='flex h-24 w-24 items-center justify-center rounded-circle border border-main/15 bg-light '>
        <FileQuestion className='h-10 w-10 text-main' />
      </div>
      <h1 className='premium-title mt-6 text-2xl font-bold tracking-tight lg:text-3xl'>
        This story isn&apos;t here
      </h1>
      <p className='mt-2 max-w-md text-center text-main'>
        The blog post you&apos;re looking for may have been removed, renamed, or
        is not published yet.
      </p>
      <div className='mt-8 flex flex-wrap items-center justify-center gap-3'>
        <Link
          href='/blog'
          className='inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 text-light active:scale-[0.98] h-11 px-8 rounded-full bg-gradient-to-r from-main to-dark'
        >
          Back to Blog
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
