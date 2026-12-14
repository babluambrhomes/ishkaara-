// Dummy seed data for Lemon Fashion.
// Pure data only — the seeding script reads these lists and writes them to MongoDB.
// Images are served from `public/seed_data/...`, so every path below is a public URL.

export type SeedCategoryType = 'product' | 'blog'

export type SeedCategory = {
  name: string
  slug: string
  type: SeedCategoryType
  description: string
  imageUrl: string
  status: 'public'
}

export type SeedVariant = {
  price: number
  listPrice: number
  images: string[]
  size?: string[]
  countInStock: number
}

export type SeedProduct = {
  name: string
  slug: string
  categorySlug: string
  description: string
  status: 'public'
  variants: SeedVariant[]
  tags: string[]
}

export type SeedBanner = {
  title: string
  redirect: string
  bannerUrl: string
  bannerType: 'Hero'
  status: 'ACTIVE'
  expireAt: null
}

export type SeedBlogPost = {
  title: string
  slug: string
  image: string
  categorySlug: string
  tags: string[]
  excerpt: string
  content: string
  date: string
  author: string
  status: 'public'
}

export type SeedFaq = {
  question: string
  answer: string
  is_public: boolean
  sortOrder: number
}

export const seedCategories: SeedCategory[] = [
  {
    name: 'Anklets',
    slug: 'anklets',
    type: 'product',
    description: 'Delicate anklets that add a subtle sparkle to every step.',
    imageUrl: '/seed_data/category/anklets.png',
    status: 'public',
  },
  {
    name: 'Bracelets',
    slug: 'bracelets',
    type: 'product',
    description: 'Stackable bangles and bracelets crafted for everyday elegance.',
    imageUrl: '/seed_data/category/bracelets.png',
    status: 'public',
  },
  {
    name: 'Ear Cuffs',
    slug: 'ear-cuffs',
    type: 'product',
    description: 'Modern ear cuffs for a bold, effortless statement.',
    imageUrl: '/seed_data/category/ear-cuffs.png',
    status: 'public',
  },
  {
    name: 'Earrings',
    slug: 'earrings',
    type: 'product',
    description: 'From sleek studs to statement drops — earrings for every mood.',
    imageUrl: '/seed_data/category/earring.png',
    status: 'public',
  },
  {
    name: 'Necklaces',
    slug: 'necklaces',
    type: 'product',
    description: 'Fine chains and pendants designed to sit close to the heart.',
    imageUrl: '/seed_data/category/nacklaces.png',
    status: 'public',
  },
  {
    name: 'Rings',
    slug: 'rings',
    type: 'product',
    description: 'Minimal bands and stacked rings finished in warm gold tones.',
    imageUrl: '/seed_data/category/rings.png',
    status: 'public',
  },
  {
    name: 'Watches',
    slug: 'watches',
    type: 'product',
    description: 'Timeless watches that blend precision with quiet luxury.',
    imageUrl: '/seed_data/category/watch.png',
    status: 'public',
  },
  {
    name: 'Earrings',
    slug: 'blog-earrings',
    type: 'blog',
    description: 'Styling notes and inspiration for every pair of earrings.',
    imageUrl: '/seed_data/blog/earings.png',
    status: 'public',
  },
  {
    name: 'Rings',
    slug: 'blog-rings',
    type: 'blog',
    description: 'Guides and inspiration to help you find your perfect ring.',
    imageUrl: '/seed_data/blog/rings.png',
    status: 'public',
  },
]

