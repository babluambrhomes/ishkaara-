'use client'
import React, { Suspense } from 'react'
import * as ToastPrimitives from '@radix-ui/react-toast'
import { X } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import AppInitializer from './app-initializer'
import GlobalLoading from './global-loading'
import GoogleAnalytics from './google-analytics'
import TawkChat from './tawk-chat'
import { ClientSetting } from '@/types'
import { usePathname } from 'next/navigation'


export default function ClientProviders({
  setting,
  user,
  children,
}: {
  setting: ClientSetting
  user?: { name?: string | null; email?: string | null; phone?: string | null }
  children: React.ReactNode
}) {
  const { toasts } = useToast()

  const pathname = usePathname()


  return (
    <AppInitializer setting={setting}>
      <Suspense fallback={null}>
        <GlobalLoading />
      </Suspense>

      <GoogleAnalytics />

{user && !pathname.startsWith('/workspace') && (
  <TawkChat user={user} />
)}
      
      <div>{children}</div>
  

      <ToastPrimitives.Provider>
        {toasts.map(function ({ id, title, description, action, variant, ...props }) {
          return (
            <ToastPrimitives.Root
              key={id}
              className={cn(
                'group pointer-events-auto relative flex w-full items-center justify-between space-x-2 overflow-hidden rounded-md border p-4 pr-6 transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full',
                variant === 'destructive'
                  ? 'destructive group border-red-600 bg-red-600 text-light'
                  : 'border bg-gray-light text-main'
              )}
              {...props}
            >
              <div className='grid gap-1'>
                {title && (
                  <ToastPrimitives.Title className='text-sm font-semibold [&+div]:text-xs'>
                    {title}
                  </ToastPrimitives.Title>
                )}
                {description && (
                  <ToastPrimitives.Description className='text-sm opacity-90'>
                    {description}
                  </ToastPrimitives.Description>
                )}
              </div>
              {action}
              <ToastPrimitives.Close
                className='absolute right-1 top-1 rounded-md p-1 text-main/50 opacity-0 transition-opacity hover:text-main focus:opacity-100 focus:outline-none focus:ring-1 group-hover:opacity-100 group-[.destructive]:text-red-300 group-[.destructive]:hover:text-red-50 group-[.destructive]:focus:ring-red-400 group-[.destructive]:focus:ring-offset-red-600'
                toast-close=''
              >
                <X className='h-4 w-4' />
              </ToastPrimitives.Close>
            </ToastPrimitives.Root>
          )
        })}
        <ToastPrimitives.Viewport className='fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]' />
      </ToastPrimitives.Provider>
    </AppInitializer>
  )
}
