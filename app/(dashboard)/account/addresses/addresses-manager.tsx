'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog'
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import * as SelectPrimitive from '@radix-ui/react-select'
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import {
  deleteAddress,
  saveAddress,
  setDefaultAddress,
} from '@/lib/actions/address.actions'
import { AddressInputSchema } from '@/lib/validator'
import { IAddressWithId } from '@/types'
import {
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Home,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react'

type AddressFormValues = z.infer<typeof AddressInputSchema>

const LABELS = {
  Home: { label: 'Home', icon: Home },
  Office: { label: 'Office', icon: Briefcase },
  Other: { label: 'Other', icon: MapPin },
} as const

function LabelIcon({ label, className }: { label: string; className?: string }) {
  const Icon = LABELS[label as keyof typeof LABELS]?.icon || MapPin
  return <Icon className={className} />
}

function AddressForm({
  editing,
  defaultPhone,
  onDone,
}: {
  editing: IAddressWithId | null
  defaultPhone: string
  onDone: () => void
}) {
  const router = useRouter()
  const { toast } = useToast()
  const [submitting, setSubmitting] = useState(false)

  const form = useForm<AddressFormValues>({
    resolver: zodResolver(AddressInputSchema),
    defaultValues: editing
      ? {
          _id: editing._id,
          label: editing.label,
          fullName: editing.fullName,
          street: editing.street,
          city: editing.city,
          province: editing.province,
          postalCode: editing.postalCode,
          phone: editing.phone,
          country: editing.country || 'India',
          isDefault: editing.isDefault,
        }
      : {
          label: 'Home',
          fullName: '',
          street: '',
          city: '',
          province: '',
          postalCode: '',
          phone: defaultPhone,
          country: 'India',
          isDefault: false,
        },
  })

  const onAddressSubmit = async (values: AddressFormValues) => {
    setSubmitting(true)
    const res = await saveAddress(values)
    setSubmitting(false)
    if (!res.success) {
      toast({ title: 'Error', description: res.message, variant: 'destructive' })
      return
    }
    toast({ description: res.message })
    form.reset()
    onDone()
    router.refresh()
  }

  return (
    <div className={cn(' text-main ', 'mb-6 overflow-hidden rounded-3xl border-oranges/30 bg-light ')}>
      <div className={cn('p-2 sm:p-6 pt-0', 'p-5 sm:p-6')}>
        <div className='mb-5 flex items-center justify-between gap-3'>
          <div className='flex items-center gap-2'>
            <span className='flex h-9 w-9 items-center justify-center  bg-gradient-to-br from-main to-oranges text-light '>
              <MapPin className='h-5 w-5' />
            </span>
            <h3 className='text-lg font-bold tracking-tight'>
              {editing ? 'Edit Address' : 'Add New Address'}
            </h3>
          </div>
          <button
            type='button'
            onClick={onDone}
            aria-label='Close form'
            className={cn(
              'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
              'hover:bg-secondary hover:text-main',
              'h-10 w-10'
            )}
          >
            <X className='h-5 w-5' />
          </button>
        </div>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onAddressSubmit)} className='space-y-5'>
            <div className='grid gap-4 sm:grid-cols-2'>
              <Controller
                control={form.control}
                name='label'
                render={({ field, fieldState }) => (
                  <div className='space-y-2'>
                    <label
                      htmlFor='address-label'
                      className={cn(
                        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Label
                    </label>
                    <SelectPrimitive.Root onValueChange={field.onChange} value={field.value}>
                      <SelectPrimitive.Trigger
                        id='address-label'
                        aria-invalid={!!fieldState.error}
                        className='flex h-9 w-full max-w-md items-center justify-between whitespace-nowrap rounded-md border border-main bg-transparent px-3 py-2 text-sm  ring-offset-gray-light placeholder:text-main focus:outline-none focus:ring-1 focus:ring-main disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1'
                      >
                        <SelectPrimitive.Value placeholder='Select label' />
                        <SelectPrimitive.Icon asChild>
                          <ChevronDown className='h-4 w-4 opacity-50' />
                        </SelectPrimitive.Icon>
                      </SelectPrimitive.Trigger>
                      <SelectPrimitive.Portal>
                        <SelectPrimitive.Content
                          className='relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-light text-main  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1'
                          position='popper'
                        >
                          <SelectPrimitive.ScrollUpButton className='flex cursor-default items-center justify-center py-1'>
                            <ChevronUp className='h-4 w-4' />
                          </SelectPrimitive.ScrollUpButton>
                          <SelectPrimitive.Viewport className='p-1 h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]'>
                            {(['Home', 'Office', 'Other'] as const).map((opt) => (
                              <SelectPrimitive.Item
                                key={opt}
                                value={opt}
                                className='relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-secondary focus:text-main data-[disabled]:pointer-events-none data-[disabled]:opacity-50'
                              >
                                <span className='absolute right-2 flex h-3.5 w-3.5 items-center justify-center'>
                                  <SelectPrimitive.ItemIndicator>
                                    <Check className='h-4 w-4' />
                                  </SelectPrimitive.ItemIndicator>
                                </span>
                                <SelectPrimitive.ItemText>{opt}</SelectPrimitive.ItemText>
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
                      <p className='text-[0.8rem] font-medium text-red-600'>
                        {String(fieldState.error.message)}
                      </p>
                    )}
                  </div>
                )}
              />
              <Controller
                control={form.control}
                name='fullName'
                render={({ field, fieldState }) => (
                  <div className='space-y-2'>
                    <label
                      htmlFor='address-fullName'
                      className={cn(
                        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Full name
                    </label>
                    <input
                      id='address-fullName'
                      placeholder='Recipient name'
                      maxLength={50}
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
            </div>

            <Controller
              control={form.control}
              name='street'
              render={({ field, fieldState }) => (
                <div className='space-y-2'>
                  <label
                    htmlFor='address-street'
                    className={cn(
                      'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                      fieldState.error && 'text-red-600'
                    )}
                  >
                    Street address
                  </label>
                  <textarea
                    id='address-street'
                    placeholder='House no, building, street, area'
                    className={cn(
                      'flex min-h-[60px] w-full rounded-md border border-main bg-transparent px-3 py-2 text-base placeholder:text-main focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-main disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
                      'resize-none'
                    )}
                    rows={2}
                    maxLength={200}
                    aria-invalid={!!fieldState.error}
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

            <div className='grid gap-4 sm:grid-cols-2'>
              <Controller
                control={form.control}
                name='city'
                render={({ field, fieldState }) => (
                  <div className='space-y-2'>
                    <label
                      htmlFor='address-city'
                      className={cn(
                        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      City
                    </label>
                    <input
                      id='address-city'
                      placeholder='City'
                      maxLength={60}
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
              <Controller
                control={form.control}
                name='province'
                render={({ field, fieldState }) => (
                  <div className='space-y-2'>
                    <label
                      htmlFor='address-province'
                      className={cn(
                        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      State / Province
                    </label>
                    <input
                      id='address-province'
                      placeholder='State'
                      maxLength={60}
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
            </div>

            <div className='grid gap-4 sm:grid-cols-3'>
              <Controller
                control={form.control}
                name='postalCode'
                render={({ field, fieldState }) => (
                  <div className='space-y-2'>
                    <label
                      htmlFor='address-postalCode'
                      className={cn(
                        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Postal code
                    </label>
                    <input
                      id='address-postalCode'
                      placeholder='PIN code'
                      inputMode='numeric'
                      maxLength={10}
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
              <Controller
                control={form.control}
                name='country'
                render={({ field, fieldState }) => (
                  <div className='space-y-2'>
                    <label
                      htmlFor='address-country'
                      className={cn(
                        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Country
                    </label>
                    <input
                      id='address-country'
                      placeholder='Country'
                      maxLength={60}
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
              <Controller
                control={form.control}
                name='phone'
                render={({ field, fieldState }) => (
                  <div className='space-y-2'>
                    <label
                      htmlFor='address-phone'
                      className={cn(
                        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Phone
                    </label>
                    <input
                      id='address-phone'
                      type='tel'
                      inputMode='tel'
                      placeholder='Phone number'
                      maxLength={20}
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
            </div>

            <Controller
              control={form.control}
              name='isDefault'
              render={({ field, fieldState }) => (
                <div className='flex flex-row items-center gap-2 space-y-0'>
                  <CheckboxPrimitive.Root
                    id='address-isDefault'
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className='peer h-4 w-4 shrink-0 rounded-sm border border-main  focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-main disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-main data-[state=checked]:text-light'
                  >
                    <CheckboxPrimitive.Indicator className='flex items-center justify-center text-current'>
                      <Check className='h-4 w-4' />
                    </CheckboxPrimitive.Indicator>
                  </CheckboxPrimitive.Root>
                  <label
                    htmlFor='address-isDefault'
                    className={cn(
                      'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                      fieldState.error && 'text-red-600',
                      'cursor-pointer font-normal'
                    )}
                  >
                    Set as default address
                  </label>
                  {fieldState.error?.message && (
                    <p className='text-[0.8rem] font-medium text-red-600'>
                      {String(fieldState.error.message)}
                    </p>
                  )}
                </div>
              )}
            />

            <div className='flex flex-wrap justify-end gap-3'>
              <button
                type='button'
                onClick={onDone}
                className={cn(
                  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                  'border border-main bg-gray-light hover:bg-secondary hover:text-main',
                  'h-10 px-5 py-2',
                  'h-10 rounded-full px-5'
                )}
              >
                Cancel
              </button>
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
                {submitting && <Loader2 className='h-4 w-4 animate-spin' />}
                {submitting
                  ? 'Saving...'
                  : editing
                    ? 'Update Address'
                    : 'Save Address'}
              </button>
            </div>
          </form>
        </FormProvider>
      </div>
    </div>
  )
}

function ConfirmDeleteAddress({
  onConfirmed,
}: {
  onConfirmed: () => void
}) {
  const confirm = () => {
    onConfirmed()
  }
  return (
    <AlertDialogPrimitive.Root>
      <AlertDialogPrimitive.Trigger asChild>
        <button
          type='button'
          className={cn(
            'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
            'hover:bg-secondary hover:text-main',
            'h-8 rounded-lg px-3 text-xs',
            'h-9 rounded-full text-red-600 hover:bg-red-600/10 hover:text-red-600'
          )}
        >
          <Trash2 className='h-4 w-4' />
          Delete
        </button>
      </AlertDialogPrimitive.Trigger>
      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Overlay className='fixed inset-0 z-50 bg-dark/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0' />
        <AlertDialogPrimitive.Content className='fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-gray-light p-6  duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg'>
          <div className='flex flex-col space-y-2 text-center sm:text-left'>
            <AlertDialogPrimitive.Title className='text-lg font-semibold'>
              Delete this address?
            </AlertDialogPrimitive.Title>
            <AlertDialogPrimitive.Description className='text-sm text-main'>
              Both the shipping address and this entry will be removed. This
              action cannot be undone.
            </AlertDialogPrimitive.Description>
          </div>
          <div className='flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2'>
            <AlertDialogPrimitive.Cancel
              className={cn(
                'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                'border border-main bg-gray-light hover:bg-secondary hover:text-main',
                'h-10 px-5 py-2',
                'mt-2 sm:mt-0'
              )}
            >
              Cancel
            </AlertDialogPrimitive.Cancel>
            <AlertDialogPrimitive.Action
              onClick={confirm}
              className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-10 px-5 py-2'
            >
              Delete
            </AlertDialogPrimitive.Action>
          </div>
        </AlertDialogPrimitive.Content>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  )
}

export default function AddressesManager({
  addresses: initialAddresses,
  defaultPhone,
}: {
  addresses: IAddressWithId[]
  defaultPhone: string
}) {
  const router = useRouter()
  const { toast } = useToast()
  const [addresses, setAddresses] = useState(initialAddresses)
  const [editing, setEditing] = useState<IAddressWithId | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [settingDefault, setSettingDefault] = useState<string | null>(null)

  useEffect(() => {
    setAddresses(initialAddresses)
  }, [initialAddresses])

  const openAdd = () => {
    setEditing(null)
    setShowForm(true)
  }

  const openEdit = (address: IAddressWithId) => {
    setEditing(address)
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditing(null)
  }

  const handleSetDefault = async (id: string) => {
    setSettingDefault(id)
    const res = await setDefaultAddress(id)
    setSettingDefault(null)
    if (!res.success) {
      toast({ title: 'Error', description: res.message, variant: 'destructive' })
      return
    }
    toast({ description: res.message })
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a._id === id }))
    )
    router.refresh()
  }

  const handleDelete = async (id: string) => {
    const res = await deleteAddress(id)
    if (!res.success) {
      toast({ title: 'Error', description: res.message, variant: 'destructive' })
      return
    }
    toast({ description: res.message })
    setAddresses((prev) => {
      const next = prev.filter((a) => a._id !== id)
      return next.length === 0 || next.some((a) => a.isDefault)
        ? next
        : [{ ...next[0], isDefault: true }, ...next.slice(1)]
    })
    router.refresh()
  }

  if (showForm) {
    return (
      <AddressForm
        editing={editing}
        defaultPhone={defaultPhone}
        onDone={closeForm}
      />
    )
  }

  return (
    <div>
      {addresses.length === 0 ? (
        <div className='flex flex-col items-center justify-center rounded-3xl border border-dashed border-main bg-light px-6 py-16 text-center '>
          <span className='flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-main to-oranges text-light '>
            <MapPin className='h-8 w-8' />
          </span>
          <h3 className='mt-5 text-xl font-bold tracking-tight'>
            No saved addresses yet
          </h3>
          <p className='mt-1.5 max-w-md text-sm leading-6 text-main'>
            Add your delivery address to make checkout faster and smoother.
          </p>
          <button
            type='button'
            onClick={openAdd}
            className={cn(
              'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
              'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main',
              'h-10 px-5 py-2',
              'mt-6 h-10 rounded-full px-6'
            )}
          >
            <Plus className='h-4 w-4' />
            Add your first address
          </button>
        </div>
      ) : (
        <>
          <div className='mb-5 flex items-center justify-between gap-3'>
            <p className='text-sm font-medium text-main'>
              {addresses.length} saved{' '}
              {addresses.length === 1 ? 'address' : 'addresses'}
            </p>
            <button
              type='button'
              onClick={openAdd}
              className={cn(
                'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                'border border-main bg-gray-light hover:bg-secondary hover:text-main',
                'h-10 px-5 py-2',
                'h-10 rounded-full border-main/30 px-5 text-main hover:bg-main hover:text-light'
              )}
            >
              <Plus className='h-4 w-4' />
              Add Address
            </button>
          </div>

          <div className='grid gap-4 sm:grid-cols-2'>
            {addresses.map((address) => (
              <div
                key={address._id}
                className={cn(
                  ' text-main ',
                  `overflow-hidden rounded-3xl bg-light  transition-all hover:-translate-y-0.5  ${
                    address.isDefault
                      ? 'border-oranges/60 ring-1 ring-oranges/30'
                      : 'border-main/60'
                  }`
                )}
              >
                <div className={cn('p-2 sm:p-6 pt-0', 'flex h-full flex-col p-5')}>
                  <div className='mb-4 flex items-center justify-between gap-2'>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
                        address.label === 'Home'
                          ? 'bg-main/10 text-main'
                          : address.label === 'Office'
                            ? 'bg-oranges/15 text-oranges'
                            : 'bg-secondary text-main'
                      }`}
                    >
                      <LabelIcon label={address.label} className='h-3.5 w-3.5' />
                      {LABELS[address.label as keyof typeof LABELS]?.label || address.label}
                    </span>
                    {address.isDefault ? (
                      <div
                        className={cn(
                          'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2',
                          'border-transparent bg-main text-light  hover:bg-main/80',
                          'gap-1 rounded-full bg-oranges px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-light'
                        )}
                      >
                        <Star className='h-3 w-3 fill-current' />
                        Default
                      </div>
                    ) : (
                      <span className='flex items-center gap-1.5 text-xs text-main'>
                        <LabelIcon label='Other' className='h-3.5 w-3.5 opacity-40' />
                      </span>
                    )}
                  </div>

                  <h3 className='text-base font-bold tracking-tight'>
                    {address.fullName}
                  </h3>
                  <p className='mt-0.5 text-sm text-main'>
                    {address.phone}
                  </p>
                  <p className='mt-3 text-sm leading-6 text-main'>
                    {address.street}
                    <br />
                    {address.city}, {address.province}, {address.postalCode}
                    <br />
                    {address.country}
                  </p>

                  <div className='mt-auto flex flex-wrap items-center gap-2 pt-5'>
                    {!address.isDefault && (
                      <button
                        type='button'
                        disabled={settingDefault === address._id}
                        onClick={() => handleSetDefault(address._id)}
                        className={cn(
                          'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                          'border border-main bg-gray-light hover:bg-secondary hover:text-main',
                          'h-8 rounded-lg px-3 text-xs',
                          'h-9 rounded-full border-oranges/40 text-oranges hover:bg-oranges hover:text-light'
                        )}
                      >
                        {settingDefault === address._id ? (
                          <Loader2 className='h-4 w-4 animate-spin' />
                        ) : (
                          <CheckCircle2 className='h-4 w-4' />
                        )}
                        Set default
                      </button>
                    )}
                    <button
                      type='button'
                      onClick={() => openEdit(address)}
                      className={cn(
                        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                        'border border-main bg-gray-light hover:bg-secondary hover:text-main',
                        'h-8 rounded-lg px-3 text-xs',
                        'h-9 rounded-full'
                      )}
                    >
                      <Pencil className='h-4 w-4' />
                      Edit
                    </button>
                    <ConfirmDeleteAddress
                      onConfirmed={() => handleDelete(address._id)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}