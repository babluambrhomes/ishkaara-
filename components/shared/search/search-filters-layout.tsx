'use client'

import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { SlidersHorizontal } from 'lucide-react'

import useDeviceType from '@/hooks/use-device-type'

export default function SearchFiltersLayout({
  breadcrumbs,
  filters,
  children,
}: {
  breadcrumbs: React.ReactNode
  filters: React.ReactNode
  children: React.ReactNode
}) {
  const searchParams = useSearchParams()
  const deviceType = useDeviceType()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (deviceType === 'mobile') setOpen(false)
    else if (deviceType === 'desktop') setOpen(true)
  }, [deviceType, searchParams])

  const showFilters = deviceType === 'desktop' || open

  return (
    <div>
      <div className='flex items-center justify-between gap-3 py-3'>
        <div className='min-w-0 flex-1'>{breadcrumbs}</div>
        {deviceType === 'mobile' && (
          <button
            type='button'
            aria-label={open ? 'Hide filters' : 'Show filters'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className='inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-main/60 bg-light text-main transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40'
          >
            <SlidersHorizontal className='h-4 w-4' />
          </button>
        )}
      </div>

      <div className='px-3 py-8'>
        <div className='grid gap-6 lg:grid-cols-[260px_1fr]'>
          {showFilters ? <div>{filters}</div> : deviceType === 'mobile' ? null : <div />}
          <div>{children}</div>
        </div>
      </div>
    </div>
  )
}
