import Link from 'next/link'
import React from 'react'

import { cn, getFilterUrl } from '@/lib/utils'
import {
  SEARCH_RATING_OPTIONS,
  SEARCH_SORT_ORDERS,
} from '@/lib/search-filters'

import Pagination from '@/components/shared/pagination'
import ProductCard from '@/components/shared/product/product-card'
import ProductSortSelector from '@/components/shared/product/product-sort-selector'
import Rating from '@/components/shared/product/rating'
import SearchFiltersLayout from '@/components/shared/search/search-filters-layout'
import SearchBox from '@/components/shared/search/search-box'
import PriceRangeFilter from '@/components/shared/search/price-range-filter'
import Breadcrumbs, {
  type BreadcrumbItem,
} from '@/components/shared/breadcrumbs'
import * as SeparatorPrimitive from '@radix-ui/react-separator'
import {
  getAllCategories,
  getAllProducts,
  getPriceBounds,
} from '@/lib/actions/product.actions'
import { IProductDisplay } from '@/types'
import {
  PackageSearch,
  RotateCcw,
} from 'lucide-react'
import Image from 'next/image'

type SearchParamsShape = {
  q: string
  category: string
  tag: string
  price: string
  rating: string
  size: string
  material: string
  sort: string
  page: string
}

export async function generateMetadata(props: {
  searchParams: Promise<SearchParamsShape>
}) {
  const searchParams = await props.searchParams
  const {
    q = 'all',
    category = 'all',
    tag = 'all',
    price = 'all',
    rating = 'all',
  } = searchParams

  if (
    (q !== 'all' && q !== '') ||
    category !== 'all' ||
    tag !== 'all' ||
    rating !== 'all' ||
    price !== 'all'
  ) {
    return {
      title: `Search ${q !== 'all' ? q : ''}
        ${category !== 'all' ? ` : Category ${category}` : ''}
        ${tag !== 'all' ? ` : Tag ${tag}` : ''}
        ${price !== 'all' ? ` : Price ${price}` : ''}
        ${rating !== 'all' ? ` : Rating ${rating}` : ''}`,
    }
  } else {
    return {
      title: 'Search Products',
    }
  }
}

const MATERIAL_OPTIONS = [
  'Gold',
  'Silver',
  'Platinum',
  'Stainless Steel',
  'Brass',
  'Titanium',
  'Copper',
  'Alloy',
]

const FilterSection = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => (
  <div>
    <h3 className='mb-3 text-xs font-bold uppercase tracking-[0.16em] text-main'>
      {title}
    </h3>
    {children}
  </div>
)

const FilterLink = ({
  href,
  active,
  children,
}: {
  href: string
  active: boolean
  children: React.ReactNode
}) => (
  <Link
    href={href}
    className={cn(
      'flex items-center justify-between  px-3 py-1 mb-1 text-sm transition-colors duration-200',
      active
        ? 'border-l-2 border-main font-semibold text-main'
        : 'text-main/85 border-l-2 border-transparent hover:border-main'
    )}
  >
    {children}

  </Link>
)

