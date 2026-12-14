'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Heart, Menu, User, X } from 'lucide-react'
import * as DialogPrimitive from '@radix-ui/react-dialog'

import useIsMounted from '@/hooks/use-is-mounted'
import useCartStore from '@/hooks/use-cart-store'
import useWishlistStore from '@/hooks/use-wishlist-store'
import data, { FREE_SHIPPING_MIN_PRICE } from '@/config/data'
import { cn } from '@/lib/utils'

type NavCategory = {
  _id: string
  name: string
  slug: string
}

const site = data.settings[0].site
const ANNOUNCEMENT_KEY = 'announcement-dismissed'

export default function Header() {
  const isMounted = useIsMounted()
  const pathname = usePathname()
  const [announcementDismissed, setAnnouncementDismissed] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [categories, setCategories] = useState<NavCategory[]>([])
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
    let active = true
    const loadCategories = async () => {
      try {
        const res = await fetch('/api/categories?type=product', {
          cache: 'no-store',
        })
        if (!res.ok) return
        const data = (await res.json()) as { categories?: NavCategory[] }
        if (active) setCategories(data.categories ?? [])
      } catch {
        // ignore
      }
    }
    loadCategories()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  const closeAnnouncement = () => {
    localStorage.setItem(ANNOUNCEMENT_KEY, '1')
    setAnnouncementDismissed(true)
  }

  const searchForm = (
    <form
      action='/search'
      method='GET'
      className='flex w-full items-center gap-2'
    >
      <div className='flex flex-1 items-center overflow-hidden rounded-full bg-light focus-within:ring-2 focus-within:ring-oranges/30'>
        <input
          ref={searchInputRef}
          name='q'
          type='search'
          placeholder={`Search ${site.name}`}
          className='flex h-10 w-full flex-1 rounded-none border-0 bg-gray-light px-4 py-1 text-base text-dark transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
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
    <header className='sticky top-0 z-50 text-main'>
      {!announcementDismissed && (
        <div className='w-full bg-gray-light text-dark'>
          <div className='flex h-9 items-center gap-2 px-3 text-[10px] font-medium tracking-wide sm:gap-3 sm:text-xs'>
            <span className='h-px flex-1 bg-main/60' />
            <span className='min-w-0 truncate whitespace-nowrap'>
              Free Delivery on Orders Above ₹{FREE_SHIPPING_MIN_PRICE}
            </span>
            <span className='h-px flex-1 bg-main/60' />

            <div className='hidden shrink-0 items-center gap-2 sm:flex sm:gap-3'>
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
            </div>
            <button
              type='button'
              aria-label='Close announcement'
              onClick={closeAnnouncement}
              className='flex h-5 w-5 shrink-0 items-center justify-center transition-opacity hover:opacity-70'
            >
              <X className='h-3.5 w-3.5' />
            </button>
          </div>
        </div>
      )}

      <div className='relative flex items-center gap-3 bg-light px-3 py-2'>
        <button
          type='button'
          aria-label='Open menu'
          aria-expanded={menuOpen}
          aria-controls='mobile-nav'
          onClick={() => setMenuOpen(true)}
          className='flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-secondary xl:hidden'
        >
          <Menu className='h-5 w-5' />
        </button>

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
            className='hidden h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-secondary sm:flex'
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
            className='hidden h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-secondary sm:flex'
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

      <DialogPrimitive.Root open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className='fixed inset-0 z-50 bg-black/40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0' />
          <DialogPrimitive.Content
            id='mobile-nav'
            className='fixed inset-y-0 left-0 z-50 flex w-[300px] max-w-[85vw] flex-col border-r border-main/20 bg-light shadow-xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left duration-300'
          >
             <div>
              <DialogPrimitive.Close >
                <button
                  type='button'
                  aria-label='Close menu'
                  className='flex h-9 w-9 items-center justify-center rounded-full text-main transition-colors hover:bg-secondary absolute top-3 right-3'
                >
                  <X className='h-5 w-5' />
                </button>
              </DialogPrimitive.Close>
             </div>

            <nav className='flex-1 overflow-y-auto px-4 py-4'>
              <ul className='space-y-1'>
                {data.headerMenus.map((menu) => (
                  <li key={menu.href}>
                    <Link
                      href={menu.href}
                      onClick={() => setMenuOpen(false)}
                      className='block rounded-lg px-3 py-2 text-sm font-semibold uppercase tracking-[0.14em] text-main/80 transition-colors hover:bg-secondary hover:text-main'
                    >
                      {menu.name}
                    </Link>
                  </li>
                ))}
              </ul>

              {categories.length > 0 && (
                <div className='mt-6 border-t border-main/10 pt-4'>
                  <p className='px-3 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-main/50'>
                    Categories
                  </p>
                  <ul className='space-y-1'>
                    {categories.map((category) => (
                      <li key={category._id}>
                        <Link
                          href={`/search?category=${encodeURIComponent(category.name)}`}
                          onClick={() => setMenuOpen(false)}
                          className='block rounded-lg px-3 py-2.5 text-sm font-medium text-main/80 transition-colors hover:bg-secondary hover:text-main'
                        >
                          {category.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </nav>

            <div className='space-y-1 border-t border-main/10 px-4 py-4'>
             
              <Link
                href='/wishlist'
                onClick={() => setMenuOpen(false)}
                className='flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-main/80 transition-colors hover:bg-secondary hover:text-main'
              >
                <Heart className='h-4 w-4' />
                Wishlist
                {isMounted && wishlistCount > 0 && (
                  <span className='ml-auto rounded-full bg-main px-2 py-0.5 text-xs font-semibold text-light'>
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <Link
                href='/sign-in'
                onClick={() => setMenuOpen(false)}
                className='block rounded-lg px-3 py-2.5 text-sm font-medium text-main/80 transition-colors hover:bg-secondary hover:text-main'
              >
                Login
              </Link>
             
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </header>
  )
}
