'use client'
import {
  ArrowUpRight,
  BadgeDollarSign,
  Barcode,
  CreditCard,
  Users,
} from 'lucide-react'

import Link from 'next/link'
import { cn, calculatePastDate, formatDateTime, formatNumber } from '@/lib/utils'

import SalesCategoryPieChart from './sales-category-pie-chart'

import React, { useEffect, useState, useTransition } from 'react'
import { DateRange } from 'react-day-picker'
import { getOrderSummary } from '@/lib/actions/order.actions'
import SalesAreaChart from './sales-area-chart'
import { CalendarDateRangePicker } from './date-range-picker'
import { IOrderList } from '@/types'
import ProductPrice from '@/components/shared/product/product-price'
import TableChart from './table-chart'

function StatCard({
  title,
  value,
  icon: Icon,
  linkHref,
  linkLabel,
  tint,
  glow,
}: {
  title: string
  value: React.ReactNode
  icon: React.ElementType
  linkHref: string
  linkLabel: string
  tint: string
  glow: string
}) {
  return (
    <div className='text-main group relative overflow-hidden rounded-2xl border-main/60 transition-all duration-300 hover:-translate-y-0.5 '>
      <div
        className={cn(
          'pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-circle blur-2xl',
          glow
        )}
      />
      <div className='p-6 relative flex flex-row items-center justify-between space-y-0 pb-3'>
        <div className='leading-none tracking-tight text-sm font-medium text-main'>
          {title}
        </div>
        <span
          className={cn(
            'flex h-10 w-10 items-center justify-center  transition-transform duration-300 group-hover:scale-110',
            tint
          )}
        >
          <Icon className='h-5 w-5' />
        </span>
      </div>
      <div className='p-2 sm:p-6 pt-0 relative'>
        <div className='text-2xl font-bold tracking-tight lg:text-3xl'>
          {value}
        </div>
        <Link
          href={linkHref}
          className='mt-2 inline-flex items-center gap-1 text-xs font-medium text-main hover:underline'
        >
          {linkLabel}
          <ArrowUpRight className='h-3 w-3' />
        </Link>
      </div>
    </div>
  )
}

