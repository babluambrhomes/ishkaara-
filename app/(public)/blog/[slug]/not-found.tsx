import { FileQuestion } from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'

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
        <Button
          asChild
          size='lg'
          className='rounded-full bg-gradient-to-r from-main to-dark  '
        >
          <Link href='/blog'>Back to Blog</Link>
        </Button>
        <Button asChild size='lg' variant='outline' className='rounded-full'>
          <Link href='/'>Back to home</Link>
        </Button>
      </div>
    </div>
  )
}
