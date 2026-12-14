import { ChevronRight, Home } from 'lucide-react'
import Link from 'next/link'

import { cn } from '@/lib/utils'

export type BreadcrumbItem = {
  label: string
  href?: string
}

export default function Breadcrumbs({
  items,
  className,
}: {
  items: BreadcrumbItem[]
  className?: string
}) {
  return (
    <nav aria-label='Breadcrumb' className={cn('text-sm  bg-gray-light px-3 py-6 uppercase font-normal', className)}>
      <ol className='flex flex-wrap items-center gap-1.5 text-gray-300'>
        <li>
          <Link
            href='/'
            className='inline-flex items-center gap-1 transition-colors hover:text-main'
          >
            Home
          </Link>
        </li>
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <li
              key={`${item.label}-${index}`}
              className='flex items-center gap-1.5'
            >
              |
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className='transition-colors hover:text-main'
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={cn(isLast && 'font-semibold text-gray-500')}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
