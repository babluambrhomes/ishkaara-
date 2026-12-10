'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Minus, Plus, Star, Trash2 } from 'lucide-react'

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import useCartStore from '@/hooks/use-cart-store'
import { useToast } from '@/hooks/use-toast'
import { WishlistItem } from '@/hooks/use-wishlist-store'
import { IProductDisplay } from '@/types'
import { CartItem } from '@/types'
import { generateId, round2 } from '@/lib/utils'
import { getImageUrl } from '@/lib/image-url'

import AddToCart from './add-to-cart'
import AddToWishlist from '../add-to-wishlist'
import ProductPrice from './product-price'

function ShareButton({ name, slug }: { name: string; slug: string }) {
  const { toast } = useToast()

  const handleShare = async () => {
    const url =
      typeof window !== 'undefined'
        ? `${window.location.origin}/product/${slug}`
        : `/product/${slug}`
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: name, url })
      } else {
        await navigator.clipboard.writeText(url)
        toast({ description: 'Link copied' })
      }
    } catch {
      // user cancelled or share failed; ignore
    }
  }

  return (
    <button
      type='button'
      aria-label='Share product'
      onClick={handleShare}
      className='flex h-9 w-9 items-center justify-center rounded-full bg-light/90 shadow-sm backdrop-blur-sm transition-transform duration-200 hover:scale-110'
    >
      <Image
        src='/product/share.png'
        alt=''
        width={18}
        height={18}
        className='h-[18px] w-auto object-contain'
      />
    </button>
  )
}

