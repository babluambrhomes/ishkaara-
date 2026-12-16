'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import { Controller, FormProvider, useFieldArray, useForm } from 'react-hook-form'
import * as LabelPrimitive from '@radix-ui/react-label'
import * as SelectPrimitive from '@radix-ui/react-select'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { Check, ChevronDown, ChevronUp, Plus, Trash2, X } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { createProduct, updateProduct } from '@/lib/actions/product.actions'
import {
  createCategory,
  getCategoriesByType,
} from '@/lib/actions/category.actions'
import { IProduct } from '@/lib/models/product.model'
import { ICategory } from '@/lib/models/category.model'
import { ImageUpload, MultiImageUpload } from '@/components/shared/image-upload'
import { ProductInputSchema, ProductUpdateSchema } from '@/lib/validator'
import { cn, generateSlug } from '@/lib/utils'
import { IProductInput } from '@/types'
import { TiptapEditor } from '@/components/editor/tiptap-editor'

const PRESET_TAGS = [
  'todays-deal',
  'new-arrival',
  'best-seller',
  'featured',
  'gifting',
  'collections',
]

const inputBaseClasses =
  'flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
const labelBaseClasses =
  'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
const buttonBaseClasses =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0'
const buttonDefaultClasses =
  'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main'
const buttonOutlineClasses =
  'border border-main bg-gray-light hover:bg-secondary hover:text-main'
const buttonGhostClasses = 'hover:bg-secondary hover:text-main'

const productDefaultValues: IProductInput = {
  name: '',
  slug: '',
  category: '',
  material: '',
  description: '',
  status: 'draft',
  tags: [],
  variants: [
    {
      price: 0,
      listPrice: 0,
      images: [],
      size: [],
      countInStock: 0,
    },
  ],
  numReviews: 0,
  avgRating: 0,
  numSales: 0,
  ratingDistribution: [],
  reviews: [],
}

function SizesInput({
  value,
  onChange,
}: {
  value?: string[] | string
  onChange: (value: string[]) => void
}) {
  const toArray = (v?: string[] | string): string[] =>
    Array.isArray(v)
      ? v
      : typeof v === 'string' && v.length > 0
        ? [v]
        : []

  const [draft, setDraft] = useState(() =>
    Array.isArray(value) ? value.join(', ') : value || ''
  )
  const lastEmitted = useRef(value)

  useEffect(() => {
    const joined = Array.isArray(value) ? value.join(', ') : value || ''
    if (
      JSON.stringify(toArray(value)) !==
      JSON.stringify(toArray(lastEmitted.current))
    ) {
      lastEmitted.current = value
      setDraft(joined)
    }
  }, [value])

  return (
    <input
      className={inputBaseClasses}
      value={draft}
      placeholder='e.g. S, M, L (comma separated)'
      onChange={(e) => {
        setDraft(e.target.value)
        const sizes = e.target.value
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
        lastEmitted.current = sizes
        onChange(sizes)
      }}
    />
  )
}

function TagsInput({
  value,
  onChange,
}: {
  value?: string[]
  onChange: (value: string[]) => void
}) {
  const toArray = (v?: string[]): string[] => v ?? []
  const text = (tags: string[]): string => tags.join(', ')

  const [draft, setDraft] = useState(() => text(toArray(value)))
  const lastEmitted = useRef<string[]>(toArray(value))

  useEffect(() => {
    const current = toArray(value)
    if (JSON.stringify(current) !== JSON.stringify(lastEmitted.current)) {
      lastEmitted.current = current
      setDraft(text(current))
    }
  }, [value])

  const togglePreset = (tag: string) => {
    const current = toArray(value)
    const next = current.includes(tag)
      ? current.filter((t) => t !== tag)
      : [...current, tag]
    lastEmitted.current = next
    setDraft(text(next))
    onChange(next)
  }

  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap gap-2'>
        {PRESET_TAGS.map((tag) => {
          const active = toArray(value).includes(tag)
          return (
            <button
              key={tag}
              type='button'
              onClick={() => togglePreset(tag)}
              className={cn(
                'inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                active
                  ? 'border-main bg-main text-light'
                  : 'border-main text-main hover:border-main/40 hover:text-main'
              )}
            >
              {tag}
            </button>
          )
        })}
      </div>
      <input
        className={inputBaseClasses}
        value={draft}
        placeholder='e.g. new, summer, premium (comma separated)'
        onChange={(e) => {
          setDraft(e.target.value)
          const tags = e.target.value
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
          lastEmitted.current = tags
          onChange(tags)
        }}
      />
    </div>
  )
}

