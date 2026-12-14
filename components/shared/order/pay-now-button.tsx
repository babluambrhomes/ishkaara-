'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { CreditCard, Loader2 } from 'lucide-react'

import { useToast } from '@/hooks/use-toast'
import useSettingStore from '@/hooks/use-setting-store'
import { startRazorpayCheckout } from '@/lib/razorpay-client'
import { cn } from '@/lib/utils'

export default function PayNowButton({
  orderId,
  prefill,
  label = 'Pay Now',
  className,
  successRedirect,
  failureRedirect,
}: {
  orderId: string
  prefill?: { name?: string; email?: string; contact?: string }
  label?: string
  className?: string
  successRedirect?: string
  failureRedirect?: string
}) {
  const router = useRouter()
  const { toast } = useToast()
  const {
    setting: { site },
  } = useSettingStore()
  const [isPaying, setIsPaying] = useState(false)

  const handlePay = async () => {
    setIsPaying(true)
    await startRazorpayCheckout({
      orderId,
      siteName: site?.name || 'Lemon Fashion',
      description: `Order #${orderId}`,
      prefill,
      onSuccess: () => {
        setIsPaying(false)
        if (successRedirect) router.push(successRedirect)
        else router.refresh()
      },
      onFailure: (reason) => {
        setIsPaying(false)
        toast({ description: reason, variant: 'destructive' })
        if (failureRedirect) router.push(failureRedirect)
      },
    })
  }

  return (
    <button
      onClick={handlePay}
      disabled={isPaying}
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-10 px-5 py-2',
        className
      )}
    >
      {isPaying ? (
        <Loader2 className='h-4 w-4 animate-spin' />
      ) : (
        <CreditCard className='h-4 w-4' />
      )}
      {isPaying ? 'Processing…' : label}
    </button>
  )
}
