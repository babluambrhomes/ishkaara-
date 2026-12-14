'use client'

import { useId } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import { z } from 'zod'
import * as LabelPrimitive from '@radix-ui/react-label'
import * as SelectPrimitive from '@radix-ui/react-select'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'

import { useToast } from '@/hooks/use-toast'
import { updateUser } from '@/lib/actions/user.actions'
import { USER_ROLES } from '@/config/data'
import { IUser } from '@/lib/models/user.model'
import { cn } from '@/lib/utils'
import { UserUpdateSchema } from '@/lib/validator'

const UserEditForm = ({
  user,
  canChangeRole,
}: {
  user: IUser
  canChangeRole: boolean
}) => {
  const router = useRouter()
  const baseId = useId()

  const form = useForm<z.infer<typeof UserUpdateSchema>>({
    resolver: zodResolver(UserUpdateSchema),
    defaultValues: user,
  })

  const { toast } = useToast()
  async function onUserEditSubmit(values: z.infer<typeof UserUpdateSchema>) {
    try {
      const res = await updateUser({
        ...values,
        _id: user._id,
      })
      if (!res.success)
        return toast({
          variant: 'destructive',
          description: res.message,
        })

      toast({
        description: res.message,
      })
      form.reset()
      router.push(`/workspace/users`)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast({
        variant: 'destructive',
        description: error.message,
      })
    }
  }

  return (
    <FormProvider {...form}>
      <form
        method='post'
        onSubmit={form.handleSubmit(onUserEditSubmit)}
        className='space-y-8'
      >
        <div className='flex flex-col gap-5 md:flex-row'>
          <Controller
            control={form.control}
            name='name'
            render={({ field, fieldState }) => {
              const itemId = `${baseId}-name-form-item`
              const messageId = `${baseId}-name-form-item-message`
              return (
                <div className='space-y-2 w-full'>
                  <LabelPrimitive.Root
                    htmlFor={itemId}
                    className={cn(
                      'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                      fieldState.error && 'text-red-600'
                    )}
                  >
                    Name
                  </LabelPrimitive.Root>
                  <input
                    id={itemId}
                    aria-invalid={!!fieldState.error}
                    aria-describedby={fieldState.error ? messageId : undefined}
                    className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                    placeholder='Enter user name'
                    {...field}
                  />
                  {fieldState.error?.message && (
                    <p
                      id={messageId}
                      className='text-[0.8rem] font-medium text-red-600'
                    >
                      {String(fieldState.error.message)}
                    </p>
                  )}
                </div>
              )
            }}
          />
          <Controller
            control={form.control}
            name='email'
            render={({ field, fieldState }) => {
              const itemId = `${baseId}-email-form-item`
              const messageId = `${baseId}-email-form-item-message`
              return (
                <div className='space-y-2 w-full'>
                  <LabelPrimitive.Root
                    htmlFor={itemId}
                    className={cn(
                      'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                      fieldState.error && 'text-red-600'
                    )}
                  >
                    Email
                  </LabelPrimitive.Root>
                  <input
                    id={itemId}
                    aria-invalid={!!fieldState.error}
                    aria-describedby={fieldState.error ? messageId : undefined}
                    className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                    placeholder='Enter user email'
                    {...field}
                  />
                  {fieldState.error?.message && (
                    <p
                      id={messageId}
                      className='text-[0.8rem] font-medium text-red-600'
                    >
                      {String(fieldState.error.message)}
                    </p>
                  )}
                </div>
              )
            }}
          />
        </div>
        {canChangeRole && (
          <div>
            <Controller
              control={form.control}
              name='role'
              render={({ field, fieldState }) => {
                const itemId = `${baseId}-role-form-item`
                const messageId = `${baseId}-role-form-item-message`
                return (
                  <div className='space-y-2 space-x-2 items-center'>
                    <LabelPrimitive.Root
                      htmlFor={itemId}
                      className={cn(
                        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Role
                    </LabelPrimitive.Root>
                    <SelectPrimitive.Root
                      onValueChange={field.onChange}
                      value={field.value.toString()}
                    >
                      <SelectPrimitive.Trigger
                        id={itemId}
                        aria-invalid={!!fieldState.error}
                        aria-describedby={
                          fieldState.error ? messageId : undefined
                        }
                        className='flex h-9 w-full max-w-md items-center justify-between whitespace-nowrap rounded-md border border-main bg-transparent px-3 py-2 text-sm ring-offset-gray-light placeholder:text-main focus:outline-none focus:ring-1 focus:ring-main disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1'
                      >
                        <SelectPrimitive.Value placeholder='Select a role' />
                        <SelectPrimitive.Icon asChild>
                          <ChevronDown className='h-4 w-4 opacity-50' />
                        </SelectPrimitive.Icon>
                      </SelectPrimitive.Trigger>
                      <SelectPrimitive.Portal>
                        <SelectPrimitive.Content
                          position='popper'
                          className='relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-light text-main data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1'
                        >
                          <SelectPrimitive.ScrollUpButton className='flex cursor-default items-center justify-center py-1'>
                            <ChevronUp className='h-4 w-4' />
                          </SelectPrimitive.ScrollUpButton>
                          <SelectPrimitive.Viewport className='p-1 h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]'>
                            {USER_ROLES.map((role) => (
                              <SelectPrimitive.Item
                                key={role}
                                value={role}
                                className='relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-secondary focus:text-main data-[disabled]:pointer-events-none data-[disabled]:opacity-50'
                              >
                                <span className='absolute right-2 flex h-3.5 w-3.5 items-center justify-center'>
                                  <SelectPrimitive.ItemIndicator>
                                    <Check className='h-4 w-4' />
                                  </SelectPrimitive.ItemIndicator>
                                </span>
                                <SelectPrimitive.ItemText>
                                  {role}
                                </SelectPrimitive.ItemText>
                              </SelectPrimitive.Item>
                            ))}
                          </SelectPrimitive.Viewport>
                          <SelectPrimitive.ScrollDownButton className='flex cursor-default items-center justify-center py-1'>
                            <ChevronDown className='h-4 w-4' />
                          </SelectPrimitive.ScrollDownButton>
                        </SelectPrimitive.Content>
                      </SelectPrimitive.Portal>
                    </SelectPrimitive.Root>

                    {fieldState.error?.message && (
                      <p
                        id={messageId}
                        className='text-[0.8rem] font-medium text-red-600'
                      >
                        {String(fieldState.error.message)}
                      </p>
                    )}
                  </div>
                )
              }}
            />
          </div>
        )}
        <div className='flex-between'>
          <button
            type='submit'
            disabled={form.formState.isSubmitting}
            className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-10 px-5 py-2'
          >
            {form.formState.isSubmitting ? 'Submitting...' : `Update User `}
          </button>
          <button
            type='button'
            onClick={() => router.push(`/workspace/users`)}
            className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 px-5 py-2'
          >
            Back
          </button>
        </div>
      </form>
    </FormProvider>
  )
}

export default UserEditForm
