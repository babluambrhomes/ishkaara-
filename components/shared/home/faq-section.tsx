import Link from 'next/link'

import SectionHeading from '@/components/shared/section-heading'
import FaqAccordion from '@/components/shared/faq/faq-accordion'
import type { IFaq } from '@/lib/models/faq.model'

export default function FaqSection({ faqs }: { faqs: IFaq[] }) {
  if (faqs.length === 0) return null

  return (
    <section className='w-full '>
      <SectionHeading
        title='Questions'
        variant='inline'
        className='mb-6'
      />
      <div className='m'>
        <FaqAccordion faqs={faqs.slice(0, 4)} defaultOpenIndex={0} />
        <div className='mt-6 '>
          <Link
            href='/faq'
            className='inline-flex h-10 uppercase items-center justify-center  bg-gray-light text-sm font-semibold tracking-tight text-main transition-colors '
          >
            SEE MORE
          </Link>
        </div>
      </div>
    </section>
  )
}
