'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import * as SelectPrimitive from '@radix-ui/react-select'
import { Calendar, Check, ChevronDown, StarIcon, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Controller, FormProvider, SubmitHandler, useForm } from 'react-hook-form'
import { useInView } from 'react-intersection-observer'
import { z } from 'zod'

import Rating from '@/components/shared/product/rating'
import { useToast } from '@/hooks/use-toast'
import {
  createUpdateReview,
  getReviewByProductId,
  getReviews,
} from '@/lib/actions/review.actions'
import { ReviewInputSchema } from '@/lib/validator'
import RatingSummary from '@/components/shared/product/rating-summary'
import { IProductDisplay } from '@/types'
import { IReviewDetails } from '@/types'

const reviewFormDefaultValues = {
  title: '',
  comment: '',
  rating: 0,
}

export default function ReviewList({
  userId,
  product,
}: {
  userId: string | undefined
  product: IProductDisplay
}) {
  const [page, setPage] = useState(2)
  const [totalPages, setTotalPages] = useState(0)
  const [reviews, setReviews] = useState<IReviewDetails[]>([])
  const { ref, inView } = useInView({ triggerOnce: true })
  const reload = async () => {
    try {
      const res = await getReviews({ productId: product._id, limit: 5, page: 1 })
      setReviews([...res.data])
      setTotalPages(res.totalPages)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
      toast({
        variant: 'destructive',
        description: 'Error in fetching reviews',
      })
    }
  }

  const loadMoreReviews = async () => {
    if (totalPages !== 0 && page > totalPages) return
    setLoadingReviews(true)
    const res = await getReviews({ productId: product._id, limit: 5, page })
    setLoadingReviews(false)
    setReviews([...reviews, ...res.data])
    setTotalPages(res.totalPages)
    setPage(page + 1)
  }

  const [loadingReviews, setLoadingReviews] = useState(false)
  useEffect(() => {
    const loadReviews = async () => {
      setLoadingReviews(true)
      const res = await getReviews({ productId: product._id, limit: 5, page: 1 })
      setReviews([...res.data])
      setTotalPages(res.totalPages)
      setLoadingReviews(false)
    }

    if (inView) {
      loadReviews()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView])

  type CustomerReview = z.infer<typeof ReviewInputSchema>
  const form = useForm<CustomerReview>({
    resolver: zodResolver(ReviewInputSchema),
    defaultValues: reviewFormDefaultValues,
  })
  const [open, setOpen] = useState(false)
  const { toast } = useToast()
  const onSubmit: SubmitHandler<CustomerReview> = async (values) => {
    const res = await createUpdateReview({
      data: { ...values, product: product._id },
      path: `/product/${product.slug}`,
    })
    if (!res.success)
      return toast({
        variant: 'destructive',
        description: res.message,
      })
    setOpen(false)
    reload()
    toast({
      description: res.message,
    })
  }

  const handleOpenForm = async () => {
    form.setValue('product', product._id)
    form.setValue('user', userId!)
    form.setValue('isVerifiedPurchase', true)
    const review = await getReviewByProductId({ productId: product._id })
    if (review) {
      form.setValue('title', review.title)
      form.setValue('comment', review.comment)
      form.setValue('rating', review.rating)
    }
    setOpen(true)
  }
  return (
    <div className='space-y-2'>
      {reviews.length === 0 && <div>No reviews yet</div>}

      <div className='grid grid-cols-1 md:grid-cols-4 gap-8'>
        <div className='flex flex-col gap-2'>
          {reviews.length !== 0 && (
            <RatingSummary
              avgRating={product.avgRating}
              numReviews={product.numReviews}
              ratingDistribution={product.ratingDistribution}
            />
          )}
          <div role='separator' className='shrink-0 bg-main h-[1px] w-full my-3' />
          <div className='space-y-3'>
            <h3 className='font-bold text-lg lg:text-xl'>
              Review this product
            </h3>
            <p className='text-sm'>
              Share your thoughts with other customers
            </p>
            {userId ? (
              <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
                <button
                  type='button'
                  onClick={handleOpenForm}
                  className='inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 px-5 py-2 rounded-full w-full'
                >
                  Write a customer review
                </button>

                <DialogPrimitive.Portal>
                  <DialogPrimitive.Overlay className='fixed inset-0 z-50 bg-dark/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0' />
                  <DialogPrimitive.Content className='fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-gray-light p-6 duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg sm:max-w-[425px]'>
                    <FormProvider {...form}>
                      <form method='post' onSubmit={form.handleSubmit(onSubmit)}>
                        <div className='flex flex-col space-y-1.5 text-center sm:text-left'>
                          <DialogPrimitive.Title className='text-lg font-semibold leading-none tracking-tight'>
                            Write a customer review
                          </DialogPrimitive.Title>
                          <DialogPrimitive.Description className='text-sm text-main'>
                            Share your thoughts with other customers
                          </DialogPrimitive.Description>
                        </div>
                        <div className='grid gap-4 py-4'>
                          <div className='flex flex-col gap-5'>
                            <Controller
                              control={form.control}
                              name='title'
                              render={({ field, fieldState }) => (
                                <div className='space-y-2 w-full'>
                                  <label className={`text-sm font-medium leading-none ${fieldState.error ? 'text-red-600' : ''}`}>
                                    Title
                                  </label>
                                  <input
                                    placeholder='Enter title'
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
                              name='comment'
                              render={({ field, fieldState }) => (
                                <div className='space-y-2 w-full'>
                                  <label className={`text-sm font-medium leading-none ${fieldState.error ? 'text-red-600' : ''}`}>
                                    Comment
                                  </label>
                                  <textarea
                                    placeholder='Enter comment'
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
                          </div>
                          <div>
                            <Controller
                              control={form.control}
                              name='rating'
                              render={({ field, fieldState }) => (
                                <div className='space-y-2'>
                                  <label className={`text-sm font-medium leading-none ${fieldState.error ? 'text-red-600' : ''}`}>
                                    Rating
                                  </label>
                                  <SelectPrimitive.Root
                                    onValueChange={field.onChange}
                                    value={field.value.toString()}
                                  >
                                    <SelectPrimitive.Trigger className='flex h-9 w-full max-w-md items-center justify-between whitespace-nowrap rounded-md border border-main bg-transparent px-3 py-2 text-sm ring-offset-gray-light placeholder:text-main focus:outline-none focus:ring-1 focus:ring-main disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1'>
                                      <SelectPrimitive.Value placeholder='Select a rating' />
                                      <SelectPrimitive.Icon asChild>
                                        <ChevronDown className='h-4 w-4 opacity-50' />
                                      </SelectPrimitive.Icon>
                                    </SelectPrimitive.Trigger>
                                    <SelectPrimitive.Portal>
                                      <SelectPrimitive.Content
                                        position='popper'
                                        className='relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-light text-main data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1'
                                      >
                                        <SelectPrimitive.Viewport className='p-1 h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]'>
                                          {Array.from({ length: 5 }).map(
                                            (_, index) => (
                                              <SelectPrimitive.Item
                                                key={index}
                                                value={(index + 1).toString()}
                                                className='relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-secondary focus:text-main data-[disabled]:pointer-events-none data-[disabled]:opacity-50'
                                              >
                                                <span className='absolute right-2 flex h-3.5 w-3.5 items-center justify-center'>
                                                  <SelectPrimitive.ItemIndicator>
                                                    <Check className='h-4 w-4' />
                                                  </SelectPrimitive.ItemIndicator>
                                                </span>
                                                <SelectPrimitive.ItemText>
                                                  <div className='flex items-center gap-1'>
                                                    {index + 1}{' '}
                                                    <StarIcon className='h-4 w-4' />
                                                  </div>
                                                </SelectPrimitive.ItemText>
                                              </SelectPrimitive.Item>
                                            )
                                          )}
                                        </SelectPrimitive.Viewport>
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
                        </div>

                        <div className='flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2'>
                          <button
                            type='submit'
                            disabled={form.formState.isSubmitting}
                            className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-11 px-8'
                          >
                            {form.formState.isSubmitting
                              ? 'Submitting...'
                              : 'Submit'}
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
            ) : (
              <div>
                Please{' '}
                <Link
                  href={`/sign-in?callbackUrl=/product/${product.slug}`}
                  className='highlight-link'
                >
                  sign in
                </Link>{' '}
                to write a review
              </div>
            )}
          </div>
        </div>
        <div className='md:col-span-3 flex flex-col gap-3'>
          {reviews.map((review: IReviewDetails) => (
            <div
              key={review._id}
              className='text-main rounded-2xl border-main/60 bg-light'
            >
              <div className='flex flex-col space-y-1.5 p-6 pb-3'>
                <div className='flex flex-wrap items-center justify-between gap-3'>
                  <div className='flex items-center gap-3'>
                    <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-circle bg-secondary text-sm font-semibold text-main'>
                      {(review.user ? review.user.name : 'Anonymous')
                        .charAt(0)
                        .toUpperCase()}
                    </span>
                    <div>
                      <div className='text-sm font-semibold leading-tight tracking-tight'>
                        {review.user ? review.user.name : 'Deleted User'}
                      </div>
                      <div className='mt-0.5 flex items-center gap-1 text-xs font-medium text-main'>
                        <Check className='h-3.5 w-3.5' />
                        Verified Purchase
                      </div>
                    </div>
                  </div>
                  <div className='flex items-center gap-1'>
                    <Rating rating={review.rating} />
                  </div>
                </div>
              </div>
              <div className='p-2 sm:p-6 space-y-2 pt-0'>
                <p className='font-semibold leading-snug'>{review.title}</p>

                <div className='flex w-full justify-between gap-1'>
                  <div className='text-main text-sm max-w-[80%] leading-6'>
                    {review.comment}
                  </div>
                  <div className='flex items-center gap-1.5 text-xs text-main'>
                    <Calendar className='h-3.5 w-3.5' />
                    {new Date(review.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
          <div ref={ref}>
            {page <= totalPages && (
              <button
                type='button'
                onClick={loadMoreReviews}
                className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 text-main underline-offset-4 hover:underline h-10 px-5 py-2'
              >
                See more reviews
              </button>
            )}

            {page < totalPages && loadingReviews && 'Loading...'}
          </div>
        </div>
      </div>
    </div>
  )
}
