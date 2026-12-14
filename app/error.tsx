'use client'
import React from 'react'
import Link from 'next/link'
import { AlertTriangle, Home, RotateCcw } from 'lucide-react'

import { cn } from '@/lib/utils'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const message =
    error?.message && error.message.trim().length > 0
      ? error.message
      : 'An unexpected response was received from the server.'

  return (
    <div className='relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-gray-light via-red-600/[0.04] to-oranges/[0.08] px-4 py-12'>
      <div className='pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-circle bg-red-600/10 blur-3xl' />

      <div className='relative w-full max-w-lg overflow-hidden rounded-3xl border border-main/60 bg-light '>
        <div className='h-2 bg-gradient-to-r from-red-600 via-red-700 to-oranges' />

        <div className='flex flex-col items-center px-6 py-10 text-center sm:px-10'>
          <span className='flex h-20 w-20 items-center justify-center rounded-circle bg-red-50 text-red-600 ring-8 ring-red-50/60'>
            <AlertTriangle className='h-11 w-11' />
          </span>

          <h1 className='mt-6 text-2xl font-extrabold tracking-tight sm:text-3xl'>
            Something went wrong
          </h1>

          <p className='mt-2 max-w-md text-sm text-main'>
            Something unexpected happened on our end. Please try again — this is
            usually temporary.
          </p>

          <div className='mt-6 w-full rounded-2xl border border-main/60 bg-secondary/30 px-4 py-3 text-left'>
            <p className='text-xs font-semibold uppercase tracking-wide text-main'>
              Technical details
            </p>
            <p className='mt-1 break-words text-sm text-red-600'>
              {message}
            </p>
            {error?.digest && (
              <p className='mt-1 text-xs text-main'>
                Reference: {error.digest}
              </p>
            )}
          </div>

          <div className='mt-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center'>
            <button
              onClick={() => reset()}
              className={cn(
                'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main',
                'h-11 rounded-lg px-8',
                'h-11 gap-2 rounded-full font-bold motion-reduce:transition-none'
              )}
            >
              <RotateCcw className='h-4 w-4' />
              Try again
            </button>
            <Link
              href='/'
              className={cn(
                'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                'border border-main bg-gray-light hover:bg-secondary hover:text-main',
                'h-11 rounded-lg px-8',
                'h-11 gap-2 rounded-full'
              )}
            >
              <Home className='h-4 w-4' />
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
