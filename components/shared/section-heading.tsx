import Image from 'next/image'
import { cn } from '@/lib/utils'

export default function SectionHeading({
  title,
  variant = 'stacked',
  align = 'center',
  className,
}: {
  title: string
  variant?: 'stacked' | 'inline'
  align?: 'left' | 'center'
  className?: string
}) {
  const ornament = (
    <Image
      src='/common/heading_designe.png'
      alt=''
      width={320}
      height={20}
      className='w-auto shrink-0 h-4'
    />
  )

  if (variant === 'inline') {
    return (
      <div className={cn('flex w-full items-center gap-3', className)}>
        <h2 className='premium-title text-xl font-bold tracking-tight'>
          {title}
        </h2>
        <span className='h-px flex-1 bg-main/30' aria-hidden='true' />
        {ornament}
        <span className='h-px flex-1 bg-main/30' aria-hidden='true' />
      </div>
    )
  }

  return (
    <div
      className={cn(
        'flex w-full flex-col gap-2',
        align === 'center' ? 'items-center text-center' : 'items-start text-left',
        className
      )}
    >
      <h2 className='premium-title text-xl font-bold tracking-tight '>
        {title}
      </h2>
      <div className='flex w-full items-center gap-3'>
        <span className='h-px flex-1 bg-main/30' aria-hidden='true' />
        {ornament}
        <span className='h-px flex-1 bg-main/30' aria-hidden='true' />
      </div>
    </div>
  )
}
