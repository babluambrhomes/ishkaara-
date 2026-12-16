'use client'

import * as PopoverPrimitive from '@radix-ui/react-popover'
import * as ProgressPrimitive from '@radix-ui/react-progress'
import * as SeparatorPrimitive from '@radix-ui/react-separator'
import Link from 'next/link'
import { ChevronDownIcon } from 'lucide-react'
import Rating from './rating'

type RatingSummaryProps = {
  asPopover?: boolean
  avgRating: number
  numReviews: number
  ratingDistribution: {
    rating: number
    count: number
  }[]
}

export default function RatingSummary({
  asPopover,
  avgRating = 0,
  numReviews = 0,
  ratingDistribution = [],
}: RatingSummaryProps) {
  const RatingDistribution = () => {
    const ratingPercentageDistribution = ratingDistribution.map((x) => ({
      ...x,
      percentage: Math.round((x.count / numReviews) * 100),
    }))

    return (
      <>
        <div className='flex flex-wrap items-center gap-1 cursor-help'>
          <Rating rating={avgRating} />
          <span className='text-base font-semibold'>
            {`${avgRating} out of 5`}
          </span>
        </div>
        <div className='text-base '>
          {`${numReviews} Ratings`}
        </div>

        <div className='space-y-3'>
          {ratingPercentageDistribution
            .sort((a, b) => b.rating - a.rating)
            .map(({ rating, percentage }) => (
              <div
                key={rating}
                className='grid grid-cols-[50px_1fr_30px] gap-2 items-center'
              >
                <div className='text-sm'>
                  {' '}
                  {`${rating} star`}
                </div>
                <ProgressPrimitive.Root className='relative w-full overflow-hidden rounded-full bg-main/20 h-4'>
                  <ProgressPrimitive.Indicator
                    className='h-full w-full flex-1 bg-main transition-all'
                    style={{ transform: `translateX(-${100 - (percentage || 0)}%)` }}
                  />
                </ProgressPrimitive.Root>
                <div className='text-sm text-right'>{percentage}%</div>
              </div>
            ))}
        </div>
      </>
    )
  }

  return asPopover ? (
    <div className='flex items-center gap-1'>
      <PopoverPrimitive.Root>
        <PopoverPrimitive.Trigger asChild>
          <button
            type='button'
            className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 hover:bg-secondary hover:text-main h-10 py-2 px-2 [&_svg]:size-6 text-base'
          >
            <span>{avgRating.toFixed(1)}</span>
            <Rating rating={avgRating} />
            <ChevronDownIcon className='w-4 h-4 text-main' />
          </button>
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            align='end'
            sideOffset={4}
            className='z-50 rounded-md border bg-light text-main outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 w-auto p-4'
          >
            <div className='flex flex-col gap-2'>
              <RatingDistribution />
              <SeparatorPrimitive.Root
                decorative
                orientation='horizontal'
                className='shrink-0 bg-main h-[1px] w-full'
              />

              <Link className='highlight-link text-center' href='#reviews'>
                See customer reviews
              </Link>
            </div>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
      <div className=' '>
        <Link href='#reviews' className='highlight-link'>
          {`${numReviews} Ratings`}
        </Link>
      </div>
    </div>
  ) : (
    <RatingDistribution />
  )
}
