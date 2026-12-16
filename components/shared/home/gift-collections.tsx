import Image from 'next/image'
import Link from 'next/link'

import SectionHeading from '@/components/shared/section-heading'
import ProductCard, { GiftProductCard } from '@/components/shared/product/product-card'
import type { IProductDisplay } from '@/types'

type GiftCard = {
  title: string
  subtitle: string
  image: string
  href: string
}

const giftCards: GiftCard[] = [
  {
    title: 'BIRTHDAY GIFT COLLECTION',
    subtitle: 'Make birthdays more special.',
    image: '/common/birthday_gift.png',
    href: '/search',
  },
  {
    title: 'FOR YOUR\nPARTNER',
    subtitle: 'Thoughtful gifts that say it all.',
    image: '/common/partner_gift.png',
    href: '/search',
  },
]


function StaticGiftCard({ card }: { card: GiftCard }) {
  return (
    <div className='bg-gray-light p-3 sm:col-span-1 xl:col-span-2'>
      <div className=' border border-main/60 p-3'>
        <div className='flex min-h-[180px] overflow-hidden  bg-secondary relative'>
           <div className='absolute top-5 right-5 items-center z-10 justify-center  '
        >
          <Image
            src='/common/stars.png'
            alt='Shop Now'
            width={586}
            height={116}
            className='h-8 w-auto'
          />
        </div>

          {/* Image - Left */}
          <div className='relative w-2/5 shrink-0'>
            <Image
              src={card.image}
              alt={card.title.replace(/\n/g, ' ')}
              fill
              sizes='(max-width: 640px) 40vw, 200px'
              className='object-contain p-3'
            />
          </div>

          {/* Content - Right */}
          <div className='flex min-w-0 flex-1 flex-col justify-center p-4'>
            <h3 className='whitespace-pre-line text-xl lg:text-2xl font-bold leading-tight tracking-tight'>
              {card.title}
            </h3>

            <p className='mt-2 text-lg text-main'>
              {card.subtitle}
            </p>

        <Link
          href={card.href}
          className='mt-3 inline-flex w-fit items-center justify-center  '
        >
          <Image
            src='/common/shop_now.png'
            alt='Shop Now'
            width={586}
            height={116}
            className='h-8 w-auto'
          />
        </Link>
          </div>

        </div>
      </div>
    </div>
  )
}


export default function GiftCollections({
  products,
}: {
  products: IProductDisplay[]
}) {
  const items = products.slice(0, 2)

  return (
    <section className='w-full'>
      <SectionHeading title='GIFT COLLECTIONS' variant='stacked' className='mb-6' />
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'>
        <StaticGiftCard card={giftCards[0]} />
        {items.map((product) => (
          <GiftProductCard key={product._id} product={product} />
        ))}
        <StaticGiftCard card={giftCards[1]} />
      </div>
    </section>
  )
}
