import SectionHeading from '@/components/shared/section-heading'
import ProductCard from '@/components/shared/product/product-card'
import type { IProductDisplay } from '@/types'
import Image from 'next/image'
import Link from 'next/link'

export default function NewArrivals({
  products,
}: {
  products: IProductDisplay[]
}) {
  if (products.length === 0) return null

  return (
    <section className='w-full grid grid-cols-3 gap-6 py-8'>
      <div className='col-span-2'>
     <SectionHeading
        title='NEW ARRIVALS'
        variant='inline'
        className='mb-6'
      />
      <div className='grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3'>
        {products.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            showAddToCart={false}
          />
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
      </div>
      <div className='flex bg-gray-light p-3'>
        <div className='flex flex-1 items-center justify-center rounded-md border border-main p-3'>
          <Image
            src='/common/new-arrival.png'
            className='h-full w-full object-cover rounded-md'
            alt=''
            width={500}
            height={500}
          />
        </div>
      </div>
     
    </section>
  )
}
