'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

const GA_ID = process.env.NEXT_PUBLIC_GA_ID

const PUBLIC_PATHS = [
  '/search',
  '/about-us',
  '/contact-us',
  '/faq',
  '/help',
  '/privacy-policy',
  '/returns-policy',
  '/terms-and-conditions',
  '/product',
  '/blog',
]

function isPublicPath(pathname: string) {
  if (pathname === '/') return true
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  )
}

export default function GoogleAnalytics() {
  const pathname = usePathname()
  const trackedPathRef = useRef<string | null>(null)

  useEffect(() => {
    if (!GA_ID) return

    if (!isPublicPath(pathname)) {
      trackedPathRef.current = null
      return
    }

    if (trackedPathRef.current === pathname) return
    trackedPathRef.current = pathname

    if (!window.gtag) {
      window.dataLayer = window.dataLayer || []
      window.gtag = (...args: unknown[]) => {
        window.dataLayer?.push(args)
      }
      window.gtag('js', new Date())
      window.gtag('config', GA_ID, { send_page_view: false })

      const script = document.createElement('script')
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`
      document.head.appendChild(script)
    }

    window.gtag('event', 'page_view', {
      page_path: pathname,
      page_title: document.title,
    })
  }, [pathname])

  return null
}
