'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import {
  initiateGoogleAttach,
  sendPhoneVerificationOtp,
  updateProfile,
  verifyPhoneLink,
} from '@/lib/actions/user.actions'
import { ImageUpload } from '@/components/shared/image-upload'
import { UserProfileUpdateSchema } from '@/lib/validator'
import { BadgeCheck, Mail, ShieldX, Smartphone } from 'lucide-react'

type AddPhoneStepValues = {
  phone: string
}

type AddOtpStepValues = {
  otp: string
}

function AddPhoneFlow() {
  const router = useRouter()
  const { toast } = useToast()
  const { update } = useSession()
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [sentOtp, setSentOtp] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const phoneForm = useForm<AddPhoneStepValues>({
    defaultValues: { phone: '' },
  })

  const otpForm = useForm<AddOtpStepValues>({
    defaultValues: { otp: '' },
  })

  const sendOtp = async (data: AddPhoneStepValues) => {
    const trimmed = data.phone.trim()
    if (!trimmed) {
      toast({
        title: 'Error',
        description: 'Please enter a phone number',
        variant: 'destructive',
      })
      return
    }
    setSubmitting(true)
    const res = await sendPhoneVerificationOtp(trimmed)
    setSubmitting(false)
    if (!res.success) {
      toast({ title: 'Error', description: res.message, variant: 'destructive' })
      return
    }
    setSentOtp(res.otp || '')
    setStep('otp')
    toast({ title: 'OTP sent', description: 'Use the OTP to verify your phone.' })
  }

  const verify = async (data: AddOtpStepValues) => {
    if (data.otp.length !== 6) {
      toast({
        title: 'Error',
        description: 'Enter the 6 digit OTP',
        variant: 'destructive',
      })
      return
    }
    const currentPhone = phoneForm.getValues('phone').trim()
    setSubmitting(true)
    const res = await verifyPhoneLink({ phone: currentPhone, otp: data.otp })
    setSubmitting(false)
    if (!res.success) {
      toast({ title: 'Error', description: res.message, variant: 'destructive' })
      return
    }
    await update({ phone: currentPhone, phoneVerified: true })
    toast({ description: res.message })
    router.refresh()
  }

  return (
    <div className='rounded-2xl border border-oranges/30 bg-gradient-to-br from-gray-light via-gray-light to-secondary p-4 sm:p-5'>
      <div className='flex items-center gap-2'>
        <Smartphone className='h-4 w-4 text-oranges' />
        <p className='text-sm font-bold text-main'>
          Add phone number
        </p>
      </div>
      <p className='mt-1 text-xs text-main'>
        Link and verify your mobile number to secure your account.
      </p>

      <div className='mt-4 space-y-3'>
        {step === 'phone' ? (
          <form onSubmit={phoneForm.handleSubmit(sendOtp)} className='space-y-3'>
            <input
              type='tel'
              inputMode='tel'
              placeholder='Enter phone number'
              className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
              {...phoneForm.register('phone')}
            />
            <button
              type='submit'
              disabled={submitting}
              className={cn(
                'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main',
                'h-10 px-5 py-2',
                'h-10 rounded-full px-6'
              )}
            >
              {submitting ? 'Sending...' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={otpForm.handleSubmit(verify)} className='space-y-3'>
            <div className='rounded-md border border-dashed border-main/40 bg-main/5 px-4 py-3 text-sm'>
              <p className='font-medium'>Verification code sent to {phoneForm.watch('phone')}</p>
              <p className='mt-1 text-main'>
                Demo OTP: <span className='font-semibold'>{sentOtp}</span>
              </p>
            </div>
            <input
              inputMode='numeric'
              maxLength={6}
              placeholder='Enter 6 digit OTP'
              className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
              {...otpForm.register('otp')}
            />
            <div className='flex flex-wrap items-center gap-3'>
              <button
                type='submit'
                disabled={submitting}
                className={cn(
                  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                  'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main',
                  'h-10 px-5 py-2',
                  'h-10 rounded-full px-6'
                )}
              >
                {submitting ? 'Verifying...' : 'Verify & Link'}
              </button>
              <button
                type='button'
                className='text-sm font-medium text-main hover:underline'
                onClick={() => setStep('phone')}
              >
                Change number
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default function ProfileForm({
  name,
  profile,
  email,
  emailVerified,
  phone,
  phoneVerified,
  attachError,
}: {
  name: string
  profile: string
  email: string
  emailVerified: boolean
  phone: string
  phoneVerified: boolean
  attachError: string | null
}) {
  const router = useRouter()
  const { toast } = useToast()
  const { update } = useSession()
  const [profileImage, setProfileImage] = useState(profile || '')

  const form = useForm<z.infer<typeof UserProfileUpdateSchema>>({
    resolver: zodResolver(UserProfileUpdateSchema.pick({ name: true })),
    defaultValues: {
      name: name || '',
    },
  })

  const onProfileSubmit = async (values: z.infer<typeof UserProfileUpdateSchema>) => {
    const res = await updateProfile({ name: values.name, profile: profileImage })
    if (!res.success) {
      toast({ variant: 'destructive', description: res.message })
      return
    }
    await update({ name: values.name })
    toast({ description: res.message })
    router.refresh()
  }

  const needsPhone = !phone || !phoneVerified
  const needsEmailLink = phoneVerified && !email

  return (
    <div className='space-y-6'>
      {attachError && (
        <div className='rounded-2xl border border-red-600/30 bg-red-600/10 px-4 py-3 text-sm font-medium text-red-600'>
          {attachError}
        </div>
      )}

      <div className={cn(' text-main ', 'rounded-3xl border-main/60 bg-light ')}>
        <div className='flex flex-col space-y-1.5 p-6'>
          <div className={cn('font-semibold leading-none tracking-tight', 'text-lg tracking-tight')}>
            Edit Profile
          </div>
          <div className='text-sm text-main'>Update your personal information</div>
        </div>
        <div className='p-2 sm:p-6 pt-0'>
          <FormProvider {...form}>
            <form
              method='post'
              onSubmit={form.handleSubmit(onProfileSubmit)}
              className='space-y-4'
            >
              <div className='space-y-2'>
                <p className='text-sm font-medium'>Profile photo</p>
                <ImageUpload
                  value={profileImage}
                  onChange={setProfileImage}
                  entity='user'
                  label='Upload photo'
                />
              </div>
              <Controller
                control={form.control}
                name='name'
                render={({ field, fieldState }) => (
                  <div className='space-y-2'>
                    <label
                      htmlFor='profile-name'
                      className={cn(
                        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Full Name
                    </label>
                    <input
                      id='profile-name'
                      placeholder='Your name'
                      aria-invalid={!!fieldState.error}
                      className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                      {...field}
                    />
                    {fieldState.error?.message && (
                      <p className='text-[0.8rem] font-medium text-red-600'>
                        {String(fieldState.error.message)}
                      </p>
                    )}
                  </div>
                )}
              />
              <div className='flex flex-wrap gap-3 pt-2'>
                <button
                  type='submit'
                  disabled={form.formState.isSubmitting}
                  className={cn(
                    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                    'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main',
                    'h-10 px-5 py-2',
                    'h-10 rounded-full px-6'
                  )}
                >
                  {form.formState.isSubmitting ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type='button'
                  className={cn(
                    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                    'border border-main bg-gray-light hover:bg-secondary hover:text-main',
                    'h-10 px-5 py-2',
                    'h-10 rounded-full px-6'
                  )}
                  onClick={() => router.back()}
                >
                  Cancel
                </button>
              </div>
            </form>
          </FormProvider>
        </div>
      </div>

      <div className={cn(' text-main ', 'rounded-3xl border-main/60 bg-light ')}>
        <div className={cn('p-2 sm:p-6 pt-0', 'space-y-5 p-6')}>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <div className='flex items-center gap-3'>
              <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-circle bg-main/5 text-main'>
                <Mail className='h-4 w-4' />
              </span>
              <div>
                <p className='text-xs font-semibold uppercase tracking-wide text-main'>
                  Email
                </p>
                <p className='mt-0.5 text-sm font-semibold text-main'>
                  {email || 'No email linked'}
                </p>
              </div>
            </div>
            {email ? (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  emailVerified
                    ? 'bg-emerald-500/10 text-emerald-600'
                    : 'bg-amber-500/10 text-amber-600'
                }`}
              >
                {emailVerified ? (
                  <BadgeCheck className='h-3.5 w-3.5' />
                ) : (
                  <ShieldX className='h-3.5 w-3.5' />
                )}
                {emailVerified ? 'Verified' : 'Not verified'}
              </span>
            ) : (
              <span className='rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-main'>
                Not linked
              </span>
            )}
          </div>

          {needsEmailLink && (
            <form action={initiateGoogleAttach}>
              <div className='rounded-2xl border border-oranges/30 bg-gradient-to-br from-gray-light via-gray-light to-secondary p-4 sm:p-5'>
                <p className='text-sm font-bold text-main'>
                  Verify email with Google
                </p>
                <p className='mt-1 text-xs text-main'>
                  Connect your Google account to add and verify your email.
                </p>
                <button
                  type='submit'
                  className={cn(
                    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                    'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main',
                    'h-10 px-5 py-2',
                    'mt-3 h-10 rounded-full px-5'
                  )}
                >
                  Connect Google
                </button>
              </div>
            </form>
          )}

          <div className='flex flex-wrap items-center justify-between gap-3 border-t border-main/60 pt-5'>
            <div className='flex items-center gap-3'>
              <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-circle bg-main/5 text-main'>
                <Smartphone className='h-4 w-4' />
              </span>
              <div>
                <p className='text-xs font-semibold uppercase tracking-wide text-main'>
                  Account mobile number
                </p>
                <p className='mt-0.5 text-sm font-semibold text-main'>
                  {phone || 'No phone linked'}
                </p>
              </div>
            </div>
            {phoneVerified ? (
              <span className='inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-600'>
                <BadgeCheck className='h-3.5 w-3.5' />
                Verified
              </span>
            ) : (
              <span className='inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-600'>
                <ShieldX className='h-3.5 w-3.5' />
                Not verified
              </span>
            )}
          </div>

          {needsPhone && <AddPhoneFlow />}
        </div>
      </div>
    </div>
  )
}
