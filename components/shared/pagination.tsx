'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import React from 'react'

import { cn, formUrlQuery } from '@/lib/utils'

import {
  ArrowBigLeft,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react'

type PaginationProps = {
  page: number | string
  totalPages: number
  urlParamName?: string
}

const getPageNumbers = (current: number, totalPages: number): (number | '...')[] => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }
  const pages: number[] = []
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - current) <= 1) {
      pages.push(i)
    }
  }
  const result: (number | '...')[] = []
  let prev = 0
  for (const p of pages) {
    if (prev && p - prev > 1) result.push('...')
    result.push(p)
    prev = p
  }
  return result
}

const Pagination = ({
  page,
  totalPages,
  urlParamName,
}: PaginationProps) => {
  const router = useRouter()
  const searchParams = useSearchParams()

  if (totalPages <= 1) return null

  const current = Math.min(
    Math.max(Number(page) || 1, 1),
    Math.max(totalPages, 1)
  )

  const buildUrl = (pageValue: number) =>
    formUrlQuery({
      params: searchParams.toString(),
      key: urlParamName || 'page',
      value: pageValue.toString(),
    })

  const goTo = (pageValue: number) => router.push(buildUrl(pageValue))

  const IconButton = ({
    label,
    disabled,
    onClick,
    children,
  }: {
    label: string
    disabled: boolean
    onClick: () => void
    children: React.ReactNode
  }) => (
    <button
      type='button'
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className='inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight transition-all duration-200    h-9 '
    >
      {children}
    </button>
  )

  return (
    <nav className='flex items-center gap-2'>
     
      <IconButton
        label='Previous page'
        disabled={current <= 1}
        onClick={() => goTo(current - 1)}
      >
   <ArrowLeft />    Previous 
      </IconButton>

      {getPageNumbers(current, totalPages).map((p, i) =>
        p === '...' ? (
          <span key={`ellipsis-${i}`} className='px-0.5 text-sm text-main'>
            …
          </span>
        ) : (
          <button
            type='button'
            key={p}
            onClick={() => goTo(p)}
            disabled={p === current}
            aria-label={`Page ${p}`}
            className={cn(
              'inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 rounded-sm [&_svg]:shrink-0 h-9 w-9 rounded-circle',
              p === current
                ? 'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main'
                : 'border border-main bg-gray-light hover:bg-secondary hover:text-main'
            )}
          >
            {p}
          </button>
        )
      )}

      <IconButton
        label='Next page'
        disabled={current >= totalPages}
        onClick={() => goTo(current + 1)}
      >
       Next <ArrowRight />
      </IconButton>
     

   
    </nav>
  )
}

export default Pagination
