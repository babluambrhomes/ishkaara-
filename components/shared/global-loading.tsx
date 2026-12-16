'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

function isModifiedClick(e: MouseEvent) {
  return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0
}

function isSameUrl(url: URL) {
  return url.pathname === window.location.pathname && url.search === window.location.search
}

export default function GlobalLoading() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [active, setActive] = useState(false)
  const [progress, setProgress] = useState(0)
  const timerRef = useRef<number | null>(null)
  const activeRef = useRef(false)

  const stop = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (!activeRef.current) return
    activeRef.current = false
    setProgress(100)
    window.setTimeout(() => {
      setActive(false)
      setProgress(0)
    }, 180)
  }

  const start = () => {
    if (activeRef.current) return
    activeRef.current = true
    if (timerRef.current) window.clearInterval(timerRef.current)
    setActive(true)
    setProgress(12)
    timerRef.current = window.setInterval(() => {
      setProgress((p) => (p < 90 ? p + Math.max(1, (90 - p) * 0.12) : p))
    }, 200)
  }

  useEffect(() => {
    stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams?.toString()])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (isModifiedClick(e)) return
      const target = e.target as HTMLElement | null
      const a = target?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a) return
      if (a.target && a.target !== '_self') return
      if (a.hasAttribute('download')) return
      const href = a.getAttribute('href')
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin) return
      if (isSameUrl(url)) return
      start()
    }

    const onPopState = () => start()

    const pushState = window.history.pushState.bind(window.history)
    const replaceState = window.history.replaceState.bind(window.history)
    window.history.pushState = ((...args: Parameters<History['pushState']>) => {
      const url = args[2]
      if (url) {
        const next = new URL(String(url), window.location.href)
        if (!isSameUrl(next)) start()
      }
      return pushState(...args)
    }) as History['pushState']
    window.history.replaceState = ((...args: Parameters<History['replaceState']>) => {
      const url = args[2]
      if (url) {
        const next = new URL(String(url), window.location.href)
        if (!isSameUrl(next)) start()
      }
      return replaceState(...args)
    }) as History['replaceState']

    document.addEventListener('click', onClick, true)
    window.addEventListener('popstate', onPopState)
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('popstate', onPopState)
      window.history.pushState = pushState
      window.history.replaceState = replaceState
      if (timerRef.current) window.clearInterval(timerRef.current)
      activeRef.current = false
    }
  }, [])

  if (!active && progress === 0) return null

  return (
    <div className='pointer-events-none fixed inset-x-0 top-0 z-[200] h-1 bg-transparent'>
      <div
        className='h-full bg-oranges shadow-[0_0_10px_rgba(231,178,27,0.7)] transition-[width,opacity] duration-200 ease-out'
        style={{ width: `${progress}%`, opacity: active ? 1 : 0 }}
      />
    </div>
  )
}
