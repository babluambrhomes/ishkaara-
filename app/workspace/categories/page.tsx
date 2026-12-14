'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Check, ChevronDown, ChevronUp, FolderTree, Pencil, Plus, Search, X } from 'lucide-react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import * as SelectPrimitive from '@radix-ui/react-select'

import DeleteDialog from '@/components/shared/delete-dialog'
import { useToast } from '@/hooks/use-toast'
import {
  createCategory,
  deleteCategory,
  getAllCategoriesForAdmin,
  updateCategory,
} from '@/lib/actions/category.actions'
import { ICategory } from '@/lib/models/category.model'
import { CategoryInputSchema } from '@/lib/validator'
import { ImageUpload } from '@/components/shared/image-upload'
import { getImageUrl } from '@/lib/image-url'
import { cn } from '@/lib/utils'

type FormValues = z.infer<typeof CategoryInputSchema>
type TypeFilter = 'all' | 'product' | 'blog'

const emptyValues: FormValues = {
  name: '',
  type: 'product',
  description: '',
  imageUrl: '',
  status: 'public',
}

const typeFilters: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'product', label: 'Products' },
  { value: 'blog', label: 'Blog' },
]

export default function WorkspaceCategoriesPage() {
  const { toast } = useToast()
  const [categories, setCategories] = useState<ICategory[] | null>(null)
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [query, setQuery] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<ICategory | null>(null)

  const refresh = async () => {
    setCategories(await getAllCategoriesForAdmin())
  }

  useEffect(() => {
    refresh()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (categories ?? []).filter(
      (c) =>
        (typeFilter === 'all' || c.type === typeFilter) &&
        (!q || c.name.toLowerCase().includes(q))
    )
  }, [categories, typeFilter, query])

  const form = useForm<FormValues>({
    resolver: zodResolver(CategoryInputSchema),
    defaultValues: emptyValues,
  })

  const imageUrl = form.watch('imageUrl')

  const openCreate = () => {
    setEditing(null)
    form.reset({
      ...emptyValues,
      type: typeFilter === 'all' ? 'product' : typeFilter,
    })
    setDialogOpen(true)
  }

  const openEdit = (category: ICategory) => {
    setEditing(category)
    form.reset({
      name: category.name,
      type: category.type,
      description: category.description ?? '',
      imageUrl: category.imageUrl ?? '',
      status: category.status,
    })
    setDialogOpen(true)
  }

  const onCategorySubmit = async (values: FormValues) => {
    const res = editing
      ? await updateCategory({ ...values, _id: editing._id })
      : await createCategory(values)
    if (!res.success) {
      toast({ variant: 'destructive', description: res.message })
    } else {
      toast({ description: res.message })
      setDialogOpen(false)
      refresh()
    }
  }

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex items-center gap-3'>
          <h1 className='font-bold text-lg'>Categories</h1>
          <div className='flex items-center gap-1 rounded-lg bg-secondary p-1'>
            {typeFilters.map((t) => (
              <button
                key={t.value}
                type='button'
                onClick={() => setTypeFilter(t.value)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-sm transition-colors',
                  typeFilter === t.value
                    ? 'bg-gray-light font-semibold '
                    : 'text-main hover:text-main'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className='flex items-center gap-2'>
          <div className='relative'>
            <Search className='absolute left-2.5 top-2.5 h-4 w-4 text-main' />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search category...'
              className='flex h-10  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm w-56 pl-8'
            />
          </div>
          <button
            type='button'
            onClick={openCreate}
            data-tooltip='Create category'
            aria-label='Create category'
            className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-10 w-10'
          >
            <Plus className='h-4 w-4' />
          </button>
        </div>
      </div>

      <div>
        {categories === null ? (
          <p className='text-sm text-main'>Loading...</p>
        ) : filtered.length === 0 ? (
          <p className='text-sm text-main'>
            No categories found. Create one to get started.
          </p>
        ) : (
          <div className='relative w-full overflow-auto'>
            <table className='w-full caption-bottom text-sm'>
              <thead className='[&_tr]:border-b'>
                <tr className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Image</th>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Name</th>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Type</th>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Status</th>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Description</th>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] w-[130px]'>Actions</th>
                </tr>
              </thead>
              <tbody className='[&_tr:last-child]:border-0'>
                {filtered.map((category) => (
                  <tr key={category._id} className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                      {category.imageUrl ? (
                        <Image
                          src={getImageUrl(category.imageUrl)}
                          alt={category.name}
                          width={48}
                          height={48}
                          className='h-12 w-12 rounded-md object-cover'
                        />
                      ) : (
                        <div className='flex h-12 w-12 items-center justify-center rounded-md bg-secondary'>
                          <FolderTree className='h-5 w-5 text-main' />
                        </div>
                      )}
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] font-medium'>
                      {category.name}
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                      <div className='inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 text-main capitalize'>
                        {category.type}
                      </div>
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                      <div
                        className={cn(
                          'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 capitalize',
                          category.status === 'public'
                            ? 'border-transparent bg-main text-light hover:bg-main/80'
                            : category.status === 'delete'
                              ? 'border-transparent bg-red-600 text-light hover:bg-red-600/80'
                              : 'border-transparent bg-secondary text-main hover:bg-secondary/80'
                        )}
                      >
                        {category.status}
                      </div>
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] max-w-[260px] truncate text-main'>
                      {category.description || '—'}
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                      <div className='flex items-center gap-2'>
                        <button
                          type='button'
                          onClick={() => openEdit(category)}
                          data-tooltip='Edit'
                          aria-label={`Edit ${category.name}`}
                          className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 w-10'
                        >
                          <Pencil className='h-4 w-4' />
                        </button>
                        <DeleteDialog
                          id={category._id}
                          action={deleteCategory}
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
      </div>

      <DialogPrimitive.Root open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className='fixed inset-0 z-50 bg-dark/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0' />
          <DialogPrimitive.Content className='fixed left-[50%] top-[50%] z-50 grid w-full translate-x-[-50%] translate-y-[-50%] gap-4 border bg-gray-light p-6 duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg max-w-lg'>
            <div className='flex flex-col space-y-1.5 text-center sm:text-left'>
              <DialogPrimitive.Title className='text-lg font-semibold leading-none tracking-tight'>
                {editing ? 'Edit Category' : 'Create Category'}
              </DialogPrimitive.Title>
            </div>

            <FormProvider {...form}>
              <form
                onSubmit={form.handleSubmit(onCategorySubmit)}
                className='space-y-4'
              >
                <Controller
                  control={form.control}
                  name='name'
                  render={({ field, fieldState }) => (
                    <div className='space-y-2'>
                      <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                        Name
                      </label>
                      <input
                        placeholder='e.g. Fashion'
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
                  name='type'
                  render={({ field, fieldState }) => (
                    <div className='space-y-2'>
                      <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                        Type
                      </label>
                      <SelectPrimitive.Root
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={!!editing}
                      >
                        <SelectPrimitive.Trigger className='flex h-9 w-full max-w-md items-center justify-between whitespace-nowrap rounded-md border border-main bg-transparent px-3 py-2 text-sm ring-offset-gray-light placeholder:text-main focus:outline-none focus:ring-1 focus:ring-main disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1'>
                          <SelectPrimitive.Value placeholder='Select type' />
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
                                { value: 'product', label: 'Product' },
                                { value: 'blog', label: 'Blog' },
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
                      {editing && (
                        <p className='text-xs text-main'>
                          Type cannot be changed after creation.
                        </p>
                      )}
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
                  name='description'
                  render={({ field, fieldState }) => (
                    <div className='space-y-2'>
                      <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                        Description
                      </label>
                      <textarea
                        placeholder='Optional short description'
                        className='flex min-h-[60px] w-full rounded-md border border-main bg-transparent px-3 py-2 text-base placeholder:text-main focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-main disabled:cursor-not-allowed disabled:opacity-50 md:text-sm resize-none'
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
                  name='imageUrl'
                  render={({ fieldState }) => (
                    <div className='space-y-2'>
                      <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                        Image
                      </label>
                      <div className='text-main'>
                        <div className='p-2 sm:p-6 pt-0 mt-2 min-h-24'>
                          <ImageUpload
                            entity='category'
                            value={imageUrl}
                            onChange={(key) => form.setValue('imageUrl', key)}
                            label='Upload image'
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

                <Controller
                  control={form.control}
                  name='status'
                  render={({ field, fieldState }) => (
                    <div className='space-y-2'>
                      <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                        Status
                      </label>
                      <SelectPrimitive.Root onValueChange={field.onChange} value={field.value}>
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
                                { value: 'public', label: 'Public' },
                                { value: 'draft', label: 'Draft' },
                                { value: 'delete', label: 'Delete' },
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