export const seedProducts: SeedProduct[] = [
  {
    name: 'Gold Arch Pendant',
    slug: 'gold-arch-pendant',
    categorySlug: 'necklaces',
    description:
      'A minimal arch-shaped gold pendant suspended on a fine chain. Lightweight, tarnish-resistant and perfect for layering with other necklaces.',
    status: 'public',
    variants: [
      {
        price: 1450,
        listPrice: 1890,
        images: ['/seed_data/product/arch pendant.png'],
        countInStock: 25,
      },
    ],
    tags: ['necklace', 'pendant', 'gold', 'layering'],
  },
  {
    name: 'Femme Chronos Watch',
    slug: 'femme-chronos-watch',
    categorySlug: 'watches',
    description:
      'An elegant women’s chronograph with a slim case, crystal-clear dial and a comfortable strap. Designed for everyday wear with a refined finish.',
    status: 'public',
    variants: [
      {
        price: 2990,
        listPrice: 3690,
        images: ['/seed_data/product/Femme chronos watch.png'],
        countInStock: 15,
      },
    ],
    tags: ['watch', 'chronograph', 'women', 'luxury'],
  },
  {
    name: 'Gold Chain Bracelet',
    slug: 'gold-chain-bracelet',
    categorySlug: 'bracelets',
    description:
      'A classic gold-tone chain bracelet with a secure clasp. Polished links catch the light beautifully and pair effortlessly with any outfit.',
    status: 'public',
    variants: [
      {
        price: 1250,
        listPrice: 1590,
        images: ['/seed_data/product/gold bracelet.png'],
        size: ['S', 'M', 'L'],
        countInStock: 20,
      },
    ],
    tags: ['bracelet', 'chain', 'gold', 'everyday'],
  },
  {
    name: 'Gold Drop Earring',
    slug: 'gold-drop-earring',
    categorySlug: 'earrings',
    description:
      'Graceful gold drop earrings with a soft curved silhouette. Lightweight enough for all-day wear and elegant enough for special occasions.',
    status: 'public',
    variants: [
      {
        price: 990,
        listPrice: 1290,
        images: ['/seed_data/product/gold-earring.png'],
        countInStock: 30,
      },
    ],
    tags: ['earrings', 'drop', 'gold', 'classic'],
  },
  {
    name: 'Gold Stack Rings',
    slug: 'gold-stack-rings',
    categorySlug: 'rings',
    description:
      'A set of thin gold-tone bands made for stacking or wearing solo. Smooth comfort-fit finish with a subtle shine for daily styling.',
    status: 'public',
    variants: [
      {
        price: 1350,
        listPrice: 1690,
        images: ['/seed_data/product/gold-rings.png'],
        size: ['6', '7', '8'],
        countInStock: 18,
      },
    ],
    tags: ['rings', 'stack', 'gold', 'minimal'],
  },
  {
    name: 'Luxury Drop Earrings',
    slug: 'luxury-drop-earrings',
    categorySlug: 'earrings',
    description:
      'Statement luxury drop earrings with a luminous finish. A sculpted design that adds instant glamour to evening looks and celebrations.',
    status: 'public',
    variants: [
      {
        price: 1690,
        listPrice: 2090,
        images: ['/seed_data/product/Luxury Jewelry drop earrings.png'],
        countInStock: 12,
      },
    ],
    tags: ['earrings', 'drop', 'luxury', 'party'],
  },
  {
    name: 'Noorain Earrings',
    slug: 'noorain-earrings',
    categorySlug: 'earrings',
    description:
      'The Noorain earrings pair a delicate frame with a soft gleam. A versatile everyday pair that transitions easily from desk to dinner.',
    status: 'public',
    variants: [
      {
        price: 890,
        listPrice: 1190,
        images: ['/seed_data/product/noorain earings.png'],
        countInStock: 22,
      },
    ],
    tags: ['earrings', 'everyday', 'delicate'],
  },
  {
    name: 'Vintage Crystal Flower Bangle',
    slug: 'vintage-crystal-flower-bangle',
    categorySlug: 'bracelets',
    description:
      'A wide vintage-inspired bangle detailed with crystal flower motifs. An heirloom-style statement piece with an Indian heritage touch.',
    status: 'public',
    variants: [
      {
        price: 1590,
        listPrice: 1990,
        images: [
          '/seed_data/product/pngtree-d-bangle-bracelet-fashion-bracelets-vintage-indian-wide-white-crystal-flower.png',
        ],
        size: ['S', 'M', 'L'],
        countInStock: 10,
      },
    ],
    tags: ['bracelet', 'bangle', 'crystal', 'vintage'],
  },
  {
    name: 'Traditional Ethnic Chain Earrings',
    slug: 'traditional-ethnic-chain-earrings',
    categorySlug: 'earrings',
    description:
      'Long hanging chain earrings inspired by traditional ethnic craft. A dramatic, graceful drape that completes festive and bridal looks.',
    status: 'public',
    variants: [
      {
        price: 1190,
        listPrice: 1490,
        images: [
          '/seed_data/product/Traditional Ethnic Long Hanging Chain Earrings.png',
        ],
        countInStock: 14,
      },
    ],
    tags: ['earrings', 'ethnic', 'chain', 'festive'],
  },
  {
    name: 'Signature Gold Piece',
    slug: 'signature-gold-piece',
    categorySlug: 'necklaces',
    description:
      'A signature gold-tone piece finished with a soft, warm glow. A versatile addition to your everyday jewelry collection.',
    status: 'public',
    variants: [
      {
        price: 1490,
        listPrice: 1890,
        images: ['/seed_data/product/wmremove-transformed (9) 1.png'],
        countInStock: 16,
      },
    ],
    tags: ['gold', 'signature', 'everyday'],
  },
]

