'use client'

import { useCallback, useEffect, useState, useTransition } from 'react'
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Pencil,
  Plus,
  Power,
  PowerOff,
  Ticket,
  X,
} from 'lucide-react'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import * as SelectPrimitive from '@radix-ui/react-select'

import DeleteDialog from '@/components/shared/delete-dialog'
import { useDebouncedValue } from '@/hooks/use-debounce'
import { useToast } from '@/hooks/use-toast'
import {
  createCoupon,
  deleteCoupon,
  CouponListData,
  getAllCouponsForAdmin,
  toggleCouponStatus,
  updateCoupon,
} from '@/lib/actions/coupon.actions'
import { ICoupon } from '@/lib/models/coupon.model'
import { CouponInputSchema } from '@/lib/validator'
import { cn, formatCurrency, formatDateTime } from '@/lib/utils'

type CouponFormValues = z.infer<typeof CouponInputSchema>

const emptyCouponValues: CouponFormValues = {
  code: '',
  value: 0,
  status: 'Active',
  expiresAt: '',
  minAmount: 0,
}

export default function WorkspaceCouponsPage() {
  const { toast } = useToast()
  const [page, setPage] = useState<number>(1)
  const [query, setQuery] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [data, setData] = useState<CouponListData>()
  const [isPending, startTransition] = useTransition()
  const debouncedQuery = useDebouncedValue(query, 500)

  const [dialogOpen, setDialogOpen] = useState<boolean>(false)
  const [editingCoupon, setEditingCoupon] = useState<ICoupon | null>(null)
  const [isSaving, setIsSaving] = useState<boolean>(false)

  const form = useForm<CouponFormValues>({
    resolver: zodResolver(CouponInputSchema),
    defaultValues: emptyCouponValues,
  })

  const loadData = useCallback(
    (searchQuery: string, pageNumber: number, status: string) => {
      startTransition(async () => {
        try {
          const res = await getAllCouponsForAdmin({
            page: pageNumber,
            query: searchQuery,
            status,
          })
          setData(res)
        } catch (error) {
          toast({
            variant: 'destructive',
            description:
              error instanceof Error ? error.message : 'Failed to load coupons',
          })
        }
      })
    },
    [startTransition, toast]
  )

  useEffect(() => {
    loadData(debouncedQuery, page, statusFilter)
  }, [debouncedQuery, page, statusFilter, loadData])

  useEffect(() => {
    setPage(1)
  }, [debouncedQuery, statusFilter])

  const openCreateDialog = () => {
    setEditingCoupon(null)
    form.reset(emptyCouponValues)
    setDialogOpen(true)
  }

  const openEditDialog = (coupon: ICoupon) => {
    setEditingCoupon(coupon)
    form.reset({
      code: coupon.code,
      value: coupon.value,
      status: coupon.status,
      expiresAt: String(coupon.expiresAt).slice(0, 10),
      minAmount: coupon.minAmount ?? 0,
    })
    setDialogOpen(true)
  }

  const onSubmitCoupon = async (values: CouponFormValues) => {
    setIsSaving(true)
    try {
      const res = editingCoupon
        ? await updateCoupon({
            ...values,
            _id: String(editingCoupon._id),
          })
        : await createCoupon(values)

      if (!res.success) {
        toast({ variant: 'destructive', description: res.message })
      } else {
        toast({ description: res.message })
        setDialogOpen(false)
        form.reset(emptyCouponValues)
        loadData(debouncedQuery, page, statusFilter)
      }
    } catch {
      toast({
        variant: 'destructive',
        description: 'Failed to save coupon',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggleStatus = async (id: string) => {
    try {
      const res = await toggleCouponStatus(id)
      if (!res.success) {
        toast({ variant: 'destructive', description: res.message })
      } else {
        toast({ description: res.message })
        loadData(debouncedQuery, page, statusFilter)
      }
    } catch {
      toast({
        variant: 'destructive',
        description: 'Failed to toggle coupon status',
      })
    }
  }

  const handlePageChange = (direction: 'next' | 'prev') => {
    if (direction === 'next' && page < (data?.totalPages ?? 0)) {
      setPage((prev) => prev + 1)
    } else if (direction === 'prev' && page > 1) {
      setPage((prev) => prev - 1)
    }
  }

  const isExpired = (coupon: ICoupon) =>
    new Date(coupon.expiresAt).getTime() < Date.now()

  return (
    <div className='space-y-4'>
      {/* Page Header */}
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <div className='flex items-center gap-3'>
            <h1 className='text-2xl font-bold tracking-tight'>Coupons</h1>
            <div className='inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 text-main gap-1'>
              <Ticket className='h-3 w-3 text-oranges' />
              {data?.activeCount ?? 0} Active
            </div>
          </div>
          <p className='text-xs text-main mt-0.5'>
            Manage discount coupons customers can use at checkout
          </p>
        </div>

        <button
          type='button'
          onClick={openCreateDialog}
          className='inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-10 px-5 py-2 gap-1.5'
        >
          <Plus className='h-4 w-4' />
          Add Coupon
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
        <div className='flex flex-1 flex-col gap-2 sm:flex-row sm:items-center'>
          <input
            className='flex h-10  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm w-full sm:max-w-xs'
            type='text'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search coupon code...'
          />
          <div className='flex items-center gap-1 rounded-lg bg-secondary p-1'>
            {[
              { label: 'All', value: 'all' },
              { label: 'Active', value: 'Active' },
              { label: 'Inactive', value: 'Inactive' },
            ].map((f) => (
              <button
                key={f.value}
                type='button'
                onClick={() => setStatusFilter(f.value)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                  statusFilter === f.value
                    ? 'bg-gray-light text-main '
                    : 'text-main hover:text-main'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className='text-sm text-main'>
          {isPending ? (
            <span>Loading...</span>
          ) : (
            <span>
              {data?.totalCoupons ?? 0}{' '}
              {data?.totalCoupons === 1 ? 'Coupon' : 'Coupons'}
            </span>
          )}
        </div>
      </div>

      {/* Table */}
      <div className='overflow-hidden rounded-lg border bg-secondary'>
        <div className='relative w-full overflow-auto'>
          <table className='w-full caption-bottom text-sm'>
            <thead className='[&_tr]:border-b'>
              <tr className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] w-[18%]'>Code</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Discount</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Min. Order</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Expires</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Status</th>
                <th className='h-10 px-2 align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] w-[160px] text-right'>Actions</th>
              </tr>
            </thead>
            <tbody className='[&_tr:last-child]:border-0'>
              {data?.data.length === 0 ? (
                <tr className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                  <td
                    colSpan={6}
                    className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] h-32 text-center text-main'
                  >
                    No coupons found
                  </td>
                </tr>
              ) : (
                data?.data.map((coupon) => (
                  <tr key={String(coupon._id)} className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                    <td className='p-2 [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] font-mono font-semibold align-top'>
                      {coupon.code}
                      <span className='block font-sans text-[11px] font-normal text-main'>
                        Added {formatDateTime(coupon.createdAt).dateOnly}
                      </span>
                    </td>
                    <td className='p-2 [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] align-top'>
                      {formatCurrency(coupon.value)} off
                    </td>
                    <td className='p-2 [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] align-top'>
                      {coupon.minAmount > 0
                        ? formatCurrency(coupon.minAmount)
                        : '—'}
                    </td>
                    <td className='p-2 [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] align-top'>
                      {formatDateTime(new Date(coupon.expiresAt)).dateOnly}
                      {isExpired(coupon) && (
                        <span className='block text-[11px] font-semibold text-red-500'>
                          Expired
                        </span>
                      )}
                    </td>
                    <td className='p-2 [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] align-top'>
                      {isExpired(coupon) ? (
                        <div className='inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 bg-red-500/15 text-red-600 hover:bg-red-500/20 border border-red-500/30'>
                          Expired
                        </div>
                      ) : coupon.status === 'Active' ? (
                        <div className='inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 border border-emerald-500/30'>
                          Active
                        </div>
                      ) : (
                        <div className='inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 bg-gray-light0/15 text-main hover:bg-gray-light0/20 border border-main/20'>
                          Inactive
                        </div>
                      )}
                    </td>
                    <td className='p-2 [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-right align-top'>
                      <div className='flex items-center justify-end gap-1'>
                        <button
                          type='button'
                          title={
                            coupon.status === 'Active'
                              ? 'Deactivate coupon'
                              : 'Activate coupon'
                          }
                          onClick={() =>
                            handleToggleStatus(String(coupon._id))
                          }
                          className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-secondary hover:text-main h-8 px-3'
                        >
                          {coupon.status === 'Active' ? (
                            <PowerOff className='h-4 w-4 text-main' />
                          ) : (
                            <Power className='h-4 w-4 text-emerald-600' />
                          )}
                        </button>
                        <button
                          type='button'
                          onClick={() => openEditDialog(coupon)}
                          className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-8 px-3'
                        >
                          <Pencil className='h-3.5 w-3.5' />
                        </button>
                        <DeleteDialog
                          id={String(coupon._id)}
                          action={deleteCoupon}
                          callbackAction={() =>
                            loadData(debouncedQuery, page, statusFilter)
                          }
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {(data?.totalPages ?? 0) > 1 && (
          <div className='flex items-center justify-between border-t p-4'>
            <div className='text-sm text-main'>
              Page {page} of {data?.totalPages}
            </div>
            <div className='flex items-center gap-2'>
              <button
                type='button'
                onClick={() => handlePageChange('prev')}
                disabled={Number(page) <= 1}
                className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-8 px-3'
              >
                <ChevronLeft className='h-4 w-4' /> Previous
              </button>
              <button
                type='button'
                onClick={() => handlePageChange('next')}
                disabled={Number(page) >= (data?.totalPages ?? 0)}
                className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-8 px-3'
              >
                Next <ChevronRight className='h-4 w-4' />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Coupon Dialog */}
      <DialogPrimitive.Root open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className='fixed inset-0 z-50 bg-dark/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0' />
          <DialogPrimitive.Content className='fixed left-[50%] top-[50%] z-50 grid w-full translate-x-[-50%] translate-y-[-50%] gap-4 border bg-gray-light p-6 duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg max-w-lg'>
            <div className='flex flex-col space-y-1.5 text-center sm:text-left'>
              <DialogPrimitive.Title className='text-lg font-semibold leading-none tracking-tight'>
                {editingCoupon ? 'Edit Coupon' : 'Add New Coupon'}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className='text-sm text-main'>
                {editingCoupon
                  ? 'Update coupon details, value and validity.'
                  : 'Create a discount coupon customers can use at checkout.'}
              </DialogPrimitive.Description>
            </div>

            <FormProvider {...form}>
              <form onSubmit={form.handleSubmit(onSubmitCoupon)} className='space-y-4'>
                <Controller
                  control={form.control}
                  name='code'
                  render={({ field, fieldState }) => (
                    <div className='space-y-2'>
                      <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                        Coupon Code
                      </label>
                      <input
                        placeholder='e.g. SAVE500'
                        className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm font-mono uppercase'
                        {...field}
                      />
                      <p className='text-main text-xs'>
                        Customers will enter this code at checkout.
                      </p>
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
                    name='value'
                    render={({ field, fieldState }) => (
                      <div className='space-y-2'>
                        <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                          Discount Value (₹)
                        </label>
                        <input
                          type='number'
                          min={1}
                          placeholder='e.g. 500'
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
                    name='minAmount'
                    render={({ field, fieldState }) => (
                      <div className='space-y-2'>
                        <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                          Min. Order Amount (₹)
                        </label>
                        <input
                          type='number'
                          min={0}
                          placeholder='e.g. 999'
                          className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                          {...field}
                        />
                        <p className='text-main text-xs'>
                          Minimum cart total to use this coupon.
                        </p>
                        {fieldState.error?.message && (
                          <p className='text-[0.8rem] font-medium text-red-600'>
                            {String(fieldState.error.message)}
                          </p>
                        )}
                      </div>
                    )}
                  />
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  <Controller
                    control={form.control}
                    name='expiresAt'
                    render={({ field, fieldState }) => (
                      <div className='space-y-2'>
                        <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                          Expires On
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
                  <Controller
                    control={form.control}
                    name='status'
                    render={({ field, fieldState }) => (
                      <div className='space-y-2'>
                        <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                          Status
                        </label>
                        <SelectPrimitive.Root
                          value={field.value}
                          onValueChange={field.onChange}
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
                                {['Active', 'Inactive'].map((opt) => (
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
                </div>

                <div className='flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 gap-2 sm:gap-0 pt-2'>
                  <button
                    type='button'
                    onClick={() => setDialogOpen(false)}
                    className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 px-5 py-2'
                  >
                    Cancel
                  </button>
                  <button
                    type='submit'
                    disabled={isSaving}
                    className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-10 px-5 py-2'
                  >
                    {isSaving
                      ? 'Saving...'
                      : editingCoupon
                      ? 'Save Changes'
                      : 'Create Coupon'}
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