function ExpandButton({ name, image }: { name: string; image: string }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type='button'
        aria-label='Expand image'
        onClick={() => setOpen(true)}
        className='flex h-9 w-9 items-center justify-center rounded-full bg-light/90 shadow-sm backdrop-blur-sm transition-transform duration-200 hover:scale-110'
      >
        <Image
          src='/product/image-expand.png'
          alt=''
          width={18}
          height={18}
          className='h-[18px] w-auto object-contain'
        />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className='max-w-3xl p-2'>
          <DialogTitle className='sr-only'>{name}</DialogTitle>
          <div className='relative aspect-square w-full bg-light'>
            <Image
              src={getImageUrl(image)}
              alt={name}
              fill
              sizes='100vw'
              className='object-contain'
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

function ProductCardImage({
  name,
  slug,
  images,
  countInStock,
  wishlistItem,
  avgRating,
}: {
  name: string
  slug: string
  images: string[]
  countInStock: number
  wishlistItem: WishlistItem
  avgRating?: number
}) {
  return (
    <div className='relative'>
      <Link href={`/product/${slug}`} className='block'>
        <div className='relative aspect-square w-full overflow-hidden rounded-xl bg-gradient-to-br from-secondary/10 via-gray-light to-main/[0.05]'>
          <Image
            src={getImageUrl(images[0])}
            alt={name}
            fill
            sizes='80vw'
            className='object-contain mix-blend-multiply'
          />
        </div>
      </Link>

      {/* Out of stock overlay */}
      {countInStock === 0 && (
        <div className='absolute inset-0 z-10 flex items-center justify-center bg-gray-light/50 backdrop-blur-[1px]'>
          <span className='rounded-full bg-red-600 px-5 py-1.5 text-xs font-bold uppercase tracking-widest text-light '>
            Out of Stock
          </span>
        </div>
      )}

      {/* Actions: like, share, expand */}
      <div className='absolute right-2 top-2 z-20 flex flex-col gap-2'>
        <AddToWishlist
          item={wishlistItem}
          imageIcon
          className='bg-light/90 shadow-sm backdrop-blur-sm'
        />
        <ShareButton name={name} slug={slug} />
        <ExpandButton name={name} image={images[0]} />
      </div>

      {/* Rating badge on image (bottom-right) */}
      {avgRating !== undefined && avgRating > 0 && (
        <div className='absolute bottom-2 right-2 z-20 flex items-center gap-1 rounded-full bg-light/90 px-2 py-0.5 shadow-sm backdrop-blur-sm'>
          <Star className='h-3.5 w-3.5 fill-oranges text-oranges' />
          <span className='text-xs font-bold text-main'>
            {avgRating.toFixed(1)}
          </span>
        </div>
      )}
    </div>
  )
}

function ProductCardDetails({
  name,
  slug,
  price,
  listPrice,
  centered = true,
}: {
  name: string
  slug: string
  price: number
  listPrice: number
  centered?: boolean
}) {
  const align = centered ? 'text-center' : 'text-left'
  return (
    <div className={`flex-1 space-y-1 ${align}`}>
      <Link
        href={`/product/${slug}`}
        className='text-sm font-semibold leading-snug transition-colors'
        style={{
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {name}
      </Link>
      <ProductPrice
        price={price}
        listPrice={listPrice}
        forListing
        centered={centered}
        simple
      />
    </div>
  )
}

const isProductData = (
  p: IProductDisplay | WishlistItem
): p is IProductDisplay => 'images' in p

export default function ProductCard({
  product,
  isWishlist = false,
  onRemove,
}: {
  product: IProductDisplay | WishlistItem
  isWishlist?: boolean
  onRemove?: (productId: string) => void
}) {
  const images = isProductData(product) ? product.images : [product.image]
  const category = isProductData(product)
    ? product.categoryName
    : product.category
  const countInStock = isProductData(product) ? product.countInStock : 10

  const wishlistItem: WishlistItem = {
    _id: product._id,
    name: product.name,
    slug: product.slug,
    price: round2(product.price),
    image: images[0],
    category,
  }

  const orderItem: CartItem = {
    clientId: generateId(),
    product: product._id,
    variantId: isProductData(product) ? product.variantId : undefined,
    size: '',
    countInStock,
    name: product.name,
    slug: product.slug,
    category,
    price: round2(product.price),
    quantity: 1,
    image: images[0],
  }

  return (
    <Card className='group relative flex flex-col overflow-hidden rounded-2xl border-main/60 bg-gray-light  card-hover hover:border-main/30'>
      <CardHeader className='p-2 pb-0'>
        <ProductCardImage
          name={product.name}
          slug={product.slug}
          images={images}
          countInStock={countInStock}
          wishlistItem={wishlistItem}
          avgRating={isProductData(product) ? product.avgRating : undefined}
        />
      </CardHeader>
      <CardContent className='flex-1 px-3 pb-2 pt-2'>
        <ProductCardDetails
          name={product.name}
          slug={product.slug}
          price={product.price}
          listPrice={isProductData(product) ? product.listPrice : 0}
          centered={false}
        />
      </CardContent>
      <CardFooter className='px-3 pb-3 pt-0'>
        <div className='flex w-full items-center gap-2'>
          <div className='flex-1'>
            <AddToCart
              compact
              showBuyNow={false}
              item={orderItem}
              sizes={isProductData(product) ? product.size ?? [] : []}
            />
          </div>
          {isWishlist && onRemove && (
            <Button
              variant='ghost'
              size='icon'
              aria-label='Remove from wishlist'
              onClick={() => onRemove(product._id)}
              className='shrink-0 rounded-full border border-main/60 text-main transition-colors hover:bg-red-600/10 hover:text-red-600 max-sm:hidden'
            >
              <Trash2 className='h-4 w-4' />
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  )
}

export function ProductCardSlider({
  product,
  hideDetails = false,
}: {
  product: IProductDisplay
  hideDetails?: boolean
}) {
  const wishlistItem: WishlistItem = {
    _id: product._id,
    name: product.name,
    slug: product.slug,
    price: round2(product.price),
    image: product.images[0],
    category: product.categoryName,
  }

  const orderItem: CartItem = {
    clientId: generateId(),
    product: product._id,
    variantId: product.variantId,
    size: '',
    countInStock: product.countInStock,
    name: product.name,
    slug: product.slug,
    category: product.categoryName,
    price: round2(product.price),
    quantity: 1,
    image: product.images[0],
  }

  return (
    <div className='group flex flex-col bg-light overflow-hidden rounded-2xl'>
      <ProductCardImage
        name={product.name}
        slug={product.slug}
        images={product.images}
        countInStock={product.countInStock}
        wishlistItem={wishlistItem}
        avgRating={product.avgRating}
      />
      {!hideDetails && (
        <div className='flex-1 p-3'>
          <ProductCardDetails
            name={product.name}
            slug={product.slug}
            price={product.price}
            listPrice={product.listPrice}
            centered={false}
          />
          <div className='mt-3'>
            <AddToCart
              compact
              showBuyNow={false}
              item={orderItem}
              sizes={product.size ?? []}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export function CartItemRow({ item }: { item: CartItem }) {
  const { updateItem, removeItem } = useCartStore()

  return (
    <div className='group flex flex-col gap-4 rounded-2xl border border-main/60 bg-light p-4  transition-all hover:border-main/30 sm:flex-row sm:items-center sm:gap-6'>
      <Link
        href={`/product/${item.slug}`}
        className='shrink-0 self-center sm:self-auto'
      >
        <div className='relative h-28 w-28 overflow-hidden rounded-xl bg-gradient-to-br from-secondary/10 via-gray-light to-main/[0.05]'>
          <Image
            src={getImageUrl(item.image)}
            alt={item.name}
            fill
            sizes='112px'
            className='object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105'
          />
        </div>
      </Link>

      <div className='flex-1 space-y-2.5'>
        <Link
          href={`/product/${item.slug}`}
          className='text-base font-semibold leading-snug text-main transition-colors hover:text-main'
        >
          {item.name}
        </Link>

        {item.size && (
          <span className='inline-flex items-center rounded-full border border-main bg-secondary/40 px-2.5 py-0.5 text-xs font-medium text-main'>
            Size: {item.size}
          </span>
        )}

        <div className='flex flex-wrap items-center gap-2 pt-1'>
          <div className='inline-flex items-center rounded-full border border-main bg-gray-light'>
            <button
              type='button'
              aria-label='Decrease quantity'
              disabled={item.quantity <= 1}
              onClick={() =>
                updateItem(item, Math.max(1, item.quantity - 1))
              }
              className='flex h-9 w-9 items-center justify-center rounded-circle text-main transition-colors hover:text-main disabled:opacity-40'
            >
              <Minus className='h-4 w-4' />
            </button>
            <span className='w-8 text-center text-sm font-semibold text-main'>
              {item.quantity}
            </span>
            <button
              type='button'
              aria-label='Increase quantity'
              disabled={item.quantity >= item.countInStock}
              onClick={() =>
                updateItem(item, Math.min(item.countInStock, item.quantity + 1))
              }
              className='flex h-9 w-9 items-center justify-center rounded-circle text-main transition-colors hover:text-main disabled:opacity-40'
            >
              <Plus className='h-4 w-4' />
            </button>
          </div>

          <button
            type='button'
            onClick={() => removeItem(item)}
            className='inline-flex items-center gap-1.5 rounded-full border border-main px-3.5 py-2 text-xs font-medium text-main transition-colors hover:border-red-600/40 hover:bg-red-600/10 hover:text-red-600'
          >
            <Trash2 className='h-3.5 w-3.5' />
            Remove
          </button>

          <div>
            <AddToWishlist
            item={{
              _id: item.product,
              name: item.name,
              slug: item.slug,
              price: round2(item.price),
              image: item.image,
              category: item.category,
            }}
          
          />
          </div>
        </div>
      </div>

      <div className='shrink-0 text-right sm:w-24'>
        <p className='text-lg font-bold text-main'>
          <ProductPrice price={item.price * item.quantity} plain />
        </p>
        {item.quantity > 1 && (
          <p className='whitespace-nowrap text-xs text-main'>
            {item.quantity} x <ProductPrice price={item.price} plain />
          </p>
        )}
      </div>
    </div>
  )
}
