'use client'
import {
  ChevronUp,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Twitter,
  Youtube,
} from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

import useSettingStore from '@/hooks/use-setting-store'
import NewsletterForm from './newsletter-form'

const socialLinks = [
  { Icon: Facebook, label: 'Facebook' },
  { Icon: Instagram, label: 'Instagram' },
  { Icon: Twitter, label: 'Twitter' },
  { Icon: Youtube, label: 'YouTube' },
]

const shopLinks = [
  { name: 'New Arrivals', href: '/search?tag=new-arrival' },
  { name: 'Best Sellers', href: '/search?tag=best-seller' },
  { name: 'Rings', href: '/search?category=Rings' },
  { name: 'Earrings', href: '/search?category=Earrings' },
  { name: 'Necklaces', href: '/search?category=Necklaces' },
  { name: 'Bracelets', href: '/search?category=Bracelets' },
  { name: 'Watches & Anklets', href: '/search?category=Watches' },
]

const quickLinks = [
  { name: 'Category', href: '/search' },
  { name: 'Collection', href: '/search' },
  { name: 'Gift Collection', href: '/search?tag=gifting' },
  { name: 'Latest Offers', href: '/search?tag=todays-deal' },
  { name: 'Style Journal', href: '/blog' },
  { name: 'Contact Us', href: '/contact-us' },
]

const customerCareLinks = [
  { name: 'Track Your Order', href: '/account/orders' },
  { name: 'Shipping & Delivery', href: '/faq' },
  { name: 'Returns & Exchanges', href: '/returns-policy' },
  { name: 'Jewellery Care', href: '/faq' },
  { name: 'FAQS', href: '/faq' },
  { name: 'Help & Support', href: '/help' },
]

const policyLinks = [
  { name: 'Privacy Policy', href: '/privacy-policy' },
  { name: 'Terms & Conditions', href: '/terms-and-conditions' },
  { name: 'Refund Policy', href: '/returns-policy' },
  { name: 'Cancellation Policy', href: '/returns-policy' },
  { name: 'Shipping Policy', href: '/faq' },
]

const footerLinkClass =
  'inline-block text-sm text-light/85 transition-all duration-200 hover:translate-x-1 hover:text-light'

export default function Footer() {
  const {
    setting: { site },
  } = useSettingStore()

  return (
    <footer className='bg-dark text-light'>
      <div className='relative'>
       
<Image alt='hello user' src='/common/footer_top.png' width={500} height={100} className='w-full' />
        <div className=' px-3 pt-4'>
          <div className='grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-5'>
            <div>
              <h3 className='footer-heading'>
                 Shop
              </h3>
              <ul className='space-y-2.5'>
                {shopLinks.map((link) => (
                  <li key={link.name}>
                    <Link href={link.href} className={footerLinkClass}>
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className='footer-heading'>
                Quick Links
              </h3>
              <ul className='space-y-2.5'>
                {quickLinks.map((link) => (
                  <li key={link.name}>
                    <Link href={link.href} className={footerLinkClass}>
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className='footer-heading'>
                Customer Care
              </h3>
              <ul className='space-y-2.5'>
                {customerCareLinks.map((link) => (
                  <li key={link.name}>
                    <Link href={link.href} className={footerLinkClass}>
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className='footer-heading'>
                Policies
              </h3>
              <ul className='space-y-2.5'>
                {policyLinks.map((link) => (
                  <li key={link.name}>
                    <Link href={link.href} className={footerLinkClass}>
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className='footer-heading'>
                Contact
              </h3>
              <ul className='space-y-2.5'>
                <li className='flex items-start gap-2 text-sm text-light/70'>
                  <MapPin className='mt-0.5 h-4 w-4 shrink-0 text-light/70' />
                  <span>
                    Lemon Fasion Pvt. Ltd.
                    <br />
                    56 W, Broadway Street, Park Avenue,
                    <br />
                    San Jose, California - 056
                  </span>
                </li>
                <li className='flex items-center gap-2 text-sm text-light/70'>
                  <Phone className='h-4 w-4 shrink-0 text-light/70' />
                  +1 (226) 152-4722
                </li>
                <li className='flex items-center gap-2 text-sm text-light/70'>
                  <Phone className='h-4 w-4 shrink-0 text-light/70' />
                  +315 652 415 452
                </li>
                <li className='flex items-center gap-2 text-sm text-light/70'>
                  <Mail className='h-4 w-4 shrink-0 text-light/70' />
                  info@lemonfasion.com
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className='bg-dark flex justify-between items-end px-3 pt-6'>
         <NewsletterForm />

 <div className='flex items-center gap-2 relative'>
                {socialLinks.map(({ Icon, label }) => (
                  <a
                    key={label}
                    href='#'
                    aria-label={label}
                    className='flex h-9 w-9 items-center justify-center rounded-circle bg-light/10 text-light/85 transition-all duration-200 hover:bg-oranges hover:text-dark '
                  >
                    <Icon className='h-4 w-4' />
                  </a>
                ))}
              </div>
        </div>
        <div className='pb-20' />
        <Image alt='hello user' src='/common/footer_bottom.png' width={500} height={100} className='w-full' />


        <div className='absolute z-10 bottom-3 right-4'>
           <Image
                src='/common/footer_earings_drop.png'
                alt='earings'
                width={96}
                height={48}
                className='h-auto w-20'
                style={{ maxWidth: '100%', objectFit: 'contain' }}
              />
        </div>

      </div>
    </footer>
  )
}
