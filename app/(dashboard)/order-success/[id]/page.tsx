import { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ArrowRight, CheckCircle2, CreditCard, ShoppingBag, Truck } from 'lucide-react'

import { auth } from '@/auth'
import OrderItemImages from '@/components/shared/order/order-item-images'
import ProductPrice from '@/components/shared/product/product-price'
import { getOrderById } from '@/lib/actions/order.actions'
import { formatDateTime, formatId } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Order Confirmed',
}

export default async function OrderSuccessPage(props: {
  params: Promise<{ id: string }>
}) {
  const { id } = await props.params
  const session = await auth()
  const order = await getOrderById(id)
  if (!order) notFound()

  const orderUserId =
    typeof order.user === 'object' ? order.user?._id : order.user
  const isOwner = !!orderUserId && orderUserId === session?.user?.id
  if (session?.user?.role !== 'Admin' && !isOwner) notFound()

  const isCod = order.payment.method === 'Cash On Delivery'
  if (!isCod && order.payment.status !== 'paid')
    redirect(`/order-failed/${order._id}`)

  const itemCount = order.items.reduce(
    (count, item) => count + item.quantity,
    0
  )

  return (
    <div className='mx-auto max-w-2xl px-4 py-12 sm:px-6'>
      <div className='text-main overflow-hidden rounded-3xl border-main/60 bg-light '>
        <div className='h-2 bg-gradient-to-r from-main via-dark to-oranges' />
        <div className='p-2 sm:p-6 pt-0 flex flex-col items-center px-6 py-10 text-center'>
          <span className='flex h-20 w-20 items-center justify-center rounded-circle bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60'>
            <CheckCircle2 className='h-11 w-11' />
          </span>
          <h1 className='mt-6 text-2xl font-extrabold tracking-tight sm:text-3xl'>
            {isCod ? 'Order Confirmed!' : 'Payment Successful!'}
          </h1>
          <p className='mt-2 max-w-md text-sm text-main'>
            {isCod
              ? 'Thank you for your order. Please keep the exact amount ready for cash on delivery.'
              : 'Your payment was received and your order is confirmed. We are now processing it.'}
          </p>

          <div className='mt-6 flex flex-wrap items-center justify-center gap-3'>
            <span className='inline-flex items-center gap-2 rounded-full border border-main/60 bg-secondary/40 px-3 py-1.5 text-sm font-semibold'>
              <ShoppingBag className='h-4 w-4 text-main' />
              {formatId(order._id)}
            </span>
            <span className='inline-flex items-center gap-2 rounded-full border border-main/60 bg-secondary/40 px-3 py-1.5 text-sm font-semibold'>
              <CreditCard className='h-4 w-4 text-main' />
              {order.payment.method}
            </span>
          </div>
        </div>

        <div className='border-t border-main/60 bg-secondary/20 px-6 py-6'>
          <div className='flex items-center justify-between gap-4'>
            <OrderItemImages items={order.items} />
            <span className='text-sm text-main'>
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          <dl className='mt-6 space-y-3 text-sm'>
            <div className='flex items-center justify-between'>
              <dt className='text-main'>Order date</dt>
              <dd className='font-semibold'>
                {formatDateTime(order.createdAt!).dateTime}
              </dd>
            </div>
            <div className='flex items-center justify-between'>
              <dt className='flex items-center gap-1.5 text-main'>
                <Truck className='h-4 w-4' />
                Expected delivery
              </dt>
              <dd className='font-semibold'>
                {formatDateTime(order.expectedDeliveryDate).dateOnly}
              </dd>
            </div>
            <div className='flex items-center justify-between border-t border-main/60 pt-3'>
              <dt className='font-bold'>Total</dt>
              <dd className='text-base font-bold text-main'>
                <ProductPrice price={order.totalPrice} plain />
              </dd>
            </div>
          </dl>
        </div>

        <div className='flex flex-col gap-3 px-6 pb-8 sm:flex-row'>
          <Link
            href={`/account/orders/${order._id}`}
            className='inline-flex items-center justify-center whitespace-nowrap text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main px-5 py-2 h-11 flex-1 rounded-full gap-2'
          >
            View your order
            <ArrowRight className='h-4 w-4' />
          </Link>
          <Link
            href='/search'
            className='inline-flex items-center justify-center whitespace-nowrap text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main px-5 py-2 h-11 flex-1 rounded-full gap-2'
          >
            <ShoppingBag className='h-4 w-4' />
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  )
}
