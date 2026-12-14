'use client'

import { useCallback, useEffect, useState, useTransition } from 'react'
import Image from 'next/image'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ImageIcon, Pencil, Plus, PowerOff, X } from 'lucide-react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import * as SelectPrimitive from '@radix-ui/react-select'

import DeleteDialog from '@/components/shared/delete-dialog'
import { ImageUpload } from '@/components/shared/image-upload'
import { RedirectFilterBuilder } from '@/components/shared/redirect-filter-builder'
import { useToast } from '@/hooks/use-toast'
import {
  createHomeBanner,
  deactivateHomeBanner,
  deleteHomeBanner,
  getAllHomeBannersForAdmin,
  updateHomeBanner,
} from '@/lib/actions/home-banner.actions'
import type { IHomeBanner } from '@/lib/models/home-banner.model'
import { getImageUrl } from '@/lib/image-url'
import { useDebouncedValue } from '@/hooks/use-debounce'

const FormSchema = z.object({
  redirect: z.string().min(1, 'Redirect is required'),
  bannerUrl: z.string(),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  expireAt: z.string(),
})

type FormValues = z.infer<typeof FormSchema>

type BannerListData = {
  banners: IHomeBanner[]
  totalPages: number
  totalBanners: number
  from: number
  to: number
}

const emptyValues: FormValues = {
  redirect: '',
  bannerUrl: '',
  status: 'ACTIVE',
  expireAt: '',
}

const toDateInput = (value: Date | string | null) => {
  if (!value) return ''
  const date = new Date(value)
  return isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10)
}

