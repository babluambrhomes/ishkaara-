'use client'
import { useTransition } from 'react'

import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

const ACTION_VARIANT_CLASSES = {
  default:
    'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main',
  outline:
    'border border-main bg-gray-light hover:bg-secondary hover:text-main',
  destructive:
    'bg-red-600 text-light hover:bg-red-600/90 active:scale-[0.98]',
}

const ACTION_SIZE_CLASSES = {
  default: 'h-10 px-5 py-2',
  sm: 'h-8 rounded-lg px-3 text-xs',
  lg: 'h-11 rounded-lg px-8',
}

export default function ActionButton({
  caption,
  action,
  className = 'w-full',
  variant = 'default',
  size = 'default',
}: {
  caption: string
  action: () => Promise<{ success: boolean; message: string }>
  className?: string
  variant?: 'default' | 'outline' | 'destructive'
  size?: 'default' | 'sm' | 'lg'
}) {
  const [isPending, startTransition] = useTransition()
  const { toast } = useToast()
  return (
    <button
      type='button'
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
        ACTION_VARIANT_CLASSES[variant],
        ACTION_SIZE_CLASSES[size],
        'rounded-full',
        className
      )}
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          const res = await action()
          toast({
            variant: res.success ? 'default' : 'destructive',
            description: res.message,
          })
        })
      }
    >
      {isPending ? 'processing...' : caption}
    </button>
  )
}
