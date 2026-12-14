'use client'
import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { SlidersHorizontal } from 'lucide-react'
import * as CollapsiblePrimitive from '@radix-ui/react-collapsible'

import useDeviceType from '@/hooks/use-device-type'

export default function CollapsibleOnMobile({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  const searchParams = useSearchParams()

  const deviceType = useDeviceType()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (deviceType === 'mobile') setOpen(false)
    else if (deviceType === 'desktop') setOpen(true)
  }, [deviceType, searchParams])
  if (deviceType === 'unknown') return null
  return (
    <CollapsiblePrimitive.Root open={open} onOpenChange={setOpen}>
      {deviceType === 'mobile' && (
        <div className='mb-3 flex items-center justify-end'>
          <CollapsiblePrimitive.Trigger asChild>
            <button
              type='button'
              aria-label={open ? `Hide ${title.toLowerCase()}` : `Show ${title.toLowerCase()}`}
              className='inline-flex h-10 w-10 items-center justify-center rounded-full border border-main/60 bg-light text-main transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40'
            >
              <SlidersHorizontal className='h-4 w-4' />
            </button>
          </CollapsiblePrimitive.Trigger>
        </div>
      )}
      <CollapsiblePrimitive.Content>{children}</CollapsiblePrimitive.Content>
    </CollapsiblePrimitive.Root>
  )
}
