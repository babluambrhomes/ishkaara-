import { Metadata } from 'next'
import Link from 'next/link'

import { auth } from '@/auth'
import Pagination from '@/components/shared/pagination'
import ProductPrice from '@/components/shared/product/product-price'
import { getAllPaymentsForAdmin } from '@/lib/actions/payment.actions'
import { isStaffRole } from '@/lib/roles'
import { formatDateTime, formatId } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Workspace Payments',
}

type PaymentRow = {
  _id: string
  method?: string
  provider?: string
  status?: string
  amount?: number
  currency?: string
  gatewayOrderId?: string
  gatewayPaymentId?: string
  createdAt?: string | Date
  paidAt?: string | Date
  user?: { name?: string; email?: string; phone?: string } | string
  order?:
    | { _id: string; totalPrice?: number; status?: string; createdAt?: string | Date }
    | string
}

export default async function PaymentsPage(props: {
  searchParams: Promise<{ page?: string }>
}) {
  const searchParams = await props.searchParams
  const page = searchParams.page || '1'

  const session = await auth()
  if (!isStaffRole(session?.user.role)) throw new Error('Staff permission required')

  const payments = await getAllPaymentsForAdmin({ page: Number(page) })
  const data = payments.data as unknown as PaymentRow[]

  return (
    <div className='space-y-2'>
      <h1 className='h1-bold'>Payments</h1>
      <div className='overflow-x-auto'>
        <div className='relative w-full overflow-auto'>
          <table className='w-full caption-bottom text-sm'>
            <thead className='[&_tr]:border-b'>
              <tr className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                <th className='h-10 px-2 text-left align-middle font-medium text-main'>Date</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main'>Order</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main'>User</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main'>Amount</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main'>Method</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main'>Provider</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main'>Status</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main'>Txn</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main'>Action</th>
              </tr>
            </thead>
            <tbody className='[&_tr:last-child]:border-0'>
              {data.map((payment) => {
                const order =
                  payment.order && typeof payment.order === 'object'
                    ? payment.order
                    : null
                const user =
                  payment.user && typeof payment.user === 'object'
                    ? payment.user
                    : null
                return (
                  <tr
                    key={payment._id}
                    className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'
                  >
                    <td className='p-2 align-middle'>
                      {payment.createdAt
                        ? formatDateTime(new Date(payment.createdAt)).dateTime
                        : '-'}
                    </td>
                    <td className='p-2 align-middle'>
                      {order?._id ? (
                        <Link
                          href={`/workspace/orders/${order._id}`}
                          className='underline'
                        >
                          {formatId(order._id)}
                        </Link>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className='p-2 align-middle'>
                      <div>{user?.name || 'Deleted User'}</div>
                      {user?.email && (
                        <div className='text-xs text-main/70'>{user.email}</div>
                      )}
                    </td>
                    <td className='p-2 align-middle'>
                      <ProductPrice price={Number(payment.amount || 0)} plain />
                    </td>
                    <td className='p-2 align-middle'>{payment.method || '-'}</td>
                    <td className='p-2 align-middle capitalize'>
                      {payment.provider || '-'}
                    </td>
                    <td className='p-2 align-middle capitalize'>
                      {payment.status || '-'}
                    </td>
                    <td className='p-2 align-middle text-xs'>
                      {payment.gatewayPaymentId || payment.gatewayOrderId || '-'}
                    </td>
                    <td className='p-2 align-middle'>
                      <Link
                        href={`/workspace/payments/${payment._id}`}
                        className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 border border-main bg-gray-light hover:bg-secondary hover:text-main h-8 px-3'
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                )
              })}
              {data.length === 0 && (
                <tr>
                  <td className='p-4 text-center text-main/70' colSpan={9}>
                    No payments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {payments.totalPages > 1 && (
          <Pagination page={page} totalPages={payments.totalPages} />
        )}
      </div>
    </div>
  )
}
