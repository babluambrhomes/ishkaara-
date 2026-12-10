'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Swiper, SwiperSlide, type SwiperClass } from 'swiper/react'
import 'swiper/css'

import { getImageUrl } from '@/lib/image-url'

type CategoryItem = {
  name: string
  image: string
  href: string
}

export function CategoryStrip({ categories }: { categories: CategoryItem[] }) {
  const swiperRef = React.useRef<SwiperClass | null>(null)

  if (categories.length === 0) return null

  return (
    <section className='w-full bg-light'>
     
      <div className='relative'>
        <Swiper
          spaceBetween={16}
          slidesPerView={2}
          breakpoints={{
            480: { slidesPerView: 3.4 },
            768: { slidesPerView: 5.4 },
            1024: { slidesPerView: 7.4 },
          }}
          onSwiper={(swiper) => {
            swiperRef.current = swiper
          }}
          className='w-full'
        >
          {categories.map((category) => (
            <SwiperSlide key={category.name}>
              <Link
                href={category.href}
                className='group relative group/item bg-gray-light  flex flex-col items-center gap-3'
              >
                <div className='relative aspect-square w-full overflow-hidden   '>
                  <Image
                    src={getImageUrl(category.image)}
                    alt={category.name}
                    fill
                    sizes='80vw'
                    className='object-contain '
                  />
                </div>
                <p className='max-w-full absolute bottom-3 truncate text-center text-sm font-medium transition-colors text-light'>
                  {category.name}
                </p>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* <button
          type='button'
          aria-label='Previous slide'
          onClick={() => swiperRef.current?.slidePrev()}
          className='absolute left-0 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-circle border border-main bg-gray-light text-main transition-colors hover:bg-main hover:text-light'
        >
          <ArrowLeft className='h-4 w-4' />
        </button>
        <button
          type='button'
          aria-label='Next slide'
          onClick={() => swiperRef.current?.slideNext()}
          className='absolute right-0 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-circle border border-main bg-gray-light text-main transition-colors hover:bg-main hover:text-light'
        >
          <ArrowRight className='h-4 w-4' />
        </button> */}
      </div>
    </section>
  )
}
