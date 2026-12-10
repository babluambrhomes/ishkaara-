'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { X } from 'lucide-react'

import { Input } from '@/components/ui/input'
import useIsMounted from '@/hooks/use-is-mounted'
import useCartStore from '@/hooks/use-cart-store'
import useWishlistStore from '@/hooks/use-wishlist-store'
import data, { FREE_SHIPPING_MIN_PRICE } from '@/config/data'
import { cn } from '@/lib/utils'

const site = data.settings[0].site
const ANNOUNCEMENT_KEY = 'announcement-dismissed'

export default function Header() {
  const isMounted = useIsMounted()
  const [announcementDismissed, setAnnouncementDismissed] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const {
    cart: { items },
  } = useCartStore()
  const wishlistItems = useWishlistStore((state) => state.items)
  const cartItemsCount = items.reduce((total, item) => total + item.quantity, 0)
  const wishlistCount = wishlistItems.length

  useEffect(() => {
    if (localStorage.getItem(ANNOUNCEMENT_KEY) === '1') {
      setAnnouncementDismissed(true)
    }
  }, [])

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  const closeAnnouncement = () => {
    localStorage.setItem(ANNOUNCEMENT_KEY, '1')
    setAnnouncementDismissed(true)
  }

  const searchForm = (
    <form
      action='/search'
      method='GET'
      className=' flex w-full items-center gap-2'
    >
      <div className='flex flex-1 items-center overflow-hidden rounded-full  bg-light focus-within:ring-2 focus-within:ring-oranges/70'>
        <Input
          ref={searchInputRef}
          name='q'
          type='search'
          placeholder={`Search ${site.name}`}
          className='h-10 flex-1 rounded-none border-0 bg-secondary text-base text-dark focus-visible:ring-0'
        />
      </div>
      <button
        type='submit'
        aria-label='Submit search'
        className='flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-dark text-light transition-opacity hover:opacity-90'
      >
        <Image
          src='/header-icon/serch.png'
          alt=''
          width={19}
          height={20}
          className='h-5 w-auto object-contain brightness-0 invert'
        />
      </button>
      <button
        type='button'
        aria-label='Close search'
        onClick={() => setSearchOpen(false)}
        className='flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-main transition-colors hover:bg-secondary'
      >
        <X className='h-5 w-5' />
      </button>
    </form>
  )

  return (
    <header className='sticky top-0 z-50 bg-light text-main'>
      {!announcementDismissed && (
        <div className='w-full bg-light text-dark'>
          <div className='flex h-9 items-center gap-2 px-3 text-[10px] font-medium tracking-wide sm:gap-3 sm:text-xs'>
            <span className='h-px flex-1 bg-main/60' />
            <span className='min-w-0 truncate whitespace-nowrap'>
              Free Delivery on Orders Above ₹{FREE_SHIPPING_MIN_PRICE}
            </span>
            <span className='h-px flex-1 bg-main/60' />

            <div className='flex shrink-0 items-center gap-2 sm:gap-3'>
              <Link
                href='/sign-in'
                className='uppercase transition-opacity hover:opacity-70'
              >
                Login
              </Link>
              <Link
                href='/contact-us'
                className='uppercase transition-opacity hover:opacity-70'
              >
                Support
              </Link>
              <button
                type='button'
                aria-label='Close announcement'
                onClick={closeAnnouncement}
                className='flex h-5 w-5 items-center justify-center transition-opacity hover:opacity-70'
              >
                <X className='h-3.5 w-3.5' />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className='relative flex items-center gap-3 bg-light px-3 py-2'>
        <nav className='hidden items-center gap-1 xl:flex'>
          {data.headerMenus.map((menu) => (
            <Link
              href={menu.href}
              key={menu.href}
              className='px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-main/70 transition-colors hover:text-main'
            >
              {menu.name}
            </Link>
          ))}
        </nav>

        <Link
          href='/'
          className='absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center'
        >
          <Image
            src={site.logoGreen}
            className='h-auto w-full max-w-[120px]'
            width={66}
            height={30}
            alt={`${site.name} logo`}
          />
        </Link>

        {
          !searchOpen
        }

        <div className='ml-auto flex items-center gap-3'>
          <button
            type='button'
            aria-label='Search'
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((value) => !value)}
            className='flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-secondary'
          >
            <Image
              src='/header-icon/serch.png'
              alt='Search'
              width={19}
              height={20}
              className='h-5 w-auto object-contain'
            />
          </button>

          <Link
            href='/account'
            aria-label='Account'
            className='flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-secondary'
          >
            <Image
              src='/header-icon/user.png'
              alt='Account'
              width={18}
              height={23}
              className='h-5 w-auto object-contain'
            />
          </Link>

          <Link
            href='/wishlist'
            aria-label='Wishlist'
            className='flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-secondary'
          >
            <div className='relative flex items-center'>
              <Image
                src='/header-icon/heart.png'
                alt='Wishlist'
                width={23}
                height={20}
                className='h-5 w-auto object-contain'
              />
              {isMounted && wishlistCount > 0 && (
                <span
                  className={cn(
                    'absolute left-[10px] top-[-4px] z-10 rounded-circle bg-main px-1 text-sm font-bold text-light',
                    wishlistCount >= 10 && 'px-[2px] text-xs'
                  )}
                >
                  {wishlistCount}
                </span>
              )}
            </div>
          </Link>

          <Link
            href='/cart'
            aria-label='Cart'
            className='flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-secondary'
          >
            <div className='relative flex items-center'>
              <Image
                src='/header-icon/basket.png'
                alt='Cart'
                width={18}
                height={22}
                className='h-5 w-auto object-contain'
              />
              {isMounted && (
                <span
                  className={cn(
                    'absolute left-[10px] top-[-4px] z-10 rounded-circle bg-main px-1 text-sm font-bold text-light',
                    cartItemsCount >= 10 && 'px-[2px] text-xs'
                  )}
                >
                  {cartItemsCount}
                </span>
              )}
            </div>
          </Link>
        </div>

        {searchOpen && (
          <div className='absolute left-0 right-0 top-full z-40 border-y border-main bg-light px-3 py-2 shadow-sm md:left-0 md:right-0 md:top-0 md:bottom-0 md:flex md:items-center md:border-0 md:py-0 md:shadow-none'>
            {searchForm}
          </div>
        )}
      </div>
    </header>
  )
}
