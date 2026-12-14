'use client'

import { Send } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import { cn } from '@/lib/utils'

const NewsletterFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .max(100, 'Email must be at most 100 characters')
    .email('Please enter a valid email address'),
})

type NewsletterFormValues = z.infer<typeof NewsletterFormSchema>

export default function NewsletterForm() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>(
    'idle'
  )
  const [message, setMessage] = useState('')

  const form = useForm<NewsletterFormValues>({
    resolver: zodResolver(NewsletterFormSchema),
    defaultValues: {
      email: '',
    },
  })

  const {
    handleSubmit,
    register,
    formState: { isSubmitting, errors },
    reset,
  } = form

  const onSubmit = async (values: NewsletterFormValues) => {
    setStatus('loading')
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: values.email }),
      })
      const data = await res.json()
      setStatus(res.ok ? 'success' : 'error')
      setMessage(data.message || 'Something went wrong. Please try again.')
      if (res.ok) {
        reset()
      }
    } catch {
      setStatus('error')
      setMessage('Something went wrong. Please try again.')
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className='flex w-full max-w-md flex-col gap-3'
    >
      <div className='flex items-stretch gap-2'>
        <input
          type='email'
          placeholder='Enter your email'
          aria-label='Email address'
          maxLength={100}
          className='flex w-full border px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-11 flex-1 rounded-full border-light/20 bg-light/95 text-dark placeholder:text-dark/40 focus-visible:ring-oranges/60'
          {...register('email')}
        />
        <button
          type='submit'
          disabled={isSubmitting || status === 'loading'}
          className='inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main py-2 h-11 rounded-full px-6'
        >
          <Send className='h-4 w-4' />
          {isSubmitting || status === 'loading'
            ? 'Subscribing…'
            : 'Subscribe'}
        </button>
      </div>
      {errors.email && (
        <p className='text-sm font-medium text-rose-300'>
          {errors.email.message}
        </p>
      )}
      {message && (
        <p
          className={cn(
            'text-sm',
            status === 'success' ? 'text-emerald-300' : 'text-rose-300'
          )}
        >
          {message}
        </p>
      )}
    </form>
  )
}