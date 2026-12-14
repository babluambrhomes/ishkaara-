'use client'
import { useState, useTransition } from 'react'
import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog'

import { useToast } from '@/hooks/use-toast'

export default function DeleteDialog({
  id,
  action,
  callbackAction,
}: {
  id: string
  action: (id: string) => Promise<{ success: boolean; message: string }>
  callbackAction?: () => void
}) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const { toast } = useToast()
  return (
    <AlertDialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <AlertDialogPrimitive.Trigger asChild>
        <button
          type='button'
          className='inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-8 rounded-lg px-3 text-xs'
        >
          Delete
        </button>
      </AlertDialogPrimitive.Trigger>
      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Overlay className='fixed inset-0 z-50 bg-dark/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0' />
        <AlertDialogPrimitive.Content className='fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-gray-light p-6 duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg'>
          <div className='flex flex-col space-y-2 text-center sm:text-left'>
            <AlertDialogPrimitive.Title className='text-lg font-semibold'>
              Are you absolutely sure?
            </AlertDialogPrimitive.Title>
            <AlertDialogPrimitive.Description className='text-sm text-main'>
              This action cannot be undone.
            </AlertDialogPrimitive.Description>
          </div>
          <div className='flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2'>
            <AlertDialogPrimitive.Cancel className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 px-5 py-2 mt-2 sm:mt-0'>
              Cancel
            </AlertDialogPrimitive.Cancel>

            <button
              type='button'
              className='inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-red-600 text-light hover:bg-red-600/90 active:scale-[0.98] h-8 rounded-lg px-3 text-xs'
              disabled={isPending}
              onClick={() =>
                startTransition(async () => {
                  const res = await action(id)
                  if (!res.success) {
                    toast({
                      variant: 'destructive',
                      description: res.message,
                    })
                  } else {
                    setOpen(false)
                    toast({
                      description: res.message,
                    })
                    if (callbackAction) callbackAction()
                  }
                })
              }
            >
              {isPending ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </AlertDialogPrimitive.Content>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  )
}