export default async function SearchPage(props: {
  searchParams: Promise<SearchParamsShape>
}) {
  const searchParams = await props.searchParams

  const {
    q = 'all',
    category = 'all',
    tag = 'all',
    price = 'all',
    rating = 'all',
    size = 'all',
    material = 'all',
    sort = 'best-selling',
    page = '1',
  } = searchParams

  const params = { q, category, tag, price, rating, size, material, sort, page }

  const categories = await getAllCategories()
  const priceBounds = await getPriceBounds()
  const data = await getAllProducts({
    category,
    tag,
    query: q,
    price,
    rating,
    size,
    material,
    page: Number(page),
    sort,
  })

  const hasSearch = q !== 'all' && q !== ''
  const hasActiveFilters =
    hasSearch ||
    (category !== 'all' && category !== '') ||
    (tag !== 'all' && tag !== '') ||
    price !== 'all' ||
    rating !== 'all' ||
    size !== 'all' ||
    (material !== 'all' && material !== '')

  const { totalProducts, totalPages } = data

  const hasCategory = category !== 'all' && category !== ''
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: 'Search', href: hasCategory ? '/search' : undefined },
  ]
  if (hasCategory) {
    breadcrumbItems.push({ label: category })
  }

  return (
    <div>
      <SearchFiltersLayout
        breadcrumbs={<Breadcrumbs items={breadcrumbItems} />}
        filters={
          <div className='text-main rounded-2xl border-main/60 lg:sticky lg:top-6'>
            <div className='p-5 pt-0'>
              <div className='mb-4 flex items-center justify-between'>
                <h2 className='text-sm font-bold uppercase tracking-[0.16em]'>
                  Filters
                </h2>
                {hasActiveFilters && (
                  <Link
                    href='/search'
                    className='inline-flex items-center justify-center whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-secondary hover:text-main h-8 px-3 gap-1 text-main'
                  >
                    <RotateCcw className='h-3.5 w-3.5' /> Clear all
                  </Link>
                )}
              </div>

              <div className='space-y-5'>

                <FilterSection title='Category'>
                  <ul className='space-y-0.5'>
                    <li>
                      <FilterLink
                        href={getFilterUrl({ category: 'all', params })}
                        active={category === 'all' || category === ''}
                      >
                        All
                      </FilterLink>
                    </li>
                    {categories.map((c) => (
                      <li key={c._id}>
                        <FilterLink
                          href={getFilterUrl({ category: c.name, params })}
                          active={c.name === category}
                        >
                          {c.name}
                        </FilterLink>
                      </li>
                    ))}
                  </ul>
                </FilterSection>
                <SeparatorPrimitive.Root decorative orientation='horizontal' className='shrink-0 bg-main h-[1px] w-full' />

                <FilterSection title='Price'>
                  <PriceRangeFilter
                    min={priceBounds.min}
                    max={priceBounds.max}
                    value={price}
                    params={params}
                  />
                </FilterSection>

                <SeparatorPrimitive.Root decorative orientation='horizontal' className='shrink-0 bg-main h-[1px] w-full' />

                <FilterSection title='Customer Review'>
                  <ul className='space-y-0.5'>
                    <li>
                      <FilterLink
                        href={getFilterUrl({ rating: 'all', params })}
                        active={rating === 'all'}
                      >
                        All
                      </FilterLink>
                    </li>
                    {SEARCH_RATING_OPTIONS.map((r) => (
                      <li key={r.value}>
                        <FilterLink
                          href={getFilterUrl({ rating: r.value, params })}
                          active={rating === r.value}
                        >
                          <span className='flex items-center gap-2'>
                            <Rating rating={Number(r.value)} size={4} />
                            {r.label}
                          </span>
                        </FilterLink>
                      </li>
                    ))}
                  </ul>
                </FilterSection>

                <SeparatorPrimitive.Root decorative orientation='horizontal' className='shrink-0 bg-main h-[1px] w-full' />

                <FilterSection title='Material'>
                  <ul className='space-y-0.5'>
                    <li>
                      <FilterLink
                        href={getFilterUrl({ material: 'all', params })}
                        active={material === 'all' || material === ''}
                      >
                        All
                      </FilterLink>
                    </li>
                    {MATERIAL_OPTIONS.map((m) => (
                      <li key={m}>
                        <FilterLink
                          href={getFilterUrl({ material: m, params })}
                          active={material === m}
                        >
                          {m}
                        </FilterLink>
                      </li>
                    ))}
                  </ul>
                </FilterSection>




              </div>
            </div>
          </div>
        }
      >
        <div>
          <div>
            <Image src='/common/search_banner.png' alt='' width={200} height={100} className='w-full h-auto' />
          </div>

          <h1 className='mt-6 text-2xl font-bold tracking-tight text-main sm:text-3xl'>
            Our products
          </h1>

          <div className='mb-5 mt-6 flex items-center justify-between gap-3'>

            <div>
              Showing 1-12 of 120 results
            </div>
            <ProductSortSelector
              sortOrders={SEARCH_SORT_ORDERS}
              sort={sort}
              params={params}
            />
          </div>

          {/* Results */}
          <div className='space-y-5'>




            {totalProducts === 0 ? (
              <div className='text-main rounded-2xl border-main/60'>
                <div className='flex flex-col items-center justify-center gap-3 px-6 py-16 pt-0 text-center'>
                  <PackageSearch className='h-12 w-12 text-main/50' />
                  <p className='text-lg font-semibold'>No products found</p>
                  <p className='max-w-sm text-sm text-main'>
                    Try adjusting or clearing your filters, or search with a
                    different keyword.
                  </p>
                  <Link
                    href='/search'
                    className='inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 px-5 py-2 mt-2 rounded-full'
                  >
                    <RotateCcw className='h-4 w-4' /> Clear all filters
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className='grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4'>
                  {data.products.map((product: IProductDisplay) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
                {totalPages > 1 && (
                  <div className='flex justify-center pt-2'>
                    <Pagination page={page} totalPages={totalPages} />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </SearchFiltersLayout>
    </div>
  )
}