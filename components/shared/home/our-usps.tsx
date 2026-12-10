import Image from 'next/image'

const usps = [
  {
    image: '/our-ups/delivery.png',
    title: 'FREE DELIVERY',
    subtitle: 'On order above ₹999',
  },
  {
    image: '/our-ups/premium.png',
    title: 'PREMIUM QUALITY',
    subtitle: 'Crafted to last',
  },
  {
    image: '/our-ups/returns.png',
    title: 'EASY RETURNS',
    subtitle: 'Hassle free',
  },
  {
    image: '/our-ups/gift.png',
    title: 'PERFECT FOR GIFTING',
    subtitle: 'Hassle free',
  },
]

export default function OurUsps() {
  return (
    <section className='w-full'>
      <div className=' px-4 py-8 md:px-8 bg-gray-light'>
        <div className='grid grid-cols-2 gap-y-8 md:grid-cols-4 md:divide-x md:divide-main'>
          {usps.map((usp) => (
            <div key={usp.title} className='flex items-center gap-3 px-4'>
              <Image
                src={usp.image}
                alt={usp.title}
                width={48}
                height={48}
                className='h-12 w-12 shrink-0 object-contain'
              />
              <div className='min-w-0'>
                <h3 className='text-xs font-bold text-main uppercase  md:text-sm'>
                  {usp.title}
                </h3>
                <p className='text-[11px] tracking-wide text-main md:text-xs'>
                  {usp.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
