import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Pagination from '@/components/shared/pagination'
import {
  getAllBlogCategories,
  getAllBlogPosts,
} from '@/lib/actions/blog.actions'
import { cn, formatDateTime, stripHtml } from '@/lib/utils'
import { getImageUrl } from '@/lib/image-url'

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Read the latest style guides, beauty routines, and shopping tips from the Lemon Fashion blog.',
}

export default async function BlogPage(props: {
  searchParams: Promise<{
    category?: string
    page?: string
  }>
}) {
  const searchParams = await props.searchParams
  const page = Number(searchParams.page) || 1
  const category = searchParams.category || 'all'

  const [data, categories] = await Promise.all([
    getAllBlogPosts({ category, page }),
    getAllBlogCategories(),
  ])

  const { posts, totalPages, totalPosts, from, to } = data

  return (
    <div>
      {/* Hero / header band */}
      <div className='border-b border-main/60 bg-gradient-to-br from-main/[0.08] via-gray-light to-oranges/[0.12]'>
        <div className='px-3 py-8 '>
          <p className='mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-oranges'>
            The Lemon Fashion Journal
          </p>
          <h1 className='premium-title text-3xl font-bold tracking-tight lg:text-4xl'>
            {category !== 'all'
              ? `${category} Stories`
              : 'Style, Beauty & Shopping Guides'}
          </h1>
          <p className='mt-3 max-w-2xl text-main'>
            Trend reports, beauty routines, and thoughtful shopping tips —
            curated by the Lemon Fashion team.
          </p>

          {/* Category chips */}
          <div className='mt-6 flex flex-wrap items-center gap-2'>
            <Link href='/blog'>
              <div
                className={cn(
                  'inline-flex items-center border text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 cursor-pointer select-none rounded-full px-4 py-1 text-sm',
                  category === 'all'
                    ? 'border-transparent bg-main text-light hover:bg-main/80'
                    : 'text-main'
                )}
              >
                All
              </div>
            </Link>
            {categories.map((cat) => (
              <Link key={cat} href={`/blog?category=${encodeURIComponent(cat)}`}>
                <div
                  className={cn(
                    'inline-flex items-center border text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 cursor-pointer select-none rounded-full px-4 py-1 text-sm',
                    category === cat
                      ? 'border-transparent bg-main text-light hover:bg-main/80'
                      : 'text-main'
                  )}
                >
                  {cat}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className='px-3 py-8 '>
        {/* Toolbar */}
        <div className='mb-6 flex items-center justify-between gap-3'>
          {totalPosts > 0 ? (
            <p className='text-sm text-main'>
              Showing {from}&ndash;{to} of {totalPosts}{' '}
              {totalPosts === 1 ? 'story' : 'stories'}
            </p>
          ) : (
            <p className='text-sm text-main'>No stories found</p>
          )}
          {category !== 'all' && (
            <Link
              href='/blog'
              className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-secondary hover:text-main h-8 px-3'
            >
              Clear category
            </Link>
          )}
        </div>

        {/* Posts grid */}
        {posts.length > 0 ? (
          <>
            <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
              {posts.map((post) => (
                <div
                  key={post._id}
                  className='text-main group overflow-hidden rounded-2xl border-main/60 transition-all duration-300'
                >
                  <Link href={`/blog/${post.slug}`} className='block'>
                    <div className='relative aspect-[16/10] overflow-hidden'>
                      <Image
                        src={getImageUrl(post.image)}
                        alt={post.title}
                        fill
                        priority={post === posts[0]}
                        sizes='(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
                        className='object-cover transition-transform duration-500 group-hover:scale-105'
                      />
                    </div>
                  </Link>
                  <div className='p-5 pt-0'>
                    <div className='mb-2 flex items-center gap-2 text-xs'>
                      <div className='inline-flex items-center border text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 rounded-full border-oranges/40 px-2.5 py-0.5 text-oranges'>
                        {post.categoryName}
                      </div>
                      <span className='text-main'>
                        {formatDateTime(new Date(post.date)).dateOnly}
                      </span>
                    </div>
                    <Link
                      href={`/blog/${post.slug}`}
                      className='text-xl font-bold line-clamp-1 leading-snug tracking-tight hover:text-main'
                    >
                      {post.title}
                    </Link>
                    <p className='mt-2 line-clamp-2 text-sm text-main'>
                      {stripHtml(post.excerpt)}
                    </p>
                    <Link
                      href={`/blog/${post.slug}`}
                      className='highlight-link mt-4 inline-block text-sm font-semibold'
                    >
                      Read story &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div className='mt-10 flex justify-center'>
              <Pagination page={page} totalPages={totalPages} />
            </div>
          </>
        ) : (
          <div className='rounded-2xl border border-dashed border-main/70 py-20 text-center'>
            <h3 className='text-lg font-semibold'>No stories here yet</h3>
            <p className='mt-1 text-sm text-main'>
              Check back soon or explore another category.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}