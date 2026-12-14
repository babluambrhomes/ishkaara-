'use client'
import Link from 'next/link'

import DeleteDialog from '@/components/shared/delete-dialog'
import {
  deleteProduct,
  getAllProductsForAdmin,
} from '@/lib/actions/product.actions'
import { IProductDisplay } from '@/types'

import React, { useCallback, useEffect, useState, useTransition } from 'react'
import { formatDateTime, formatId } from '@/lib/utils'
import { useDebouncedValue } from '@/hooks/use-debounce'
import { ChevronLeft, ChevronRight } from 'lucide-react'

type ProductListDataProps = {
  products: IProductDisplay[]
  totalPages: number
  totalProducts: number
  to: number
  from: number
}

export default function WorkspaceProductsPage() {
  const [page, setPage] = useState<number>(1)
  const [query, setQuery] = useState<string>('')
  const [data, setData] = useState<ProductListDataProps>()
  const [isPending, startTransition] = useTransition()
  const debouncedQuery = useDebouncedValue(query, 500)

  const loadData = useCallback(
    (searchQuery: string, pageNumber: number) => {
      startTransition(async () => {
        const data = await getAllProductsForAdmin({
          query: searchQuery,
          page: pageNumber,
        })
        setData(data)
      })
    },
    [startTransition]
  )

  useEffect(() => {
    setPage(1)
    loadData(debouncedQuery, 1)
  }, [debouncedQuery, loadData])

  const handlePageChange = (changeType: 'next' | 'prev') => {
    const newPage = changeType === 'next' ? page + 1 : page - 1
    setPage(newPage)
    loadData(debouncedQuery, newPage)
  }

  return (
    <div>
      <div className='space-y-2'>
        <div className='flex-between flex-wrap gap-2'>
          <div className='flex flex-wrap items-center gap-2 '>
            <h1 className='font-bold text-lg'>Products</h1>
            <div className='flex flex-wrap items-center  gap-2 '>
              <input
                className='flex h-10 w-auto  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                type='text'
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Filter name...'
              />

              {isPending ? (
                <p>Loading...</p>
              ) : (
                <p>
                  {data?.totalProducts === 0
                    ? 'No'
                    : `${data?.from}-${data?.to} of ${data?.totalProducts}`}
                  {' results'}
                </p>
              )}
            </div>
          </div>

          <Link
            href='/workspace/products/create'
            className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-10 px-5 py-2'
          >
            Create Product
          </Link>
        </div>
        <div>
          <div className='relative w-full overflow-auto'>
            <table className='w-full caption-bottom text-sm'>
              <thead className='[&_tr]:border-b'>
                <tr className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Id</th>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Name</th>
                  <th className='h-10 px-2 align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-right'>Price</th>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Category</th>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Stock</th>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Rating</th>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Status</th>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Last Update</th>
                  <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] w-[100px]'>Actions</th>
                </tr>
              </thead>
              <tbody className='[&_tr:last-child]:border-0'>
                {data?.products.map((product: IProductDisplay) => (
                  <tr key={product._id} className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>{formatId(product._id).slice(0, 8)}</td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                      <Link href={`/workspace/products/${product._id}`} className='line-clamp-2 max-w-[250px] hover:underline'>
                        {product.name}
                      </Link>
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-right'>${product.price}</td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>{product.categoryName}</td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>{product.countInStock}</td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>{product.avgRating}</td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] capitalize'>{product.status}</td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                      {product.updatedAt
                        ? formatDateTime(new Date(product.updatedAt)).dateTime
                        : 'N/A'}
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] flex gap-1'>
                      <Link
                        href={`/workspace/products/${product._id}`}
                        className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-8 px-3'
                      >
                        Edit
                      </Link>
                      <Link
                        target='_blank'
                        href={`/product/${product.slug}`}
                        className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-8 px-3'
                      >
                        View
                      </Link>
                      <DeleteDialog
                        id={product._id}
                        action={deleteProduct}
                        callbackAction={() => loadData(debouncedQuery, page)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {(data?.totalPages ?? 0) > 1 && (
            <div className='flex items-center gap-2'>
              <button
                type='button'
                onClick={() => handlePageChange('prev')}
                disabled={Number(page) <= 1}
                className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 px-5 py-2 w-24'
              >
                <ChevronLeft /> Previous
              </button>
              Page {page} of {data?.totalPages}
              <button
                type='button'
                onClick={() => handlePageChange('next')}
                disabled={Number(page) >= (data?.totalPages ?? 0)}
                className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 px-5 py-2 w-24'
              >
                Next <ChevronRight />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
