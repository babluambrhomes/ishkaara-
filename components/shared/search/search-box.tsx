'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'

import { Search } from 'lucide-react'

type SearchFormValues = {
  q: string
}

export default function SearchBox({
  defaultValue = '',
  placeholder = 'Search products...',
}: {
  defaultValue?: string
  placeholder?: string
}) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const { register, handleSubmit, reset } = useForm<SearchFormValues>({
    defaultValues: {
      q: defaultValue,
    },
  })

  useEffect(() => {
    reset({ q: defaultValue })
  }, [defaultValue, reset])

  const onSubmit = (data: SearchFormValues) => {
    const params = new URLSearchParams(searchParams.toString())
    const q = (data.q || '').trim()
    if (q) params.set('q', q)
    else params.delete('q')
    params.delete('page')
    router.push(`/search${params.toString() ? `?${params.toString()}` : ''}`)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='flex w-full gap-2'>
      <div className='relative flex-1'>
        <Search className='pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-main' />
        <input
          {...register('q')}
          placeholder={placeholder}
          className='flex w-full border px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-12 rounded-full border-main/70 bg-light pl-11'
        />
      </div>
      <button
        type='submit'
        className='inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-12 rounded-full px-7'
      >
        Search
      </button>
    </form>
  )
}