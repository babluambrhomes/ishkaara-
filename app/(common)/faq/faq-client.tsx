'use client'

import { Mail, Search } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import { IFaq } from '@/lib/models/faq.model'
import FaqAccordion from '@/components/shared/faq/faq-accordion'

export default function FaqClient() {
  const [query, setQuery] = useState('')
  const [faqs, setFaqs] = useState<IFaq[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    const loadFaqs = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await fetch('/api/faqs', { cache: 'no-store' })
        if (!res.ok) throw new Error('Failed to load FAQs')
        const data = (await res.json()) as { faqs?: IFaq[] }
        if (active) setFaqs(data.faqs ?? [])
      } catch (err) {
        if (active)
          setError(err instanceof Error ? err.message : 'Failed to load FAQs')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadFaqs()

    return () => {
      active = false
    }
  }, [reloadKey])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return faqs
    return faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(q) ||
        faq.answer.toLowerCase().includes(q)
    )
  }, [query, faqs])

  return (
    <div>
      {/* Hero / header band with search */}
      <div className='border-b border-main/60 bg-gradient-to-br from-main/[0.08] via-gray-light to-oranges/[0.12]'>
        <div className='mx-auto max-w-3xl px-4 py-10 md:px-8 lg:px-12 md:py-14'>
          <p className='mb-1 text-center text-xs font-semibold uppercase tracking-[0.2em] text-oranges'>
            We&apos;re here to help
          </p>
          <h1 className='premium-title text-center text-3xl font-bold tracking-tight lg:text-4xl'>
            Frequently Asked Questions
          </h1>
          <p className='mx-auto mt-3 max-w-xl text-center text-main'>
            Quick answers to the questions we get asked the most. Can&apos;t find
            what you&apos;re looking for? Just search below.
          </p>

          <div className='relative mx-auto mt-6 max-w-xl'>
            <Search className='pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-main' />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
              }}
              placeholder='Search a question... e.g. shipping, return, payment'
              className={cn(
                'flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
                'h-13 rounded-full border-main/70 pl-12 py-3.5 text-base  focus-visible:ring-oranges/60'
              )}
            />
          </div>
        </div>
      </div>

      {/* FAQ accordion */}
      <div className='mx-auto max-w-3xl px-4 py-10 md:px-8 lg:px-12'>
        {loading ? (
          <div className='space-y-4'>
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className='h-16 animate-pulse border border-main/30 bg-main/5'
              />
            ))}
          </div>
        ) : error ? (
          <div className='rounded-2xl border border-dashed border-main/70 py-16 text-center'>
            <h3 className='text-lg font-semibold'>Could not load FAQs</h3>
            <p className='mt-1 text-sm text-main'>{error}</p>
            <button
              type='button'
              onClick={() => setReloadKey((key) => key + 1)}
              className={cn(
                'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                'border border-main bg-gray-light hover:bg-secondary hover:text-main',
                'mt-5 h-10 rounded-full px-5 py-2'
              )}
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className='mb-4 flex items-center justify-between'>
              <h2 className='text-sm font-bold uppercase tracking-[0.16em] text-main'>
                {filtered.length}{' '}
                {filtered.length === 1 ? 'question' : 'questions'}
              </h2>
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className={cn(
                    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                    'hover:bg-secondary hover:text-main',
                    'h-8 rounded-lg px-3 text-xs',
                    'text-main hover:text-main'
                  )}
                >
                  Clear search
                </button>
              )}
            </div>

            {filtered.length > 0 ? (
              <FaqAccordion
                key={query}
                faqs={filtered}
                defaultOpenIndex={query ? null : 0}
              />
            ) : (
              <div className='rounded-2xl border border-dashed border-main/70 py-16 text-center'>
                <Search className='mx-auto h-10 w-10 text-main/40' />
                <h3 className='mt-3 text-lg font-semibold'>No answers found</h3>
                <p className='mt-1 text-sm text-main'>
                  Try a different keyword, or reach out to our support team below.
                </p>
                <button
                  className={cn(
                    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                    'border border-main bg-gray-light hover:bg-secondary hover:text-main',
                    'h-10 px-5 py-2',
                    'mt-5 rounded-full'
                  )}
                  onClick={() => setQuery('')}
                >
                  Show all questions
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Bottom CTA */}
      <div className='px-4 pb-12 md:px-8 lg:px-12'>
        <div className='mx-auto max-w-3xl overflow-hidden rounded-2xl border border-main/20 bg-gradient-to-br from-main to-dark text-light '>
          <div className='flex flex-col items-center gap-4 px-6 py-10 text-center md:px-10'>
            <Mail className='h-8 w-8 text-oranges' />
            <h2 className='text-2xl font-bold tracking-tight'>
              Didn&apos;t solve your query?
            </h2>
            <p className='max-w-md text-light/80'>
              Our support team is here to help. Reach out to us and we&apos;ll
              get back to you as soon as possible.
            </p>
            <Link
              href='/contact-us'
              className={cn(
                'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main',
                'h-11 rounded-lg px-8',
                'rounded-full text-light hover:bg-oranges '
              )}
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