type QuickCategoryFormValues = {
  name: string
  imageUrl: string
}

const ProductForm = ({
  type,
  product,
  productId,
  categories,
}: {
  type: 'Create' | 'Update'
  product?: IProduct
  productId?: string
  categories: ICategory[]
}) => {
  const router = useRouter()
  const baseId = useId()
  const [categoryList, setCategoryList] = useState<ICategory[]>(categories)
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [quickSaving, setQuickSaving] = useState(false)

  const quickCategoryForm = useForm<QuickCategoryFormValues>({
    defaultValues: {
      name: '',
      imageUrl: '',
    },
  })
  const quickImage = quickCategoryForm.watch('imageUrl')

  const form = useForm<IProductInput>({
    resolver:
      type === 'Update'
        ? zodResolver(ProductUpdateSchema)
        : zodResolver(ProductInputSchema),
    defaultValues:
      product && type === 'Update'
        ? {
            ...product,
            variants:
              product.variants?.length > 0
                ? product.variants
                : productDefaultValues.variants,
          }
        : productDefaultValues,
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'variants',
  })

  const { toast } = useToast()

  const handleQuickAdd = async (data: QuickCategoryFormValues) => {
    const name = data.name.trim()
    if (name.length < 2) {
      toast({
        variant: 'destructive',
        description: 'Name must be at least 2 characters',
      })
      return
    }
    setQuickSaving(true)
    const res = await createCategory({
      name,
      type: 'product',
      description: '',
      imageUrl: data.imageUrl || '',
      status: 'public',
    })
    setQuickSaving(false)
    if (!res.success) {
      toast({ variant: 'destructive', description: res.message })
      return
    }
    toast({ description: res.message })
    const list = await getCategoriesByType('product')
    setCategoryList(list)
    const created = list.find((c) => c.name === name)
    if (created) form.setValue('category', created._id)
    setQuickAddOpen(false)
    quickCategoryForm.reset({ name: '', imageUrl: '' })
  }

  async function onSubmit(values: IProductInput) {
    if (type === 'Create') {
      const res = await createProduct(values)
      if (!res.success) {
        toast({
          variant: 'destructive',
          description: res.message,
        })
      } else {
        toast({
          description: res.message,
        })
        router.push(`/workspace/products`)
      }
    }
    if (type === 'Update') {
      if (!productId) {
        router.push(`/workspace/products`)
        return
      }
      const res = await updateProduct({ ...values, _id: productId })
      if (!res.success) {
        toast({
          variant: 'destructive',
          description: res.message,
        })
      } else {
        router.push(`/workspace/products`)
      }
    }
  }

  return (
    <>
      <FormProvider {...form}>
        <form
          method='post'
          onSubmit={form.handleSubmit(onSubmit)}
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
                        labelBaseClasses,
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Name
                    </LabelPrimitive.Root>
                    <input
                      id={itemId}
                      aria-invalid={!!fieldState.error}
                      aria-describedby={fieldState.error ? messageId : undefined}
                      className={inputBaseClasses}
                      placeholder='Enter product name'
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
              name='slug'
              render={({ field, fieldState }) => {
                const itemId = `${baseId}-slug-form-item`
                const messageId = `${baseId}-slug-form-item-message`
                return (
                  <div className='space-y-2 w-full'>
                    <LabelPrimitive.Root
                      htmlFor={itemId}
                      className={cn(
                        labelBaseClasses,
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Slug
                    </LabelPrimitive.Root>
                    <div className='relative'>
                      <input
                        id={itemId}
                        aria-invalid={!!fieldState.error}
                        aria-describedby={fieldState.error ? messageId : undefined}
                        placeholder='Enter product slug'
                        className={cn(inputBaseClasses, 'pl-8')}
                        {...field}
                      />
                      <button
                        type='button'
                        onClick={() => {
                          form.setValue(
                            'slug',
                            generateSlug(form.getValues('name'))
                          )
                        }}
                        className='absolute right-2 top-2.5'
                      >
                        Generate
                      </button>
                    </div>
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
          <div className='flex flex-col gap-5 md:flex-row'>
            <Controller
              control={form.control}
              name='category'
              render={({ field, fieldState }) => {
                const itemId = `${baseId}-category-form-item`
                const messageId = `${baseId}-category-form-item-message`
                return (
                  <div className='space-y-2 w-full'>
                    <LabelPrimitive.Root
                      htmlFor={itemId}
                      className={cn(
                        labelBaseClasses,
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Category
                    </LabelPrimitive.Root>
                    <div className='flex items-center gap-2'>
                      <SelectPrimitive.Root
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectPrimitive.Trigger
                          id={itemId}
                          aria-invalid={!!fieldState.error}
                          aria-describedby={fieldState.error ? messageId : undefined}
                          className='flex h-9 w-full max-w-md items-center justify-between whitespace-nowrap rounded-md border border-main bg-transparent px-3 py-2 text-sm ring-offset-gray-light placeholder:text-main focus:outline-none focus:ring-1 focus:ring-main disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1'
                        >
                          <SelectPrimitive.Value placeholder='Select category' />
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
                              {categoryList.map((c) => (
                                <SelectPrimitive.Item
                                  key={c._id}
                                  value={c._id}
                                  className='relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-secondary focus:text-main data-[disabled]:pointer-events-none data-[disabled]:opacity-50'
                                >
                                  <span className='absolute right-2 flex h-3.5 w-3.5 items-center justify-center'>
                                    <SelectPrimitive.ItemIndicator>
                                      <Check className='h-4 w-4' />
                                    </SelectPrimitive.ItemIndicator>
                                  </span>
                                  <SelectPrimitive.ItemText>
                                    {c.name}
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
                      <button
                        type='button'
                        onClick={() => setQuickAddOpen(true)}
                        data-tooltip='New category'
                        aria-label='New category'
                        className={cn(
                          buttonBaseClasses,
                          buttonOutlineClasses,
                          'h-10 w-10 shrink-0'
                        )}
                      >
                        <Plus className='h-4 w-4' />
                      </button>
                    </div>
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
              name='material'
              render={({ field, fieldState }) => {
                const itemId = `${baseId}-material-form-item`
                const messageId = `${baseId}-material-form-item-message`
                return (
                  <div className='space-y-2 w-full'>
                    <LabelPrimitive.Root
                      htmlFor={itemId}
                      className={cn(
                        labelBaseClasses,
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Material
                    </LabelPrimitive.Root>
                    <input
                      id={itemId}
                      aria-invalid={!!fieldState.error}
                      aria-describedby={fieldState.error ? messageId : undefined}
                      className={inputBaseClasses}
                      placeholder='Enter material name'
                      {...field}
                      value={field.value || ''}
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

          {/* Variants */}
          <div className='space-y-4'>
            <div className='flex items-center justify-between'>
              <h2 className='text-lg font-bold'>Variants</h2>
              <button
                type='button'
                className={cn(
                  buttonBaseClasses,
                  buttonOutlineClasses,
                  'h-8 px-3 text-xs'
                )}
                onClick={() =>
                  append({
                    price: 0,
                    listPrice: 0,
                    images: [],
                    size: [],
                    countInStock: 0,
                  })
                }
              >
                <Plus className='h-4 w-4' /> Add Variant
              </button>
            </div>

            {fields.map((variantField, index) => (
              <div key={variantField.id} className='text-main'>
                <div className='p-2 sm:p-6 space-y-4 pt-6'>
                  <div className='flex items-center justify-between'>
                    <p className='font-semibold'>Variant {index + 1}</p>
                    {fields.length > 1 && (
                      <button
                        type='button'
                        className={cn(
                          buttonBaseClasses,
                          buttonGhostClasses,
                          'h-8 px-3 text-xs text-red-600 hover:text-red-600'
                        )}
                        onClick={() => remove(index)}
                      >
                        <Trash2 className='h-4 w-4' /> Remove
                      </button>
                    )}
                  </div>

                  <div className='flex flex-col gap-5 md:flex-row'>
                    <Controller
                      control={form.control}
                      name={`variants.${index}.size`}
                      render={({ field, fieldState }) => {
                        const itemId = `${baseId}-variants-${index}-size-form-item`
                        const messageId = `${baseId}-variants-${index}-size-form-item-message`
                        return (
                          <div className='space-y-2 w-full'>
                            <LabelPrimitive.Root
                              htmlFor={itemId}
                              className={cn(
                                labelBaseClasses,
                                fieldState.error && 'text-red-600'
                              )}
                            >
                              Size (optional)
                            </LabelPrimitive.Root>
                            <SizesInput
                              value={field.value}
                              onChange={field.onChange}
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

                  <div className='flex flex-col gap-5 md:flex-row'>
                    <Controller
                      control={form.control}
                      name={`variants.${index}.listPrice`}
                      render={({ field, fieldState }) => {
                        const itemId = `${baseId}-variants-${index}-listPrice-form-item`
                        const messageId = `${baseId}-variants-${index}-listPrice-form-item-message`
                        return (
                          <div className='space-y-2 w-full'>
                            <LabelPrimitive.Root
                              htmlFor={itemId}
                              className={cn(
                                labelBaseClasses,
                                fieldState.error && 'text-red-600'
                              )}
                            >
                              List Price
                            </LabelPrimitive.Root>
                            <input
                              id={itemId}
                              aria-invalid={!!fieldState.error}
                              aria-describedby={fieldState.error ? messageId : undefined}
                              className={inputBaseClasses}
                              placeholder='Enter list price'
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
                      name={`variants.${index}.price`}
                      render={({ field, fieldState }) => {
                        const itemId = `${baseId}-variants-${index}-price-form-item`
                        const messageId = `${baseId}-variants-${index}-price-form-item-message`
                        return (
                          <div className='space-y-2 w-full'>
                            <LabelPrimitive.Root
                              htmlFor={itemId}
                              className={cn(
                                labelBaseClasses,
                                fieldState.error && 'text-red-600'
                              )}
                            >
                              Net Price
                            </LabelPrimitive.Root>
                            <input
                              id={itemId}
                              aria-invalid={!!fieldState.error}
                              aria-describedby={fieldState.error ? messageId : undefined}
                              className={inputBaseClasses}
                              placeholder='Enter price'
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
                      name={`variants.${index}.countInStock`}
                      render={({ field, fieldState }) => {
                        const itemId = `${baseId}-variants-${index}-countInStock-form-item`
                        const messageId = `${baseId}-variants-${index}-countInStock-form-item-message`
                        return (
                          <div className='space-y-2 w-full'>
                            <LabelPrimitive.Root
                              htmlFor={itemId}
                              className={cn(
                                labelBaseClasses,
                                fieldState.error && 'text-red-600'
                              )}
                            >
                              Count In Stock
                            </LabelPrimitive.Root>
                            <input
                              id={itemId}
                              type='number'
                              aria-invalid={!!fieldState.error}
                              aria-describedby={fieldState.error ? messageId : undefined}
                              className={inputBaseClasses}
                              placeholder='Enter count in stock'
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

                  <Controller
                    control={form.control}
                    name={`variants.${index}.images`}
                    render={({ field, fieldState }) => {
                      const itemId = `${baseId}-variants-${index}-images-form-item`
                      const messageId = `${baseId}-variants-${index}-images-form-item-message`
                      return (
                        <div className='space-y-2 w-full'>
                          <LabelPrimitive.Root
                            htmlFor={itemId}
                            className={cn(
                              labelBaseClasses,
                              fieldState.error && 'text-red-600'
                            )}
                          >
                            Images
                          </LabelPrimitive.Root>
                          <div className='text-main'>
                            <div className='p-2 sm:p-6 pt-0 mt-2 min-h-24'>
                              <MultiImageUpload
                                entity='product'
                                value={field.value ?? []}
                                onChange={field.onChange}
                              />
                            </div>
                          </div>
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
              </div>
            ))}
          </div>

          <div className='max-w-md'>
            <Controller
              control={form.control}
              name='tags'
              render={({ field, fieldState }) => {
                const itemId = `${baseId}-tags-form-item`
                const messageId = `${baseId}-tags-form-item-message`
                return (
                  <div className='space-y-2 w-full'>
                    <LabelPrimitive.Root
                      htmlFor={itemId}
                      className={cn(
                        labelBaseClasses,
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Tags
                    </LabelPrimitive.Root>
                    <TagsInput value={field.value} onChange={field.onChange} />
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

          <div>
            <Controller
              control={form.control}
              name='description'
              render={({ field, fieldState }) => {
                const itemId = `${baseId}-description-form-item`
                const messageId = `${baseId}-description-form-item-message`
                return (
                  <div className='space-y-2 w-full'>
                    <LabelPrimitive.Root
                      htmlFor={itemId}
                      className={cn(
                        labelBaseClasses,
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Description
                    </LabelPrimitive.Root>
                    <TiptapEditor
                      value={field.value || ''}
                      onChange={field.onChange}
                      placeholder='Write property description...'
                      entity='product'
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
          <div className='max-w-xs'>
            <Controller
              control={form.control}
              name='status'
              render={({ field, fieldState }) => {
                const itemId = `${baseId}-status-form-item`
                const messageId = `${baseId}-status-form-item-message`
                return (
                  <div className='space-y-2 w-full'>
                    <LabelPrimitive.Root
                      htmlFor={itemId}
                      className={cn(
                        labelBaseClasses,
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Status
                    </LabelPrimitive.Root>
                    <SelectPrimitive.Root
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectPrimitive.Trigger
                        id={itemId}
                        aria-invalid={!!fieldState.error}
                        aria-describedby={fieldState.error ? messageId : undefined}
                        className='flex h-9 w-full max-w-md items-center justify-between whitespace-nowrap rounded-md border border-main bg-transparent px-3 py-2 text-sm ring-offset-gray-light placeholder:text-main focus:outline-none focus:ring-1 focus:ring-main disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1'
                      >
                        <SelectPrimitive.Value placeholder='Select status' />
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
                            <SelectPrimitive.Item
                              value='public'
                              className='relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-secondary focus:text-main data-[disabled]:pointer-events-none data-[disabled]:opacity-50'
                            >
                              <span className='absolute right-2 flex h-3.5 w-3.5 items-center justify-center'>
                                <SelectPrimitive.ItemIndicator>
                                  <Check className='h-4 w-4' />
                                </SelectPrimitive.ItemIndicator>
                              </span>
                              <SelectPrimitive.ItemText>Public</SelectPrimitive.ItemText>
                            </SelectPrimitive.Item>
                            <SelectPrimitive.Item
                              value='draft'
                              className='relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-secondary focus:text-main data-[disabled]:pointer-events-none data-[disabled]:opacity-50'
                            >
                              <span className='absolute right-2 flex h-3.5 w-3.5 items-center justify-center'>
                                <SelectPrimitive.ItemIndicator>
                                  <Check className='h-4 w-4' />
                                </SelectPrimitive.ItemIndicator>
                              </span>
                              <SelectPrimitive.ItemText>Draft</SelectPrimitive.ItemText>
                            </SelectPrimitive.Item>
                            <SelectPrimitive.Item
                              value='delete'
                              className='relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-secondary focus:text-main data-[disabled]:pointer-events-none data-[disabled]:opacity-50'
                            >
                              <span className='absolute right-2 flex h-3.5 w-3.5 items-center justify-center'>
                                <SelectPrimitive.ItemIndicator>
                                  <Check className='h-4 w-4' />
                                </SelectPrimitive.ItemIndicator>
                              </span>
                              <SelectPrimitive.ItemText>Delete</SelectPrimitive.ItemText>
                            </SelectPrimitive.Item>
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
          <div>
            <button
              type='submit'
              disabled={form.formState.isSubmitting}
              className={cn(
                buttonBaseClasses,
                buttonDefaultClasses,
                'h-11 px-8 button col-span-2 w-full'
              )}
            >
              {form.formState.isSubmitting
                ? 'Submitting...'
                : `${type} Product `}
            </button>
          </div>
        </form>
      </FormProvider>

      <DialogPrimitive.Root
        open={quickAddOpen}
        onOpenChange={(open) => {
          setQuickAddOpen(open)
          if (!open) {
            quickCategoryForm.reset({ name: '', imageUrl: '' })
          }
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className='fixed inset-0 z-50 bg-dark/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0' />
          <DialogPrimitive.Content className='fixed left-[50%] top-[50%] z-50 grid w-full max-w-sm translate-x-[-50%] translate-y-[-50%] gap-4 border bg-gray-light p-6 duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg'>
            <div className='flex flex-col space-y-1.5 text-center sm:text-left'>
              <DialogPrimitive.Title className='text-lg font-semibold leading-none tracking-tight'>
                New Product Category
              </DialogPrimitive.Title>
            </div>
            <form
              onSubmit={quickCategoryForm.handleSubmit(handleQuickAdd)}
              className='space-y-4'
            >
              <input
                autoFocus
                className={inputBaseClasses}
                placeholder='Category name'
                {...quickCategoryForm.register('name')}
              />
              <ImageUpload
                entity='category'
                value={quickImage}
                onChange={(key) => quickCategoryForm.setValue('imageUrl', key)}
                label='Upload image'
              />
              <div className='flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2'>
                <button
                  type='button'
                  className={cn(
                    buttonBaseClasses,
                    buttonOutlineClasses,
                    'h-10 px-5 py-2'
                  )}
                  onClick={() => setQuickAddOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  disabled={quickSaving}
                  className={cn(
                    buttonBaseClasses,
                    buttonDefaultClasses,
                    'h-10 px-5 py-2'
                  )}
                >
                  {quickSaving ? 'Adding...' : 'Add Category'}
                </button>
              </div>
            </form>
            <DialogPrimitive.Close className='absolute right-4 top-4 rounded-sm opacity-70 ring-offset-gray-light transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary data-[state=open]:text-main'>
              <X className='h-4 w-4' />
              <span className='sr-only'>Close</span>
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  )
}

export default ProductForm
