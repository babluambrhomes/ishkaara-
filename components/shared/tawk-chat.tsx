'use client'

import { useEffect } from 'react'

type TawkUser = {
  name?: string | null
  email?: string | null
  phone?: string | null
}

declare global {
  interface Window {
    Tawk_API?: {
      visitor?: { name?: string; email?: string; phone?: string }
      setAttributes?: (
        attributes: { name?: string; email?: string; phone?: string },
        callback?: (error: unknown) => void
      ) => void
      [key: string]: unknown
    }
    Tawk_LoadStart?: Date
  }
}

const SRC = 'https://embed.tawk.to/6b2263a4201fb643b2f98d43/1k9v5afkh'

function toVisitor(user?: TawkUser) {
  if (!user) return undefined
  const name = user.name?.trim()
  const email = user.email?.trim()
  const phone = user.phone?.trim()
  if (!name && !email && !phone) return undefined
  return {
    ...(name ? { name } : {}),
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
  }
}

export default function TawkChat({ user }: { user?: TawkUser }) {
  useEffect(() => {
    const visitor = toVisitor(user)
    window.Tawk_API = window.Tawk_API || {}
    if (visitor) {
      window.Tawk_API.visitor = visitor
      if (typeof window.Tawk_API.setAttributes === 'function') {
        window.Tawk_API.setAttributes(visitor, () => {})
      }
    }

    if (document.querySelector(`script[src="${SRC}"]`)) return

    window.Tawk_LoadStart = new Date()
    const s1 = document.createElement('script')
    const s0 = document.getElementsByTagName('script')[0]
    s1.async = true
    s1.src = SRC
    s1.charset = 'UTF-8'
    s1.setAttribute('crossorigin', '*')
    s0?.parentNode?.insertBefore(s1, s0)
  }, [user?.name, user?.email, user?.phone])

  return null
}
