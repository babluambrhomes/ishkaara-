'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Instagram } from 'lucide-react'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'

import SectionHeading from '@/components/shared/section-heading'

type InstaCollectionItem = {
  id: string
  image: string
  href: string
  alt: string
}

const collections: InstaCollectionItem[] = [
  { id: '1', image: '/insta-collections/1.png', href: '/search', alt: 'Insta collection 1' },
  { id: '2', image: '/insta-collections/2.png', href: '/search', alt: 'Insta collection 2' },
  { id: '3', image: '/insta-collections/3.png', href: '/search', alt: 'Insta collection 3' },
  { id: '4', image: '/insta-collections/4.png', href: '/search', alt: 'Insta collection 4' },
  { id: '5', image: '/insta-collections/5.png', href: '/search', alt: 'Insta collection 5' },
]

export default function InstaCollection() {
  return (
    <section className='w-full relative'>
      <SectionHeading title='Insta Collection' variant='stacked' className='mb-6' />
      <Swiper
        spaceBetween={16}
        slidesPerView={2}
        breakpoints={{
          640: { slidesPerView: 3 },
          1024: { slidesPerView: 5 },
        }}
        className='w-full'
      >
        {collections.map((item) => (
          <SwiperSlide key={item.id}>
            <div className='group relative'>
              <Link href={item.href} className='block'>
                <div className='relative aspect-[4/5] w-full overflow-hidden  border border-main/60 bg-gray-light'>
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes='(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw'
                    className='object-cover transition-transform duration-300 group-hover:scale-105'
                  />
                </div>
              </Link>
             
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
       <a
                href='https://instagram.com/lemonfashionbd'
                target='_blank'
                rel='noopener noreferrer'
                className='absolute bottom-3 right-3 z-20 inline-flex items-center gap-1 rounded-sm bg-light px-2 py-1 text-dark shadow-md'
              >
                <Instagram className='h-3.5 w-3.5' />
                @lemonfashionbd
              </a>
    </section>
  )
}
