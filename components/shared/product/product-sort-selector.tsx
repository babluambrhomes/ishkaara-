'use client'

import { ChevronDown } from 'lucide-react'
import { useRouter } from 'next/navigation'

import { getFilterUrl } from '@/lib/utils'

export default function ProductSortSelector({
  sortOrders,
  sort,
  params,
}: {
  sortOrders: { value: string; name: string }[]
  sort: string
  params: {
    q?: string
    category?: string
    tag?: string
    price?: string
    rating?: string
    sort?: string
    page?: string
  }
}) {
  const router = useRouter()

  return (
    <div className='flex items-center gap-2'>
      <label
        htmlFor='sort'
        className='text-xs  uppercase tracking-[0.14em] text-main'
      >
        Sort by
      </label>
      <div className='relative'>
        <select
          id='sort'
          value={sort}
          onChange={(e) =>
            router.push(getFilterUrl({ params, sort: e.target.value }))
          }
          className='h-9 appearance-none rounded-lg  bg-light pl-3 pr-9 text-sm font-medium text-main outline-none transition-colors hover:border-main focus:border-main focus:ring-2 focus:ring-main/20'
        >
          {sortOrders.map((s) => (
            <option key={s.value} value={s.value}>
              {s.name}
            </option>
          ))}
        </select>
        <ChevronDown className='pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-main/60' />
      </div>
    </div>
  )
}