export default function WorkspaceHomeBannersPage() {
  const { toast } = useToast()
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState('')
  const [data, setData] = useState<BannerListData>()
  const [isPending, startTransition] = useTransition()
  const debouncedQuery = useDebouncedValue(query, 500)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<IHomeBanner | null>(null)

  const loadData = useCallback(
    (searchQuery: string, pageNumber: number) => {
      startTransition(async () => {
        const result = await getAllHomeBannersForAdmin({
          query: searchQuery,
          page: pageNumber,
        })
        setData(result)
      })
    },
    [startTransition]
  )

  useEffect(() => {
    setPage(1)
    loadData(debouncedQuery, 1)
  }, [debouncedQuery, loadData])

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: emptyValues,
  })

  const bannerUrl = form.watch('bannerUrl')

  const refresh = () => loadData(debouncedQuery, page)

  const handlePageChange = (changeType: 'next' | 'prev') => {
    const newPage = changeType === 'next' ? page + 1 : page - 1
    setPage(newPage)
    loadData(debouncedQuery, newPage)
  }

  const openCreate = () => {
    setEditing(null)
    form.reset(emptyValues)
    setDialogOpen(true)
  }

  const openEdit = (banner: IHomeBanner) => {
    setEditing(banner)
    form.reset({
      redirect: banner.redirect ?? '',
      bannerUrl: banner.bannerUrl ?? '',
      status: banner.status,
      expireAt: toDateInput(banner.expireAt),
    })
    setDialogOpen(true)
  }

  const onSubmit = async (values: FormValues) => {
    const payload = {
      redirect: values.redirect,
      bannerUrl: values.bannerUrl,
      bannerType: 'Hero' as const,
      status: values.status,
      expireAt: values.expireAt ? new Date(values.expireAt) : null,
    }
    const res = editing
      ? await updateHomeBanner({ ...payload, _id: editing._id })
      : await createHomeBanner(payload)
    if (!res.success) {
      toast({ variant: 'destructive', description: res.message })
    } else {
      toast({ description: res.message })
      setDialogOpen(false)
      refresh()
    }
  }

  const onDeactivate = async (id: string) => {
    const res = await deactivateHomeBanner(id)
    toast({
      description: res.message,
      variant: res.success ? 'default' : 'destructive',
    })
    if (res.success) refresh()
  }

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex flex-wrap items-center gap-2'>
          <h1 className='font-bold text-lg'>Home Banners</h1>
          <input
            className='flex h-10  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm w-auto'
            type='text'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Filter by redirect...'
          />
          {isPending ? (
            <p className='text-sm text-main'>Loading...</p>
          ) : (
            <p className='text-sm text-main'>
              {data?.totalBanners === 0
                ? 'No'
                : `${data?.from}-${data?.to} of ${data?.totalBanners}`}
              {' results'}
            </p>
          )}
        </div>
        <button
          type='button'
          onClick={openCreate}
          aria-label='Create banner'
          data-tooltip='Create banner'
          className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-10 w-10'
        >
          <Plus className='h-4 w-4' />
        </button>
      </div>

      <div>
        {!data ? (
          <p className='text-sm text-main'>Loading...</p>
        ) : data.banners.length === 0 ? (
          <p className='text-sm text-main'>
            No banners found. Create one to get started.
          </p>
        ) : (
          <div className='relative w-full overflow-auto'>
            <table className='w-full caption-bottom text-sm'>
              <thead className='[&_tr]:border-b'>
                <tr className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Banner</th>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Redirect</th>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Status</th>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Expires</th>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] w-[180px]'>Actions</th>
                </tr>
              </thead>
              <tbody className='[&_tr:last-child]:border-0'>
                {data.banners.map((banner) => (
                  <tr key={banner._id} className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                      {banner.bannerUrl ? (
                        <Image
                          src={getImageUrl(banner.bannerUrl)}
                          alt={banner.redirect}
                          width={80}
                          height={48}
                          className='h-12 w-20 rounded-md object-cover'
                        />
                      ) : (
                        <div className='flex h-12 w-20 items-center justify-center rounded-md bg-secondary'>
                          <ImageIcon className='h-5 w-5 text-main' />
                        </div>
                      )}
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] font-medium'>
                      {banner.redirect}
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                      <div
                        className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 border-transparent ${
                          banner.status === 'ACTIVE'
                            ? 'bg-main text-light hover:bg-main/80'
                            : 'bg-secondary text-main hover:bg-secondary/80'
                        }`}
                      >
                        {banner.status}
                      </div>
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-main'>
                      {banner.expireAt ? toDateInput(banner.expireAt) : '—'}
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                      <div className='flex items-center gap-2'>
                        <button
                          type='button'
                          onClick={() => openEdit(banner)}
                          aria-label='Edit banner'
                          data-tooltip='Edit'
                          className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 w-10'
                        >
                          <Pencil className='h-4 w-4' />
                        </button>
                        {banner.status === 'ACTIVE' && (
                          <button
                            type='button'
                            onClick={() => onDeactivate(banner._id)}
                            aria-label='Deactivate banner'
                            data-tooltip='Deactivate'
                            className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 w-10'
                          >
                            <PowerOff className='h-4 w-4' />
                          </button>
                        )}
                        <DeleteDialog
                          id={banner._id}
                          action={deleteHomeBanner}
                          callbackAction={refresh}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {(data?.totalPages ?? 0) > 1 && (
          <div className='mt-4 flex items-center gap-2'>
            <button
              type='button'
              onClick={() => handlePageChange('prev')}
              disabled={Number(page) <= 1}
              className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 px-5 py-2 w-24'
            >
              <ChevronLeft /> Previous
            </button>
            Page {page} of {data?.totalPages}
            <button
              type='button'
              onClick={() => handlePageChange('next')}
              disabled={Number(page) >= (data?.totalPages ?? 0)}
              className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 px-5 py-2 w-24'
            >
              Next <ChevronRight />
            </button>
          </div>
        )}
      </div>

      <DialogPrimitive.Root open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className='fixed inset-0 z-50 bg-dark/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0' />
          <DialogPrimitive.Content className='fixed left-[50%] top-[50%] z-50 grid w-full translate-x-[-50%] translate-y-[-50%] gap-4 border bg-gray-light p-6 duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg max-w-3xl'>
            <div className='flex flex-col space-y-1.5 text-center sm:text-left'>
              <DialogPrimitive.Title className='text-lg font-semibold leading-none tracking-tight'>
                {editing ? 'Edit Banner' : 'Create Banner'}
              </DialogPrimitive.Title>
            </div>

            <FormProvider {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
                <Controller
                  control={form.control}
                  name='redirect'
                  render={({ field, fieldState }) => (
                    <div className='space-y-2'>
                      <RedirectFilterBuilder
                        value={field.value ?? ''}
                        onChange={field.onChange}
                        label='Redirect URL'
                        placeholder='/product/some-slug or /search?...'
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
                  name='bannerUrl'
                  render={({ fieldState }) => (
                    <div className='space-y-2'>
                      <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                        Banner
                      </label>
                      <div className='text-main'>
                        <div className='p-2 sm:p-6 pt-0 mt-2 min-h-24'>
                          <ImageUpload
                            entity='banner'
                            value={bannerUrl}
                            onChange={(key) => form.setValue('bannerUrl', key)}
                            label='Upload banner'
                          />
                        </div>
                      </div>
                      {fieldState.error?.message && (
                        <p className='text-[0.8rem] font-medium text-red-600'>
                          {String(fieldState.error.message)}
                        </p>
                      )}
                    </div>
                  )}
                />

                <div className='grid grid-cols-2 gap-4'>
                  <Controller
                    control={form.control}
                    name='status'
                    render={({ field, fieldState }) => (
                      <div className='space-y-2'>
                        <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                          Status
                        </label>
                        <SelectPrimitive.Root
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <SelectPrimitive.Trigger className='flex h-9 w-full max-w-md items-center justify-between whitespace-nowrap rounded-md border border-main bg-transparent px-3 py-2 text-sm ring-offset-gray-light placeholder:text-main focus:outline-none focus:ring-1 focus:ring-main disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1'>
                            <SelectPrimitive.Value placeholder='Select status' />
                            <SelectPrimitive.Icon asChild>
                              <ChevronDown className='h-4 w-4 opacity-50' />
                            </SelectPrimitive.Icon>
                          </SelectPrimitive.Trigger>
                          <SelectPrimitive.Portal>
                            <SelectPrimitive.Content
                              className='relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-light text-main data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1'
                              position='popper'
                            >
                              <SelectPrimitive.ScrollUpButton className='flex cursor-default items-center justify-center py-1'>
                                <ChevronUp className='h-4 w-4' />
                              </SelectPrimitive.ScrollUpButton>
                              <SelectPrimitive.Viewport className='p-1 h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]'>
                                {[
                                  { value: 'ACTIVE', label: 'Active' },
                                  { value: 'INACTIVE', label: 'Inactive' },
                                ].map((opt) => (
                                  <SelectPrimitive.Item
                                    key={opt.value}
                                    value={opt.value}
                                    className='relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-secondary focus:text-main data-[disabled]:pointer-events-none data-[disabled]:opacity-50'
                                  >
                                    <span className='absolute right-2 flex h-3.5 w-3.5 items-center justify-center'>
                                      <SelectPrimitive.ItemIndicator>
                                        <Check className='h-4 w-4' />
                                      </SelectPrimitive.ItemIndicator>
                                    </span>
                                    <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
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
                    name='expireAt'
                    render={({ field, fieldState }) => (
                      <div className='space-y-2'>
                        <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                          Expires on (optional)
                        </label>
                        <input
                          type='date'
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

                <div className='flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2'>
                  <button
                    type='button'
                    onClick={() => setDialogOpen(false)}
                    className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 px-5 py-2'
                  >
                    Cancel
                  </button>
                  <button
                    type='submit'
                    disabled={form.formState.isSubmitting}
                    className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-10 px-5 py-2'
                  >
                    {form.formState.isSubmitting
                      ? 'Saving...'
                      : editing
                        ? 'Save Changes'
                        : 'Create'}
                  </button>
                </div>
              </form>
            </FormProvider>
            <DialogPrimitive.Close className='absolute right-4 top-4 rounded-sm opacity-70 ring-offset-gray-light transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary data-[state=open]:text-main'>
              <X className='h-4 w-4' />
              <span className='sr-only'>Close</span>
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  )
}
