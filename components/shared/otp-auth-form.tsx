'use client'
import { useId, useState } from 'react'
import Link from 'next/link'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import { isRedirectError } from 'next/dist/client/components/redirect-error'

import useSettingStore from '@/hooks/use-setting-store'
import { toast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import { IUserOtpSend, IUserSignIn } from '@/types'
import { UserOtpSendSchema, UserSignInSchema } from '@/lib/validator'
import { sendOtp, signInWithOtp } from '@/lib/actions/user.actions'

const otpInputClass =
  'flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
const otpButtonClass =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-10 px-5 py-2'

function TermsNotice() {
  const {
    setting: { site },
  } = useSettingStore()
  return (
    <div className='text-sm'>
      By signing in, you agree to {site.name}&apos;s{' '}
      <Link className='underline hover:text-main' href='/terms-and-conditions'>
        Conditions of Use </Link>
      and {'  '}
      <Link className='underline hover:text-main' href='/privacy-policy'>
        Privacy Notice
      </Link>
    </div>
  )
}

function PhoneStep({ onSubmitted }: { onSubmitted: (phone: string, otp: string) => void }) {
  const phoneId = useId()
  const form = useForm<IUserOtpSend>({
    resolver: zodResolver(UserOtpSendSchema),
    defaultValues: {
      phone: '',
    },
  })

  const { handleSubmit, control } = form

  const onPhoneSubmit = async (data: IUserOtpSend) => {
    try {
      const res = await sendOtp({ phone: data.phone })

      if (!res.success) {
        toast({
          title: 'Error',
          description: res.error,
          variant: 'destructive',
        })
        return
      }

      toast({
        title: 'OTP sent',
        description: 'Use the OTP to continue.',
      })
      onSubmitted(data.phone, res.otp)
    } catch (error) {
      if (isRedirectError(error)) throw error
      toast({
        title: 'Error',
        description: 'Something went wrong',
        variant: 'destructive',
      })
    }
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onPhoneSubmit)}>
        <div className='space-y-6'>
          <Controller
            control={control}
            name='phone'
            render={({ field, fieldState }) => (
              <div className='space-y-2 w-full'>
                <label
                  htmlFor={`${phoneId}-form-item`}
                  className={cn(
                    'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                    fieldState.error && 'text-red-600'
                  )}
                >
                  Phone Number
                </label>
                <input
                  id={`${phoneId}-form-item`}
                  type='tel'
                  placeholder='Enter phone number'
                  aria-invalid={!!fieldState.error}
                  className={otpInputClass}
                  {...field}
                />
                {fieldState.error?.message && (
                  <p className='text-[0.8rem] font-medium text-red-600'>
                    {fieldState.error.message}
                  </p>
                )}
              </div>
            )}
          />
          <div>
            <button type='submit' className={otpButtonClass}>
              Send OTP
            </button>
          </div>
          <TermsNotice />
        </div>
      </form>
    </FormProvider>
  )
}

function OtpStep({
  phone,
  sentOtp,
  callbackUrl,
  onResend,
}: {
  phone: string
  sentOtp: string
  callbackUrl: string
  onResend: () => void
}) {
  const otpId = useId()
  const form = useForm<IUserSignIn>({
    resolver: zodResolver(UserSignInSchema),
    defaultValues: {
      phone,
      otp: '',
    },
  })

  const { handleSubmit, control } = form

  const onOtpSubmit = async (data: IUserSignIn) => {
    try {
      await signInWithOtp({ phone: data.phone, otp: data.otp })
      window.location.href = callbackUrl
    } catch (error) {
      if (isRedirectError(error)) throw error
      toast({
        title: 'Error',
        description: 'Invalid or expired OTP',
        variant: 'destructive',
      })
    }
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onOtpSubmit)}>
        <div className='space-y-6'>
          <div className='rounded-md border border-dashed border-main/40 bg-main/5 px-4 py-3 text-sm'>
            <p className='font-medium'>Verification code sent to {phone}</p>
            <p className='mt-1 text-main'>
              Demo OTP: <span className='font-semibold'>{sentOtp}</span>
            </p>
          </div>
          <Controller
            control={control}
            name='otp'
            render={({ field, fieldState }) => (
              <div className='space-y-2 w-full'>
                <label
                  htmlFor={`${otpId}-form-item`}
                  className={cn(
                    'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                    fieldState.error && 'text-red-600'
                  )}
                >
                  OTP
                </label>
                <input
                  id={`${otpId}-form-item`}
                  inputMode='numeric'
                  maxLength={6}
                  placeholder='Enter 6 digit OTP'
                  aria-invalid={!!fieldState.error}
                  className={otpInputClass}
                  {...field}
                />
                {fieldState.error?.message && (
                  <p className='text-[0.8rem] font-medium text-red-600'>
                    {fieldState.error.message}
                  </p>
                )}
              </div>
            )}
          />
          <div>
            <button type='submit' className={otpButtonClass}>
              Verify &amp; Sign In
            </button>
          </div>
          <div className='text-sm'>
            Didn&apos;t receive it?{' '}
            <button type='button' className='link' onClick={onResend}>
              Resend OTP
            </button>
          </div>
        </div>
      </form>
    </FormProvider>
  )
}

export default function OtpAuthForm({ callbackUrl }: { callbackUrl: string }) {
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [phone, setPhone] = useState('')
  const [sentOtp, setSentOtp] = useState('')

  if (step === 'otp') {
    return (
      <OtpStep
        phone={phone}
        sentOtp={sentOtp}
        callbackUrl={callbackUrl}
        onResend={() => setStep('phone')}
      />
    )
  }

  return (
    <PhoneStep
      onSubmitted={(p, otp) => {
        setPhone(p)
        setSentOtp(otp)
        setStep('otp')
      }}
    />
  )
}