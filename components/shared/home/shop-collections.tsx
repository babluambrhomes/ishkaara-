import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

type CollectionCard = {
  title: string
  subtitle: string
  image: string
  href: string
}

const collections: CollectionCard[] = [
  {
    title: 'RINGS THAT\nSPEAK YOU',
    subtitle: 'From everyday minimal to statement styles.',
    image: '/common/rings.png',
    href: '/search?category=Rings',
  },
  {
    title: 'EARRINGS FOR\nEVERY MOOD',
    subtitle: 'Subtle to bold, always beautiful.',
    image: '/common/earrings.png',
    href: '/search?category=Earrings',
  },
]

export default function ShopCollections() {
  return (
    <section className='grid grid-cols-1 py-6 gap-4 sm:grid-cols-2'>
      
      {collections.map((collection) => (
       <div className='bg-gray-light p-2'>
         <Link
          key={collection.title}
          href={collection.href}
          className='group flex overflow-hidden rounded-2xl border py-2 px-4 border-main/60 bg-gray-light'
        >
          <div className='relative w-2/5 min-h-[150px] shrink-0 self-stretch'>
            <Image
              src={collection.image}
              alt={collection.title.replace(/\n/g, ' ')}
              fill
              sizes='(max-width: 640px) 40vw, 20vw'
              className='object-cover transition-transform duration-500 group-hover:scale-105'
            />
          </div>
          <div className='flex flex-1 flex-col justify-center p-4 md:p-5'>
            <h3 className='whitespace-pre-line text-xl font-bold leading-tight text-main tracking-tight md:text-2xl'>
              {collection.title}
            </h3>
            <span className='mt-2 block h-0.5 w-10 rounded-full bg-main' />
            <p className='mt-2 text-sm text-main'>
              {collection.subtitle}
            </p>
            <span className='mt-3 inline-flex w-fit items-center gap-1 rounded-full border border-main/70 px-3 py-1.5 text-xs font-normal uppercase tracking-[0.18em] text-main'>
              Explore Now
              <ArrowRight className='h-4 w-4 transition-transform duration-300 group-hover:translate-x-1' />
            </span>
          </div>
        </Link>
       </div>
      ))}
    </section>
  )
}
