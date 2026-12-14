import Image from 'next/image'
import Link from 'next/link'

import { getAllBlogPosts } from '@/lib/actions/blog.actions'
import { getImageUrl } from '@/lib/image-url'

export default async function BlogList() {
  const { posts } = await getAllBlogPosts({ limit: 4 })

  if (posts.length === 0) return null

  return (
    <section className='w-full'>
      <div className='mb-4 flex items-center justify-between gap-2'>
        <h2 className='premium-title text-lg font-bold tracking-tight lg:text-xl'>
          LATEST UPDATES
        </h2>
       
      </div>
      <div className='flex flex-col gap-4'>
        {posts.map((post) => (
          <div key={post._id} className='flex gap-3'>
            <Link
              href={`/blog/${post.slug}`}
              className='relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-lg bg-light sm:w-28'
            >
              <Image
                src={getImageUrl(post.image)}
                alt={post.title}
                fill
                sizes='112px'
                className='object-cover transition-transform duration-300 hover:scale-105'
              />
            </Link>
            <div className='min-w-0 flex-1'>
              <p className='text-xl  uppercase text-dark'>
                {post.categoryName}
              </p>
              <Link
                href={`/blog/${post.slug}`}
                className='mt-0.5 line-clamp-2 block text-sm text-dark leading-snug tracking-tight'
              >
                {post.title}
              </Link>
              <Link
                href={`/blog/${post.slug}`}
                className='text-main mt-1 inline-block text-xs font-normal'
              >
                See More
              </Link>
            </div>
          </div>
        ))}
      </div>

       <Link
          href='/blog'
          className='inline-flex h-10 uppercase items-center justify-center mt-8  text-sm font-semibold tracking-tight text-main transition-colors'
        >
          See More
        </Link>
    </section>
  )
}