export default function OverviewReport({ isAdmin }: { isAdmin: boolean }) {
  const [date, setDate] = useState<DateRange | undefined>({
    from: calculatePastDate(30),
    to: new Date(),
  })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<{ [key: string]: any }>()

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isPending, startTransition] = useTransition()
  useEffect(() => {
    if (date) {
      startTransition(async () => {
        setData(await getOrderSummary(date))
      })
    }
  }, [date])

  if (!data)
    return (
      <div className='space-y-6'>
        <div className='flex items-center justify-between'>
          <div className='animate-pulse bg-main/10 h-9 w-40 rounded-lg' />
          <div className='animate-pulse bg-main/10 h-10 w-56 rounded-lg' />
        </div>

        {/* First Row */}
        <div
          className={cn(
            'grid grid-cols-2 gap-4',
            isAdmin ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
          )}
        >
          {[...Array(4)].map((_, index) => (
            <div key={index} className='animate-pulse bg-main/10 h-36 rounded-2xl' />
          ))}
        </div>

        {/* Second Row */}
        {isAdmin && <div className='animate-pulse bg-main/10 h-[30rem] rounded-2xl' />}

        {/* Third Row */}
        <div className={cn('grid gap-4', isAdmin && 'md:grid-cols-2')}>
          {[...Array(2)].map((_, index) => (
            <div key={index} className='animate-pulse bg-main/10 h-72 rounded-2xl' />
          ))}
        </div>

        {/* Fourth Row */}
        <div className='grid gap-4 md:grid-cols-2'>
          {[...Array(2)].map((_, index) => (
            <div key={index} className='animate-pulse bg-main/10 h-72 rounded-2xl' />
          ))}
        </div>
      </div>
    )

  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='h1-bold'>Dashboard</h1>
          <p className='mt-1 text-sm text-main'>
            Overview of your store performance
          </p>
        </div>
        <CalendarDateRangePicker defaultDate={date} setDate={setDate} />
      </div>

      <div
        className={cn(
          'grid grid-cols-2 gap-4',
          isAdmin ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
        )}
      >
        {isAdmin && (
          <StatCard
            title='Total Revenue'
            value={<ProductPrice price={data.totalSales} plain />}
            icon={BadgeDollarSign}
            linkHref='/workspace/orders'
            linkLabel='View revenue'
            tint='bg-main/10 text-main'
            glow='bg-main/20'
          />
        )}
        <StatCard
          title='Sales'
          value={formatNumber(data.ordersCount)}
          icon={CreditCard}
          linkHref='/workspace/orders'
          linkLabel='View orders'
          tint='bg-oranges/15 text-oranges'
          glow='bg-oranges/20'
        />
        <StatCard
          title='Customers'
          value={data.usersCount}
          icon={Users}
          linkHref='/workspace/users'
          linkLabel='View customers'
          tint='bg-emerald-500/10 text-emerald-600'
          glow='bg-emerald-500/20'
        />
        <StatCard
          title='Products'
          value={data.productsCount}
          icon={Barcode}
          linkHref='/workspace/products'
          linkLabel='View products'
          tint='bg-sky-500/10 text-sky-600'
          glow='bg-sky-500/20'
        />
      </div>

      {isAdmin && (
        <div className='text-main rounded-2xl border-main/60'>
          <div className='p-6 flex flex-row items-start justify-between space-y-0'>
            <div className='space-y-1'>
              <div className='font-semibold leading-none tracking-tight'>Sales Overview</div>
              <div className='text-sm text-main'>
                Daily revenue for the selected period
              </div>
            </div>
          </div>
          <div className='p-2 sm:p-6 pt-0'>
            <SalesAreaChart data={data.salesChartData} />
          </div>
        </div>
      )}

      <div className={cn('grid gap-4', isAdmin && 'md:grid-cols-2')}>
        {isAdmin && (
          <div className='text-main rounded-2xl border-main/60'>
            <div className='flex flex-col space-y-1.5 p-6'>
              <div className='font-semibold leading-none tracking-tight'>How much you’re earning</div>
              <div className='text-sm text-main'>Estimated · Last 6 months</div>
            </div>
            <div className='p-2 sm:p-6 pt-0'>
              <TableChart data={data.monthlySales} labelType='month' />
            </div>
          </div>
        )}
        <div className='text-main rounded-2xl border-main/60'>
          <div className='flex flex-col space-y-1.5 p-6'>
            <div className='font-semibold leading-none tracking-tight'>Product performance</div>
            <div className='text-sm text-main'>
              {formatDateTime(date!.from!).dateOnly} to{' '}
              {formatDateTime(date!.to!).dateOnly}
            </div>
          </div>
          <div className='p-2 sm:p-6 pt-0'>
            <TableChart data={data.topSalesProducts} labelType='product' />
          </div>
        </div>
      </div>

      <div className='grid gap-4 md:grid-cols-2'>
        <div className='text-main rounded-2xl border-main/60'>
          <div className='flex flex-col space-y-1.5 p-6'>
            <div className='font-semibold leading-none tracking-tight'>Best-Selling Categories</div>
            <div className='text-sm text-main'>Share of total sales</div>
          </div>
          <div className='p-2 sm:p-6 pt-0'>
            <SalesCategoryPieChart data={data.topSalesCategories} />
          </div>
        </div>
        <div className='text-main rounded-2xl border-main/60'>
          <div className='flex flex-col space-y-1.5 p-6'>
            <div className='font-semibold leading-none tracking-tight'>Recent Sales</div>
            <div className='text-sm text-main'>Latest orders in this period</div>
          </div>
          <div className='p-2 sm:p-6 pt-0'>
            <div className='relative w-full overflow-auto'>
              <table className='w-full caption-bottom text-sm'>
                <thead className='[&_tr]:border-b'>
                  <tr className='border-b transition-colors data-[state=selected]:bg-secondary hover:bg-transparent'>
                    <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Buyer</th>
                    <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Date</th>
                    <th className='h-10 px-2 align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-right'>Total</th>
                    <th className='h-10 px-2 align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-right'>Actions</th>
                  </tr>
                </thead>
                <tbody className='[&_tr:last-child]:border-0'>
                  {data.latestOrders.map((order: IOrderList) => (
                    <tr key={order._id} className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                      <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] font-medium'>
                        {order.user ? order.user.name : 'Deleted User'}
                      </td>

                      <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-main'>
                        {formatDateTime(order.createdAt).dateOnly}
                      </td>
                      <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-right'>
                        <ProductPrice price={order.totalPrice} plain />
                      </td>

                      <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-right'>
                        <Link
                          href={`/workspace/orders/${order._id}`}
                          className='text-sm font-medium text-main hover:underline'
                        >
                          Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
