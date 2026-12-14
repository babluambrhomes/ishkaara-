'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Search } from 'lucide-react'

import { cn } from '@/lib/utils'

export type HelpTopic = {
  title: string
  description: string
  href: string
  keywords: string
}

export default function HelpSearch({ topics }: { topics: HelpTopic[] }) {
  const [query, setQuery] = useState('')

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return topics
      .filter((topic) =>
        `${topic.title} ${topic.description} ${topic.keywords}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 6)
  }, [query, topics])

  const hasQuery = query.trim().length > 0

  return (
    <div className='relative mx-auto mt-7 w-full max-w-2xl'>
      <Search className='pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-main' />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder='Search help topics... e.g. order, shipping, return, payment'
        aria-label='Search help topics'
        className={cn(
          'flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
          'h-14 border-main/70 bg-light pl-12 text-base shadow-soft focus-visible:ring-oranges/60'
        )}
      />

      {hasQuery && (
        <div className='absolute inset-x-0 top-full z-20 mt-2 overflow-hidden border border-main/60 bg-light shadow-lift'>
          {results.length > 0 ? (
            <ul className='divide-y divide-main/60'>
              {results.map((topic) => (
                <li key={topic.href}>
                  <Link
                    href={topic.href}
                    className='flex items-start gap-3 px-4 py-3 transition-colors hover:bg-main/5'
                  >
                    <ArrowRight className='mt-0.5 h-4 w-4 shrink-0 text-oranges' />
                    <span>
                      <span className='block text-sm font-semibold'>
                        {topic.title}
                      </span>
                      <span className='mt-0.5 block text-xs text-main'>
                        {topic.description}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className='px-4 py-6 text-center text-sm text-main'>
              No topics found for &ldquo;{query}&rdquo;. Try a different keyword
              or{' '}
              <Link href='/contact-us' className='font-semibold text-main'>
                contact support
              </Link>
              .
            </div>
          )}
        </div>
      )}
    </div>
  )
}
