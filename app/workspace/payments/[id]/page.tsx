import Link from 'next/link'
import { notFound } from 'next/navigation'

import { auth } from '@/auth'
import ProductPrice from '@/components/shared/product/product-price'
import { getPaymentById } from '@/lib/actions/payment.actions'
import { isStaffRole } from '@/lib/roles'
import { formatDateTime, formatId } from '@/lib/utils'

export const metadata = {
  title: 'Workspace Payment Details',
}

type PaymentDetail = {
  _id: string
  method?: string
  provider?: string
  status?: string
  amount?: number
  currency?: string
  gatewayOrderId?: string
  gatewayPaymentId?: string
  gatewaySignature?: string
  email?: string
  note?: string
  createdAt?: string | Date
  updatedAt?: string | Date
  paidAt?: string | Date
  result?: {
    id?: string
    status?: string
    email_address?: string
    pricePaid?: string
    razorpay_order_id?: string
    razorpay_payment_id?: string
    razorpay_signature?: string
  }
  user?: { _id?: string; name?: string; email?: string; phone?: string; role?: string } | string
  order?:
    | {
        _id: string
        totalPrice?: number
        status?: string
        createdAt?: string | Date
        itemsPrice?: number
        shippingPrice?: number
        taxPrice?: number
        payment?: { method?: string; status?: string }
      }
    | string
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className='text-xs uppercase tracking-wide text-main/60'>{label}</div>
      <div className='mt-1 text-sm font-medium break-words'>{value || '-'}</div>
    </div>
  )
}

export default async function PaymentDetailsPage(props: {
  params: Promise<{ id: string }>
}) {
  const params = await props.params
  const session = await auth()
  if (!isStaffRole(session?.user?.role)) notFound()

  const payment = (await getPaymentById(params.id)) as unknown as PaymentDetail | null
  if (!payment) notFound()

  const order = payment.order && typeof payment.order === 'object' ? payment.order : null
  const user = payment.user && typeof payment.user === 'object' ? payment.user : null

  return (
    <main className='max-w-6xl mx-auto p-4 space-y-4'>
      <div className='flex mb-2'>
        <Link href='/workspace/payments'>Payments</Link>
        <span className='mx-1'>›</span>
        <span>{formatId(payment._id)}</span>
      </div>

      <div className='grid gap-4 md:grid-cols-2'>
        <section className='rounded-xl border border-main/20 bg-light p-4 space-y-4'>
          <h2 className='font-semibold text-lg'>Payment Details</h2>
          <div className='grid gap-4 sm:grid-cols-2'>
            <Field label='Payment ID' value={payment._id} />
            <Field label='Status' value={<span className='capitalize'>{payment.status}</span>} />
            <Field label='Method' value={payment.method} />
            <Field label='Provider' value={<span className='capitalize'>{payment.provider}</span>} />
            <Field
              label='Amount'
              value={<ProductPrice price={Number(payment.amount || 0)} plain />}
            />
            <Field label='Currency' value={payment.currency || 'INR'} />
            <Field
              label='Created'
              value={payment.createdAt ? formatDateTime(new Date(payment.createdAt)).dateTime : '-'}
            />
            <Field
              label='Paid At'
              value={payment.paidAt ? formatDateTime(new Date(payment.paidAt)).dateTime : '-'}
            />
            <Field label='Gateway Order ID' value={payment.gatewayOrderId} />
            <Field label='Gateway Payment ID' value={payment.gatewayPaymentId} />
            <Field label='Email' value={payment.email || payment.result?.email_address} />
            <Field label='Result Txn ID' value={payment.result?.id} />
          </div>
          <Field label='Gateway Signature' value={payment.gatewaySignature} />
          {payment.note && <Field label='Note' value={payment.note} />}
        </section>

        <section className='rounded-xl border border-main/20 bg-light p-4 space-y-4'>
          <h2 className='font-semibold text-lg'>User & Order</h2>
          <div className='grid gap-4 sm:grid-cols-2'>
            <Field label='User Name' value={user?.name} />
            <Field label='User Email' value={user?.email} />
            <Field label='User Phone' value={user?.phone} />
            <Field label='User Role' value={user?.role} />
            <Field
              label='Order'
              value={
                order?._id ? (
                  <Link href={`/workspace/orders/${order._id}`} className='underline'>
                    {formatId(order._id)}
                  </Link>
                ) : (
                  '-'
                )
              }
            />
            <Field label='Order Status' value={<span className='capitalize'>{order?.status}</span>} />
            <Field
              label='Order Total'
              value={order ? <ProductPrice price={Number(order.totalPrice || 0)} plain /> : '-'}
            />
            <Field label='Order Payment Status' value={order?.payment?.status} />
          </div>
        </section>
      </div>

      {payment.result && (
        <section className='rounded-xl border border-main/20 bg-light p-4'>
          <h2 className='font-semibold text-lg mb-3'>Gateway Result</h2>
          <pre className='text-xs overflow-auto whitespace-pre-wrap break-words'>
            {JSON.stringify(payment.result, null, 2)}
          </pre>
        </section>
      )}
    </main>
  )
}
