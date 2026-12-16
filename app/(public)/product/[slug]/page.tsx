import { notFound } from 'next/navigation'
import { auth } from '@/auth'
import {
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react'
import {
  getProductBySlug,
  getRelatedProductsByCategory,
} from '@/lib/actions/product.actions'

import ReviewList from './review-list'
import { generateId, round2 } from '@/lib/utils'
import SelectVariant from '@/components/shared/product/select-variant'
import ProductBuyActions from '@/components/shared/product/product-buy-actions'
import ProductPrice from '@/components/shared/product/product-price'
import ProductGallery from '@/components/shared/product/product-gallery'
import AddToBrowsingHistory from '@/components/shared/product/add-to-browsing-history'
import RelatedToViewed from '@/components/shared/related-to-viewed'
import BrowsingHistory from '@/components/shared/browsing-history'
import RatingSummary from '@/components/shared/product/rating-summary'
import ProductSlider from '@/components/shared/product/product-slider'
import WishlistButton from '@/components/shared/product/wishlist-button'
import { TiptapContent } from '@/components/editor/tiptap-content'
import Breadcrumbs, { BreadcrumbItem } from '@/components/shared/breadcrumbs'
import { ShareButton } from '@/components/shared/product/product-card'
import Image from 'next/image'

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>
}) {
  const params = await props.params
  const product = await getProductBySlug(params.slug)
  if (!product) {
    return { title: 'Product not found' }
  }
  return {
    title: product.name,
    description: product.description.replace(/<[^>]*>/g, '').trim(),
  }
}

