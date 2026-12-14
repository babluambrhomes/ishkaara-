import { Metadata } from 'next'
import Link from 'next/link'

import { auth } from '@/auth'
import DeleteDialog from '@/components/shared/delete-dialog'
import Pagination from '@/components/shared/pagination'
import { deleteOrder, getAllOrders } from '@/lib/actions/order.actions'
import { formatDateTime, formatId } from '@/lib/utils'
import { IOrderList } from '@/types'
import { isStaffRole } from '@/lib/roles'
import ProductPrice from '@/components/shared/product/product-price'
import OrderStatusBadge from '@/components/shared/order/order-status-badge'

export const metadata: Metadata = {
  title: 'Workspace Orders',
}
export default async function OrdersPage(props: {
  searchParams: Promise<{ page: string }>
}) {
  const searchParams = await props.searchParams

  const { page = '1' } = searchParams

  const session = await auth()
  if (!isStaffRole(session?.user.role))
    throw new Error('Staff permission required')

  const orders = await getAllOrders({
    page: Number(page),
  })
  return (
    <div className='space-y-2'>
      <h1 className='h1-bold'>Orders</h1>
      <div className='overflow-x-auto'>
        <div className='relative w-full overflow-auto'>
          <table className='w-full caption-bottom text-sm'>
            <thead className='[&_tr]:border-b'>
              <tr className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Id</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Date</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Buyer</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Total</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Status</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Payment</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Actions</th>
              </tr>
            </thead>
            <tbody className='[&_tr:last-child]:border-0'>
              {orders.data.map((order: IOrderList) => (
                <tr key={order._id} className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                  <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>{formatId(order._id)}</td>
                  <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                    {formatDateTime(order.createdAt!).dateTime}
                  </td>
                  <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                    {order.user ? order.user.name : 'Deleted User'}
                  </td>
                  <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                    {' '}
                    <ProductPrice price={order.totalPrice} plain />
                  </td>
                  <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                    {order.payment.status === 'paid'
                      ? 'Paid'
                      : order.payment.status}
                  </td>
                  <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] flex gap-1'>
                    <Link
                      href={`/workspace/orders/${order._id}`}
                      className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-8 px-3'
                    >
                      Details
                    </Link>
                    <DeleteDialog id={order._id} action={deleteOrder} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {orders.totalPages > 1 && (
          <Pagination page={page} totalPages={orders.totalPages!} />
        )}
      </div>
    </div>
  )
}
