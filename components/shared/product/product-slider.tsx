'use client'

import * as React from 'react'
import { Swiper, SwiperSlide, type SwiperClass } from 'swiper/react'
import 'swiper/css'
import { ArrowLeft, ArrowRight } from 'lucide-react'

import ProductCard from './product-card'
import SectionHeading from '@/components/shared/section-heading'
import { IProductDisplay } from '@/types'

export default function ProductSlider({
  title,
  products,
}: {
  title?: string
  products: IProductDisplay[]
}) {
  const swiperRef = React.useRef<SwiperClass | null>(null)

  return (
    <div className='w-full bg-light'>
      {title && (
        <SectionHeading title={title} variant='stacked' className='mb-6' />
      )}
      <div className='relative'>
        <Swiper
          spaceBetween={16}
          slidesPerView={2}
          breakpoints={{
            768: { slidesPerView: 3 },
            1024: { slidesPerView: 5 },
          }}
          onSwiper={(swiper) => {
            swiperRef.current = swiper
          }}
          className='w-full'
        >
          {products.map((product) => (
            <SwiperSlide key={product.slug}>
              <ProductCard product={product} showAddToCart={false} />
            </SwiperSlide>
          ))}
        </Swiper>

        <button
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
        </button>
      </div>
    </div>
  )
}
