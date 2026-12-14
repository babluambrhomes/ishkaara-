import { cn, formatCurrency } from '@/lib/utils'

export default function ProductPrice({
  price,
  listPrice = 0,
  plain = false,
  className,
}: {
  price: number
  listPrice?: number
  plain?: boolean
  className?: string
}) {
  const roundedPrice = Math.round(price)
  const roundedList = Math.round(listPrice)

  if (plain) return formatCurrency(roundedPrice)

  return (
    <div className='flex items-baseline gap-2'>
      <div className={cn('text-2xl font-semibold tracking-tight', className)}>
        <span className='text-xs align-super'>₹</span>
        {roundedPrice.toLocaleString('en-IN')}
      </div>
      {roundedList > roundedPrice && (
        <span className='text-xs text-main/60 line-through'>
          {formatCurrency(roundedList)}
        </span>
      )}
    </div>
  )
}