export const seedBanners: SeedBanner[] = [
  {
    title: 'Gift Something Extraordinary',
    redirect: '/search?tag=gifting',
    bannerUrl: '/seed_data/banner/gift.webp',
    bannerType: 'Hero',
    status: 'ACTIVE',
    expireAt: null,
  },
  {
    title: 'Everyday Fine Jewelry',
    redirect: '/search',
    bannerUrl: '/seed_data/banner/jewelry1.jpg',
    bannerType: 'Hero',
    status: 'ACTIVE',
    expireAt: null,
  },
  {
    title: 'Necklaces That Speak You',
    redirect: '/search?category=Necklaces',
    bannerUrl: '/seed_data/banner/necklaces.png',
    bannerType: 'Hero',
    status: 'ACTIVE',
    expireAt: null,
  },
]

export const seedBlogPosts: SeedBlogPost[] = [
  {
    title: 'Earrings That Elevate Every Look',
    slug: 'earrings-that-elevate-every-look',
    image: '/seed_data/blog/earings.png',
    categorySlug: 'blog-earrings',
    tags: ['earrings', 'styling', 'guide'],
    excerpt:
      'From subtle studs to bold drops, discover how the right pair of earrings can transform any outfit in seconds.',
    content:
      'Earrings are one of the easiest ways to change the mood of an outfit. A simple pair of studs keeps things polished for work, while a sculpted drop earring instantly turns an everyday look into something evening-ready.\n\nStart with your neckline. If you are wearing a high neck, a smaller earring keeps the look balanced. With an open neckline, longer drop or chain earrings add movement and draw the eye upward.\n\nFinally, think about proportion. Delicate frames work beautifully with soft, flowing fabrics, while bold statement pieces pair well with structured silhouettes. The trick is to let one element lead and keep the rest of your jewelry quiet.',
    date: '2026-01-10',
    author: 'Lemon Fashion',
    status: 'public',
  },
  {
    title: 'A Guide to Choosing the Perfect Ring',
    slug: 'a-guide-to-choosing-the-perfect-ring',
    image: '/seed_data/blog/rings.png',
    categorySlug: 'blog-rings',
    tags: ['rings', 'sizing', 'guide'],
    excerpt:
      'Finding a ring that fits and feels right is easier than you think. Here is a simple guide to sizing, stacking and styling.',
    content:
      'The perfect ring starts with the right fit. Measure your finger at the end of the day when it is naturally at its largest, and choose a size that slides on comfortably without squeezing.\n\nStacking is all about balance. Pair a thin band with a slightly wider one, and leave a little space between rings so each piece can breathe. Mixing textures — polished with brushed — adds depth without feeling busy.\n\nWhen in doubt, keep it personal. A ring you can wear every day, that matches your routine and your style, will always feel more special than a trend you only reach for now and then.',
    date: '2026-01-18',
    author: 'Lemon Fashion',
    status: 'public',
  },
]

export const seedFaqs: SeedFaq[] = [
  {
    question: 'How long does delivery take?',
    answer:
      'Orders are usually processed within 24 hours and delivered in 3–7 business days depending on your location. You will receive tracking details as soon as your order ships.',
    is_public: true,
    sortOrder: 1,
  },
  {
    question: 'Do you offer cash on delivery?',
    answer:
      'Yes, cash on delivery is available for selected locations. You can choose it at checkout along with other available payment methods.',
    is_public: true,
    sortOrder: 2,
  },
  {
    question: 'What is your return or exchange policy?',
    answer:
      'We accept returns or exchanges within 7 days of delivery for unused items in their original packaging. Please contact our support team to start a request.',
    is_public: true,
    sortOrder: 3,
  },
  {
    question: 'How can I track my order?',
    answer:
      'Once your order is shipped, we share a tracking link by email and SMS. You can also view the latest status from your account’s order history.',
    is_public: true,
    sortOrder: 4,
  },
  {
    question: 'Are your products hypoallergenic?',
    answer:
      'Most of our pieces are made with hypoallergenic, skin-friendly materials. If you have a specific allergy, check the product details or reach out to us before ordering.',
    is_public: true,
    sortOrder: 5,
  },
  {
    question: 'How should I care for my jewelry?',
    answer:
      'Keep your jewelry dry and away from perfume, lotions and harsh chemicals. Store each piece separately in a soft pouch, and wipe it gently with a dry cloth after wearing.',
    is_public: true,
    sortOrder: 6,
  },
  {
    question: 'Do you offer gift wrapping?',
    answer:
      'Yes, we offer elegant gift wrapping at checkout. You can also add a personalised message to make your gift extra special.',
    is_public: true,
    sortOrder: 7,
  },
  {
    question: 'Can I place a custom or bulk order?',
    answer:
      'Absolutely. We welcome custom and bulk orders for events, gifting and resale. Share your requirements through the contact page and our team will get back to you.',
    is_public: true,
    sortOrder: 8,
  },
]
