'use client'

import { ChevronDown } from 'lucide-react'
import { useState } from 'react'

import type { IFaq } from '@/lib/models/faq.model'

export default function FaqAccordion({
  faqs,
  defaultOpenIndex = 0,
}: {
  faqs: IFaq[]
  defaultOpenIndex?: number | null
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex)

  const toggle = (index: number) =>
    setOpenIndex((current) => (current === index ? null : index))

  return (
    <div className='space-y-4'>
      {faqs.map((faq, index) => {
        const isOpen = openIndex === index
        return (
          <div
            key={faq._id ? String(faq._id) : faq.question}
            className={`overflow-hidden border bg-gray-light transition-all duration-300 ${
              isOpen ? 'border-main/40 ' : 'border-main/60  '
            }`}
          >
            <button
              type='button'
              onClick={() => toggle(index)}
              aria-expanded={isOpen}
              className='flex w-full items-center justify-between gap-4 px-5 py-4 text-left'
            >
              <span className='text-base font-semibold tracking-tight'>
                {faq.question}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-oranges transition-transform duration-300 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className='border-t border-main/50 px-5 py-4 text-[15px] leading-relaxed text-main whitespace-pre-wrap'>
                {faq.answer}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