export default async function ProductDetails(props: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page: string; variantId: string }>
}) {
  const searchParams = await props.searchParams

  const { page, variantId } = searchParams

  const params = await props.params

  const { slug } = params

  const session = await auth()

  const product = await getProductBySlug(slug, variantId)
  if (!product) notFound()

  const relatedProducts = await getRelatedProductsByCategory({
    category: product.category,
    productId: product._id,
    page: Number(page || '1'),
  })

  const inStock = product.countInStock > 0
  const isDeal = product.tags.includes('todays-deal')
  const lowStock = inStock && product.countInStock < 30

  const roundedPrice = Math.round(product.price)
  const roundedList = Math.round(product.listPrice ?? 0)
  const discountPercent =
    roundedList > roundedPrice
      ? Math.round(((roundedList - roundedPrice) / roundedList) * 100)
      : 0

  const stockStatus = !inStock
    ? {
      show: true,
      dot: 'bg-red-600',
      text: 'Out of Stock',
    }
    : lowStock
      ? {
        show: true,
        dot: 'bg-red-600',
        text: `${product.countInStock} ${product.countInStock === 1 ? 'product' : 'products'
          } left`,
      }
      : { show: false, dot: '', text: '' }

  const trustItems = [
    { icon: Truck, title: 'Free Shipping', sub: 'On orders over ₹499' },
    { icon: ShieldCheck, title: 'Secure Payments', sub: '100% protected' },
    { icon: PackageCheck, title: 'Quality Checked', sub: 'Handcrafted with care' },
    { icon: RotateCcw, title: 'Easy Returns', sub: '7-day return window' },
  ]

  const breadcrumbItems: BreadcrumbItem[] = [
    {
      label: product.categoryName,
      href: `/search?category=${product.categoryName}`,
    },
    { label: product.name },
  ]

  return (
    <div className='px-4 pb-16 pt-8 '>
      <AddToBrowsingHistory id={product._id} category={product.categoryName} />

      <Breadcrumbs items={breadcrumbItems} />

      <div className='grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12'>
        <div className='lg:sticky lg:top-24'>
          <div className='absolute right-4 top-4 z-10'>
            <WishlistButton
              className='  p-2 text-main transition-colors hover:text-main'
              item={{
                _id: product._id,
                name: product.name,
                slug: product.slug,
                price: round2(product.price),
                image: product.images[0],
                category: product.categoryName,
              }}
            />

            <ShareButton name={product.name} slug={product.slug} />
          </div>

          <ProductGallery images={product.images} />
        </div>

        <div>
          <div className='text-main overflow-hidden rounded-3xl border-transparent bg-light '>
            <div className='space-y-6 p-6 lg:p-8'>
              {isDeal && (
                <span className='inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-main to-oranges px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-light '>
                  <Sparkles className='h-3 w-3' />
                  Today&apos;s Deal
                </span>
              )}
              <div>
                <h5 className='text-xl font-semibold  '>
                  {product.categoryName}
                </h5>
                <h1 className='text-xl font-semibold leading-tight '>
                  {product.name}
                </h1>
                <div className='mt-3 flex flex-wrap items-center gap-2'>
                  <ProductPrice
                    price={product.price}
                    listPrice={product.listPrice}
                  />
                  {discountPercent > 0 && (
                    <span className='text-xs font-semibold text-green-700'>
                      {discountPercent}% off
                    </span>
                  )}
                </div>
              </div>

              <div role='separator' className='shrink-0 bg-main h-[1px] w-full' />

              <div className='space-y-4'>
                <div className='flex flex-wrap items-end justify-between gap-3'>
                  <RatingSummary
                    avgRating={product.avgRating}
                    numReviews={product.numReviews}
                    asPopover
                    ratingDistribution={product.ratingDistribution}
                  />
                  {stockStatus.show && (
                    <span className='inline-flex items-center gap-2 rounded-full bg-red-600/10 px-3.5 py-1.5 text-sm font-semibold text-red-600'>
                      <span
                        className={`h-2 w-2 rounded-circle ${stockStatus.dot} ${inStock ? 'animate-pulse' : ''
                          }`}
                      />
                      {stockStatus.text}
                    </span>
                  )}
                </div>

                <SelectVariant
                  product={product}
                  variantId={variantId}
                />
              </div>

              {inStock && (
                <ProductBuyActions
                  item={{
                    clientId: generateId(),
                    product: product._id,
                    variantId: product.variantId,
                    countInStock: product.countInStock,
                    name: product.name,
                    slug: product.slug,
                    category: product.categoryName,
                    price: round2(product.price),
                    quantity: 1,
                    image: product.images[0],
                  }}
                  sizes={product.size ?? []}
                />
              )}
              <div>

              </div>


              <div className='space-y-2 '>


                <div className='text-sm leading-6 text-main lg:text-[15px] lg:leading-7'>
                  <TiptapContent html={product.description} />
                </div>

              </div>

              <div className='grid grid-cols-2 gap-3'>
                {trustItems.map(({ icon: Icon, title, sub }) => (
                  <div
                    key={title}
                    className='flex items-start gap-3 p-2'
                  >
                    <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-circle bg-oranges/15 text-oranges'>
                      <Icon className='h-4 w-4' />
                    </span>
                    <div>
                      <p className='text-sm font-semibold leading-tight'>
                        {title}
                      </p>
                      <p className='mt-0.5 text-xs text-main'>
                        {sub}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className='mt-6 flex items-center gap-2  bg-gray-light px-4  py-2 font-medium'>
        <Image
          src='/common/verified.png'
          alt='verified'
          width={18}
          height={18}
          className='h-10 w-auto object-contain'
        /> <p className='text-base text-dark'>Genuine and verified reviews</p>
      </div>


      <section className='mt-12 scroll-mt-24' id='reviews'>
        <div className='mb-4 flex items-center gap-3'>
          <h2 className='text-xl font-bold tracking-tight lg:text-2xl'>
            Customer Reviews
          </h2>
        </div>
        <ReviewList product={product} userId={session?.user.id} />
      </section>

      <section className='mt-14'>
        <ProductSlider
          products={relatedProducts.data}
          title={`Best Sellers in ${product.categoryName}`}
        />
      </section>

      <section className='mt-10'>
        <div className='mt-10 space-y-6'>
          <RelatedToViewed />
          <BrowsingHistory />
        </div>
      </section>
    </div>
  )
}
