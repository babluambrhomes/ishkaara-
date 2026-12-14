'use client'

import { useCallback, useEffect, useState, useTransition } from 'react'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Pencil,
  Plus,
  Eye,
  EyeOff,
  X,
} from 'lucide-react'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import * as DialogPrimitive from '@radix-ui/react-dialog'

import DeleteDialog from '@/components/shared/delete-dialog'
import { useDebouncedValue } from '@/hooks/use-debounce'
import { useToast } from '@/hooks/use-toast'
import {
  createFaq,
  deleteFaq,
  FaqListData,
  getAllFaqsForAdmin,
  toggleFaqPublic,
  updateFaq,
} from '@/lib/actions/faq.actions'
import { IFaq } from '@/lib/models/faq.model'
import { FaqInputSchema } from '@/lib/validator'
import { cn, formatDateTime } from '@/lib/utils'

type FaqFormValues = z.infer<typeof FaqInputSchema>

const emptyFaqValues: FaqFormValues = {
  question: '',
  answer: '',
  is_public: true,
}

export default function WorkspaceFaqsPage() {
  const { toast } = useToast()
  const [page, setPage] = useState<number>(1)
  const [query, setQuery] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [data, setData] = useState<FaqListData>()
  const [isPending, startTransition] = useTransition()
  const debouncedQuery = useDebouncedValue(query, 500)

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState<boolean>(false)
  const [editingFaq, setEditingFaq] = useState<IFaq | null>(null)
  const [isSaving, setIsSaving] = useState<boolean>(false)

  // React Hook Form for FAQ create / edit
  const form = useForm<FaqFormValues>({
    resolver: zodResolver(FaqInputSchema),
    defaultValues: emptyFaqValues,
  })

  const loadData = useCallback(
    (searchQuery: string, pageNumber: number, status: string) => {
      startTransition(async () => {
        try {
          const res = await getAllFaqsForAdmin({
            page: pageNumber,
            query: searchQuery,
            status,
          })
          setData(res)
        } catch (error) {
          toast({
            variant: 'destructive',
            description:
              error instanceof Error ? error.message : 'Failed to load FAQs',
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
    setEditingFaq(null)
    form.reset(emptyFaqValues)
    setDialogOpen(true)
  }

  const openEditDialog = (faq: IFaq) => {
    setEditingFaq(faq)
    form.reset({
      question: faq.question,
      answer: faq.answer,
      is_public: faq.is_public,
    })
    setDialogOpen(true)
  }

  const onSubmitFaq = async (values: FaqFormValues) => {
    setIsSaving(true)
    try {
      const res = editingFaq
        ? await updateFaq({ ...values, _id: String(editingFaq._id) })
        : await createFaq(values)

      if (!res.success) {
        toast({ variant: 'destructive', description: res.message })
      } else {
        toast({ description: res.message })
        setDialogOpen(false)
        form.reset(emptyFaqValues)
        loadData(debouncedQuery, page, statusFilter)
      }
    } catch {
      toast({
        variant: 'destructive',
        description: 'Failed to save FAQ',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleTogglePublic = async (id: string) => {
    try {
      const res = await toggleFaqPublic(id)
      if (!res.success) {
        toast({ variant: 'destructive', description: res.message })
      } else {
        toast({ description: res.message })
        loadData(debouncedQuery, page, statusFilter)
      }
    } catch {
      toast({
        variant: 'destructive',
        description: 'Failed to toggle FAQ visibility',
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

  return (
    <div className='space-y-4'>
      {/* Page Header */}
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <div className='flex items-center gap-3'>
            <h1 className='text-2xl font-bold tracking-tight'>FAQs</h1>
            <div className='inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 text-main gap-1'>
              <HelpCircle className='h-3 w-3 text-oranges' />
              {data?.publicCount ?? 0} Public
            </div>
          </div>
          <p className='text-xs text-main mt-0.5'>
            Manage frequently asked questions displayed on the customer FAQ page
          </p>
        </div>

        <button
          type='button'
          onClick={openCreateDialog}
          className='inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-10 px-5 py-2 gap-1.5'
        >
          <Plus className='h-4 w-4' />
          Add FAQ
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
            placeholder='Search question or answer...'
          />
          <div className='flex items-center gap-1 rounded-lg bg-secondary p-1'>
            {[
              { label: 'All', value: 'all' },
              { label: 'Public', value: 'public' },
              { label: 'Hidden', value: 'private' },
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
              {data?.totalFaqs ?? 0} {data?.totalFaqs === 1 ? 'FAQ' : 'FAQs'}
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
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] w-[35%]'>Question</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] w-[40%]'>Answer</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Status</th>
                <th className='h-10 px-2 align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] w-[160px] text-right'>Actions</th>
              </tr>
            </thead>
            <tbody className='[&_tr:last-child]:border-0'>
              {data?.data.length === 0 ? (
                <tr className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                  <td colSpan={4} className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] h-32 text-center text-main'>
                    No FAQs found
                  </td>
                </tr>
              ) : (
                data?.data.map((faq) => (
                  <tr key={String(faq._id)} className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                    <td className='p-2 [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] font-medium align-top'>
                      <div className='line-clamp-2'>{faq.question}</div>
                      <span className='text-[11px] text-main'>
                        Added {formatDateTime(faq.createdAt).dateOnly}
                      </span>
                    </td>
                    <td className='p-2 [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] align-top'>
                      <div className='text-xs text-main line-clamp-3 leading-relaxed whitespace-pre-wrap'>
                        {faq.answer}
                      </div>
                    </td>
                    <td className='p-2 [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] align-top'>
                      {faq.is_public ? (
                        <div className='inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 border border-emerald-500/30'>
                          Public
                        </div>
                      ) : (
                        <div className='inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 bg-gray-light0/15 text-main hover:bg-gray-light0/20 border border-main/20'>
                          Hidden
                        </div>
                      )}
                    </td>
                    <td className='p-2 [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-right align-top'>
                      <div className='flex items-center justify-end gap-1'>
                        <button
                          type='button'
                          title={faq.is_public ? 'Hide from public' : 'Publish'}
                          onClick={() => handleTogglePublic(String(faq._id))}
                          className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-secondary hover:text-main h-8 px-3'
                        >
                          {faq.is_public ? (
                            <EyeOff className='h-4 w-4 text-main' />
                          ) : (
                            <Eye className='h-4 w-4 text-emerald-600' />
                          )}
                        </button>
                        <button
                          type='button'
                          onClick={() => openEditDialog(faq)}
                          className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-8 px-3'
                        >
                          <Pencil className='h-3.5 w-3.5' />
                        </button>
                        <DeleteDialog
                          id={String(faq._id)}
                          action={deleteFaq}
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

      {/* Add / Edit FAQ Dialog */}
      <DialogPrimitive.Root open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className='fixed inset-0 z-50 bg-dark/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0' />
          <DialogPrimitive.Content className='fixed left-[50%] top-[50%] z-50 grid w-full translate-x-[-50%] translate-y-[-50%] gap-4 border bg-gray-light p-6 duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg max-w-lg'>
            <div className='flex flex-col space-y-1.5 text-center sm:text-left'>
              <DialogPrimitive.Title className='text-lg font-semibold leading-none tracking-tight'>
                {editingFaq ? 'Edit FAQ' : 'Add New FAQ'}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className='text-sm text-main'>
                {editingFaq
                  ? 'Update question, answer and public visibility.'
                  : 'Create a new question and answer to show on the customer FAQ page.'}
              </DialogPrimitive.Description>
            </div>

            <FormProvider {...form}>
              <form onSubmit={form.handleSubmit(onSubmitFaq)} className='space-y-4'>
                <Controller
                  control={form.control}
                  name='question'
                  render={({ field, fieldState }) => (
                    <div className='space-y-2'>
                      <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                        Question
                      </label>
                      <input
                        placeholder='e.g. How do I track my order?'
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
                  name='answer'
                  render={({ field, fieldState }) => (
                    <div className='space-y-2'>
                      <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                        Answer
                      </label>
                      <textarea
                        rows={5}
                        placeholder='Provide a helpful and clear answer...'
                        className='flex min-h-[60px] w-full rounded-md border border-main bg-transparent px-3 py-2 text-base placeholder:text-main focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-main disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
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
                  name='is_public'
                  render={({ field, fieldState }) => (
                    <div className='flex flex-row items-center space-x-3 space-y-0 rounded-lg border p-3'>
                      <CheckboxPrimitive.Root
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className='peer h-4 w-4 shrink-0 rounded-sm border border-main focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-main disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-main data-[state=checked]:text-light'
                      >
                        <CheckboxPrimitive.Indicator className='flex items-center justify-center text-current'>
                          <Check className='h-4 w-4' />
                        </CheckboxPrimitive.Indicator>
                      </CheckboxPrimitive.Root>
                      <div className='space-y-0.5'>
                        <label className={`leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-sm font-medium cursor-pointer${fieldState.error ? ' text-red-600' : ''}`}>
                          Publish to Public FAQ Page
                        </label>
                        <p className='text-main text-xs'>
                          When checked, this FAQ will be visible to all store visitors.
                        </p>
                      </div>
                    </div>
                  )}
                />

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
                      : editingFaq
                      ? 'Save Changes'
                      : 'Create FAQ'}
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
