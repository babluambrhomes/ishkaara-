import { loadEnvConfig } from '@next/env'
import mongoose from 'mongoose'

import {
  seedBanners,
  seedBlogPosts,
  seedCategories,
  seedFaqs,
  seedProducts,
} from './seed-data'

loadEnvConfig(process.cwd())

type CategoryDoc = {
  _id: mongoose.Types.ObjectId
  name: string
  slug: string
  type: 'product' | 'blog'
}

async function main() {
  const { connectToDatabase } = await import('@/config/db')
  const { default: Category } = await import('@/lib/models/category.model')
  const { default: Product } = await import('@/lib/models/product.model')
  const { default: HomeBanner } = await import('@/lib/models/home-banner.model')
  const { default: BlogPost } = await import('@/lib/models/blog-post.model')
  const { default: Faq } = await import('@/lib/models/faq.model')
  const { default: Review } = await import('@/lib/models/review.model')
  const { default: Cart } = await import('@/lib/models/cart.model')
  const { default: Wishlist } = await import('@/lib/models/wishlist.model')

  await connectToDatabase()

  console.log(
    'Clearing old data (products, categories, banners, blog, faqs, reviews, carts, wishlists)...'
  )
  await Product.deleteMany({})
  await BlogPost.deleteMany({})
  await HomeBanner.deleteMany({})
  await Faq.deleteMany({})
  await Review.deleteMany({})
  await Cart.deleteMany({})
  await Wishlist.deleteMany({})
  await Category.deleteMany({})

  console.log('Seeding categories...')
  const categories = (await Category.insertMany(seedCategories)).map((doc) => ({
    _id: doc._id,
    name: doc.name,
    slug: doc.slug,
    type: doc.type,
  })) as CategoryDoc[]

  const categoryByKey = new Map<string, CategoryDoc>(
    categories.map((category) => [`${category.type}:${category.slug}`, category])
  )

  const getCategory = (type: 'product' | 'blog', slug: string) => {
    const category = categoryByKey.get(`${type}:${slug}`)
    if (!category) throw new Error(`Missing ${type} category: ${slug}`)
    return category
  }

  console.log('Seeding products...')
  const products = await Product.insertMany(
    seedProducts.map((product) => {
      const category = getCategory('product', product.categorySlug)
      return {
        name: product.name,
        slug: product.slug,
        category: category._id,
        categoryName: category.name,
        description: product.description,
        status: product.status,
        variants: product.variants,
        tags: product.tags,
      }
    })
  )

  console.log('Seeding home banners...')
  const banners = await HomeBanner.insertMany(seedBanners)

  console.log('Seeding blog posts...')
  const posts = await BlogPost.insertMany(
    seedBlogPosts.map((post) => {
      const category = getCategory('blog', post.categorySlug)
      return {
        title: post.title,
        slug: post.slug,
        image: post.image,
        category: category._id,
        categoryName: category.name,
        tags: post.tags,
        excerpt: post.excerpt,
        content: post.content,
        date: post.date,
        author: post.author,
        status: post.status,
      }
    })
  )

  console.log('Seeding FAQs...')
  const faqs = await Faq.insertMany(seedFaqs)

  console.log('Seed complete:')
  console.log(`  categories: ${categories.length}`)
  console.log(`  products:   ${products.length}`)
  console.log(`  banners:    ${banners.length}`)
  console.log(`  blog posts: ${posts.length}`)
  console.log(`  faqs:       ${faqs.length}`)
}

main()
  .then(async () => {
    await mongoose.disconnect()
    process.exit(0)
  })
  .catch(async (error) => {
    console.error('Seed failed:', error)
    await mongoose.disconnect().catch(() => undefined)
    process.exit(1)
  })
