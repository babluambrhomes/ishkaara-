import Link from 'next/link'

import SectionHeading from '@/components/shared/section-heading'
import ProductCard from '@/components/shared/product/product-card'
import type { IProductDisplay } from '@/types'

export default function FeaturedCollections({
  products,
}: {
  products: IProductDisplay[]
}) {
  if (products.length === 0) return null

  return (
    <section className='w-full'>
      <SectionHeading
        title='FEATURED COLLECTIONS'
        variant='stacked'
        className='mb-6'
      />
      <div className='grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 '>
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
      <div className='mt-6 flex justify-center'>
        <Link
          href='/search'
          className='inline-flex h-10 items-center justify-center border border-main bg-transparent px-6 text-xs font-semibold uppercase tracking-widest text-main transition-colors hover:bg-main hover:text-light'
        >
          Load More
        </Link>
      </div>
    </section>
  )
}
