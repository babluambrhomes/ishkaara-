'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Swiper, SwiperSlide, type SwiperClass } from 'swiper/react'
import 'swiper/css'

import { getImageUrl } from '@/lib/image-url'
import { cn } from '@/lib/utils'

export type HeroBannerItem = {
  _id: string
  redirect: string
  bannerUrl: string
  title?: string | null
}

export function HomeCarousel({ banners }: { banners: HeroBannerItem[] }) {
  const swiperRef = React.useRef<SwiperClass | null>(null)
  const [current, setCurrent] = React.useState(0)

  if (banners.length === 0) return null

  console.log('banners', banners)

  return (
    <div className='relative w-full mx-auto overflow-hidden'>
      <Swiper
        // modules={[Autoplay]}
        loop={banners.length > 1}
        autoplay={{
          delay: 3000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        onSwiper={(swiper) => {
          swiperRef.current = swiper
        }}
        onSlideChange={(swiper) => setCurrent(swiper.realIndex)}
        className='w-full'
      >
        {banners.map((banner) => {
          const image = getImageUrl(banner.bannerUrl)

          return (
            <SwiperSlide key={banner._id}>
              <Link href={banner.redirect}>
                <div className='relative flex h-[40vh] w-full items-center justify-center bg-gradient-to-r from-main/[0.07] via-gray-light to-oranges/10 sm:h-[30vh] md:h-[60vh]'>
                  {image ? (
                    <Image
                      src={image}
                      alt='Home banner'
                      fill
                      sizes='100vw'
                      className='object-cover '
                      priority
                    />
                  ) : null}

                     
                </div>
                <h1 className='absolute left-1/2 bottom-3 z-10 -translate-x-1/2 -translate-y-1/2 text-center text-xl font-bold text-light '>
        {banners[current]?.title || 'The art of little things'}
      </h1>
              </Link>
            </SwiperSlide>
          )
        })}
      </Swiper>

      {/* <div className='absolute bottom-4 right-3 z-10 flex items-center gap-2 md:right-6'>
        <button
          type='button'
          aria-label='Previous slide'
          onClick={() => swiperRef.current?.slidePrev()}
          className='flex h-10 w-10 items-center justify-center rounded-circle bg-light/70 text-main backdrop-blur-sm transition-colors hover:bg-main hover:text-light'
        >
          <ArrowLeft className='h-4 w-4' />
        </button>
        <button
          type='button'
          aria-label='Next slide'
          onClick={() => swiperRef.current?.slideNext()}
          className='flex h-10 w-10 items-center justify-center rounded-circle bg-light/70 text-main backdrop-blur-sm transition-colors hover:bg-main hover:text-light'
        >
          <ArrowRight className='h-4 w-4' />
        </button>
      </div> */}


   

      {banners.length > 1 && (
        <div className='absolute bottom-4 right-10 z-10 flex -translate-x-1/2 items-center gap-2'>
          {banners.map((banner, index) => (
            <button
              key={banner._id}
              type='button'
              aria-label={`Go to slide ${index + 1}`}
              onClick={() => swiperRef.current?.slideToLoop(index)}
              className={cn(
                'h-2 rounded-circle transition-all duration-300',
                index === current
                  ? 'w-6 bg-main'
                  : 'w-2 bg-light/70 hover:bg-light'
              )}
            />
          ))}
        </div>
      )}
    </div>
  )
}
