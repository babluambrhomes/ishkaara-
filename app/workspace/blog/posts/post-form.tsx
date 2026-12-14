'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import * as SelectPrimitive from '@radix-ui/react-select'
import { Check, ChevronDown, ChevronUp, Plus, X } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import {
  createBlogPost,
  updateBlogPost,
} from '@/lib/actions/blog.actions'
import {
  createCategory,
  getCategoriesByType,
} from '@/lib/actions/category.actions'
import { IPost } from '@/lib/models/blog-post.model'
import { ICategory } from '@/lib/models/category.model'
import { ImageUpload } from '@/components/shared/image-upload'
import { BlogPostInputSchema } from '@/lib/validator'
import { generateSlug } from '@/lib/utils'
import { IPostInput } from '@/types'
import { TiptapEditor } from '@/components/editor/tiptap-editor'

const postDefaultValues: IPostInput = {
  title: '',
  slug: '',
  image: '',
  category: '',
  tags: [],
  excerpt: '',
  content: '',
  date: new Date().toISOString().slice(0, 10),
  author: 'Lemon Fashion',
  status: 'draft',
}

type QuickCategoryFormValues = {
  name: string
}

const PostForm = ({
  type,
  post,
  postId,
  categories,
}: {
  type: 'Create' | 'Update'
  post?: IPost
  postId?: string
  categories: ICategory[]
}) => {
  const router = useRouter()
  const [categoryList, setCategoryList] = useState<ICategory[]>(categories)
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [quickSaving, setQuickSaving] = useState(false)

  const quickCategoryForm = useForm<QuickCategoryFormValues>({
    defaultValues: {
      name: '',
    },
  })

  const form = useForm<IPostInput>({
    resolver: zodResolver(BlogPostInputSchema),
    defaultValues:
      post && type === 'Update'
        ? {
            title: post.title,
            slug: post.slug,
            image: post.image,
            category: post.category,
            tags: post.tags,
            excerpt: post.excerpt,
            content: post.content,
            date: post.date,
            author: post.author,
            status: post.status,
          }
        : postDefaultValues,
  })

  const { toast } = useToast()
  const image = form.watch('image')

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
      type: 'blog',
      description: '',
      imageUrl: '',
      status: 'public',
    })
    setQuickSaving(false)
    if (!res.success) {
      toast({ variant: 'destructive', description: res.message })
      return
    }
    toast({ description: res.message })
    const list = await getCategoriesByType('blog')
    setCategoryList(list)
    const created = list.find((c) => c.name === name)
    if (created) form.setValue('category', created._id)
    setQuickAddOpen(false)
    quickCategoryForm.reset({ name: '' })
  }

  async function onSubmit(values: IPostInput) {
    if (type === 'Create') {
      const res = await createBlogPost(values)
      if (!res.success) {
        toast({
          variant: 'destructive',
          description: res.message,
        })
      } else {
        toast({
          description: res.message,
        })
        router.push('/workspace/blog/posts')
      }
    }
    if (type === 'Update') {
      if (!postId) {
        router.push('/workspace/blog/posts')
        return
      }
      const res = await updateBlogPost({ ...values, _id: postId })
      if (!res.success) {
        toast({
          variant: 'destructive',
          description: res.message,
        })
      } else {
        toast({
          description: res.message,
        })
        router.push('/workspace/blog/posts')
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
            name='title'
            render={({ field, fieldState }) => (
              <div className='space-y-2 w-full'>
                <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                  Title
                </label>
                <input
                  className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                  placeholder='Enter post title'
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
            name='slug'
            render={({ field, fieldState }) => (
              <div className='space-y-2 w-full'>
                <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                  Slug
                </label>
                <div className='relative'>
                  <input
                    placeholder='Enter post slug'
                    className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm pl-8'
                    {...field}
                  />
                  <button
                    type='button'
                    onClick={() => {
                      form.setValue('slug', generateSlug(form.getValues('title')))
                    }}
                    className='absolute right-2 top-2.5'
                  >
                    Generate
                  </button>
                </div>
                {fieldState.error?.message && (
                  <p className='text-[0.8rem] font-medium text-red-600'>
                    {String(fieldState.error.message)}
                  </p>
                )}
              </div>
            )}
          />
        </div>

        <div className='flex flex-col gap-5 md:flex-row'>
          <Controller
            control={form.control}
            name='category'
            render={({ field, fieldState }) => {
              return (
                <div className='space-y-2 w-full'>
                  <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                    Category
                  </label>
                  <div className='flex items-center gap-2'>
                    <SelectPrimitive.Root
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectPrimitive.Trigger className='flex h-9 w-full max-w-md items-center justify-between whitespace-nowrap rounded-md border border-main bg-transparent px-3 py-2 text-sm ring-offset-gray-light placeholder:text-main focus:outline-none focus:ring-1 focus:ring-main disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1'>
                        <SelectPrimitive.Value placeholder='Select category' />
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
                                <SelectPrimitive.ItemText>{c.name}</SelectPrimitive.ItemText>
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
                      className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 w-10 shrink-0'
                    >
                      <Plus className='h-4 w-4' />
                    </button>
                  </div>
                  {fieldState.error?.message && (
                    <p className='text-[0.8rem] font-medium text-red-600'>
                      {String(fieldState.error.message)}
                    </p>
                  )}
                </div>
              )
            }}
          />

          <Controller
            control={form.control}
            name='tags'
            render={({ field, fieldState }) => (
              <div className='space-y-2 w-full'>
                <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                  Tags
                </label>
                <input
                  className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                  placeholder='Comma separated, e.g. style, new-arrival'
                  value={field.value.join(', ')}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value
                        .split(',')
                        .map((tag) => tag.trim())
                        .filter(Boolean)
                    )
                  }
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

        <div className='flex flex-col gap-5 md:flex-row'>
          <Controller
            control={form.control}
            name='author'
            render={({ field, fieldState }) => (
              <div className='space-y-2 w-full'>
                <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                  Author
                </label>
                <input
                  className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                  placeholder='Enter author name'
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
            name='date'
            render={({ field, fieldState }) => (
              <div className='space-y-2 w-full'>
                <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                  Publish Date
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
         <div>
          <Controller
            control={form.control}
            name='image'
            render={({ fieldState }) => (
              <div className='space-y-2 w-full'>
                <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                  Cover Image
                </label>
                <div className='text-main'>
                  <div className='p-2 sm:p-6 pt-0 mt-2 min-h-24'>
                    <ImageUpload
                      entity='blog'
                      value={image}
                      onChange={(key) => form.setValue('image', key)}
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
        </div>

        <div className='flex flex-col gap-5 md:flex-row'>
          <Controller
            control={form.control}
            name='excerpt'
            render={({ field, fieldState }) => (
              <div className='space-y-2 w-full'>
                <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                  Excerpt
                </label>
                <TiptapEditor
                  value={field.value || ''}
                  onChange={field.onChange}
                  placeholder='Short summary shown on the blog listing'
                  entity='blog'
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

       

        <div>
          <Controller
            control={form.control}
            name='content'
            render={({ field, fieldState }) => (
              <div className='space-y-2 w-full'>
                <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                  Content
                </label>
                <TiptapEditor
                  value={field.value || ''}
                  onChange={field.onChange}
                  placeholder='Write your post content...'
                  entity='blog'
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

        <div className='max-w-xs'>
          <Controller
            control={form.control}
            name='status'
            render={({ field, fieldState }) => (
              <div className='space-y-2 w-full'>
                <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70${fieldState.error ? ' text-red-600' : ''}`}>
                  Status
                </label>
                <SelectPrimitive.Root value={field.value} onValueChange={field.onChange}>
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
        </div>

        <div>
          <button
            type='submit'
            disabled={form.formState.isSubmitting}
            className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-11 px-8 button col-span-2 w-full'
          >
            {form.formState.isSubmitting ? 'Submitting...' : `${type} Post`}
          </button>
        </div>
      </form>
      </FormProvider>

      <DialogPrimitive.Root
        open={quickAddOpen}
        onOpenChange={(open) => {
          setQuickAddOpen(open)
          if (!open) {
            quickCategoryForm.reset({ name: '' })
          }
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className='fixed inset-0 z-50 bg-dark/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0' />
          <DialogPrimitive.Content className='fixed left-[50%] top-[50%] z-50 grid w-full max-w-sm translate-x-[-50%] translate-y-[-50%] gap-4 border bg-gray-light p-6 duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg'>
            <div className='flex flex-col space-y-1.5 text-center sm:text-left'>
              <DialogPrimitive.Title className='text-lg font-semibold leading-none tracking-tight'>
                New Blog Category
              </DialogPrimitive.Title>
            </div>
            <form
              onSubmit={quickCategoryForm.handleSubmit(handleQuickAdd)}
              className='space-y-4'
            >
              <input
                autoFocus
                placeholder='Category name'
                className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                {...quickCategoryForm.register('name')}
              />
              <div className='flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2'>
                <button
                  type='button'
                  onClick={() => setQuickAddOpen(false)}
                  className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 px-5 py-2'
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  disabled={quickSaving}
                  className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-10 px-5 py-2'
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

export default PostForm