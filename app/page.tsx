import BrowsingHistory from '@/components/shared/browsing-history'
import Footer from '@/components/shared/footer'
import Header from '@/components/shared/header'
import { HomeCarousel } from '@/components/shared/home/home-carousel'
import { CategoryStrip } from '@/components/shared/home/category-strip'

import { getHomePageData } from '@/lib/actions/product.actions'
import { getPublicFaqs } from '@/lib/actions/faq.actions'
import { toSlug } from '@/lib/utils'
import RelatedToViewed from '@/components/shared/related-to-viewed'
import OurUsps from '@/components/shared/home/our-usps'
import InstaCollection from '@/components/shared/home/insta-collection'
import FaqSection from '@/components/shared/home/faq-section'
import BlogList from '@/components/shared/home/blog-list'
import ShopCollections from '@/components/shared/home/shop-collections'
import FeaturedCollections from '@/components/shared/home/featured-collections'
import NewArrivals from '@/components/shared/home/new-arrivals'
import GiftCollections from '@/components/shared/home/gift-collections'



export default async function HomePage() {
  const { heroBanners, categories, products } = await getHomePageData()
  const faqs = await getPublicFaqs()

  const cardCategories = categories.map((category) => ({
    name: category.name,
    image: category.imageUrl || `/images/${toSlug(category.name)}.jpg`,
    href: `/search?category=${encodeURIComponent(category.name)}`,
  }))

  return (
    <>
      <Header />
      <div className='flex-1 flex flex-col gap-6 p-3 pt-0 '>
        <HomeCarousel banners={heroBanners} />
        <CategoryStrip categories={cardCategories} />
       
        <OurUsps />
        <ShopCollections />
        <FeaturedCollections products={products} />
         <GiftCollections products={products} />
        <NewArrivals products={products} />
       

        
        <RelatedToViewed />
        
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
        <div className='bg-gray-light p-6 lg:col-span-2'>
          <FaqSection faqs={faqs} />
        </div>

        <div className=''>
          <BlogList />
        </div>
      </div>
        <BrowsingHistory />
        <InstaCollection />
         
      </div>
      <Footer />
    </>
  )
}
