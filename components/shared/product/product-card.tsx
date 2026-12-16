'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Star, Trash2, X } from 'lucide-react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import useCartStore from '@/hooks/use-cart-store'
import { useToast } from '@/hooks/use-toast'
import { WishlistItem } from '@/hooks/use-wishlist-store'
import { IProductDisplay } from '@/types'
import { CartItem } from '@/types'
import { generateId, round2 } from '@/lib/utils'
import { getImageUrl } from '@/lib/image-url'

import useAddToCart from '@/hooks/use-add-to-cart'
import SizePromptDialog from './size-prompt-dialog'
import ProductPrice from './product-price'
import WishlistButton from './wishlist-button'

export function ShareButton({ name, slug }: { name: string; slug: string }) {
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
      className='flex h-9 w-9 items-center justify-center  transition-transform duration-200 hover:scale-110'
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
        className='flex h-9 w-9 items-center justify-center transition-transform duration-200 hover:scale-110'
      >
        <Image
          src='/product/image-expand.png'
          alt=''
          width={18}
          height={18}
          className='h-[18px] w-auto object-contain'
        />
      </button>

      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
        <DialogPrimitive.Portal>
          {/* Overlay */}
          <DialogPrimitive.Overlay
            className='fixed inset-0 z-50 bg-dark/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0'
          />

          {/* Dialog */}
          <DialogPrimitive.Content
            className='fixed left-1/2 top-1/2 z-50 grid w-[90vw] max-w-2xl -translate-x-1/2 -translate-y-1/2 gap-2 border bg-gray-light p-2 duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-lg'
          >
            {/* Accessible Title */}
            <DialogPrimitive.Title className='sr-only'>
              {name}
            </DialogPrimitive.Title>

            {/* Image */}
            <div className='relative mx-auto h-[65vh] max-h-[550px] min-h-[250px] w-full bg-light'>
              <Image
                src={getImageUrl(image)}
                alt={name}
                fill
                sizes='90vw'
                className='object-contain'
              />
            </div>

            {/* Close Button */}
            <DialogPrimitive.Close
              aria-label='Close image'
              className='absolute right-4 top-4 z-10 rounded-sm bg-light/80 p-2 opacity-80 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-main'
            >
              <X className='h-4 w-4' />
              <span className='sr-only'>Close</span>
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  )
}


const isProductData = (
  p: IProductDisplay | WishlistItem
): p is IProductDisplay => 'images' in p

export default function ProductCard({
  product,
  isWishlist = false,
  onRemove,
  showAddToCart = true,
}: {
  product: IProductDisplay | WishlistItem
  isWishlist?: boolean
  onRemove?: (productId: string) => void
  showAddToCart?: boolean
}) {
  const images = isProductData(product) ? product.images : [product.image]
  const category = isProductData(product)
    ? product.categoryName
    : product.category
  const countInStock = isProductData(product) ? product.countInStock : 10
  const avgRating = isProductData(product) ? product.avgRating : undefined
  const listPrice = isProductData(product) ? product.listPrice : 0
  const roundedPrice = Math.round(product.price)
  const roundedList = Math.round(listPrice)
  const discountPercent =
    roundedList > roundedPrice
      ? Math.round(((roundedList - roundedPrice) / roundedList) * 100)
      : 0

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

  const sizes = isProductData(product) ? product.size ?? [] : []
  const cart = useAddToCart({ item: orderItem, sizes })

  return (
    <div className='text-main  group relative flex flex-col overflow-hidden  border-main/60  card-hover hover:border-main/30'>
      <div className='flex bg-gray-light flex-col relative space-y-1.5'>
        <div className='relative'>
          <Link href={`/product/${product.slug}`} className='block'>
            <div className='relative h-48 w-full overflow-hidden '>
              <Image
                src={getImageUrl(images[0])}
                alt={product.name}
                fill
                sizes='60vw'
                className='object-contain '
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


        </div>

        {/* Actions: like, share, expand */}
        <div className=' justify-center flex gap-2 m-0'>
          <WishlistButton item={wishlistItem} imageIcon />
          <ShareButton name={product.name} slug={product.slug} />
          <ExpandButton name={product.name} image={images[0]} />
        </div>

        {/* Discount badge on image (top-left) */}
        {discountPercent > 0 && (
          <div className='absolute top-2 left-1 z-20  bg-main px-2 py-1 text-base font-bold text-light shadow-sm'>
            -{discountPercent}%
          </div>
        )}

        {/* Rating badge on image (top-right) */}
        {avgRating !== undefined && avgRating > 0 && (
          <div className='absolute top-3 right-3 z-20 flex items-center gap-1 '>
            <Star className='h-3.5 w-3.5 fill-oranges text-oranges' />
            <span className='text-xs font-bold text-main'>
              {avgRating.toFixed(1)}
            </span>
          </div>
        )}
      </div>

      <div className='flex-1 bg-gray-light space-y-1 justify-center text-center '>
        <Link
          href={`/product/${product.slug}`}
          className='text-sm font-semibold leading-snug transition-colors'
          style={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {product.name}
        </Link>
        <div className="flex justify-center">
          <ProductPrice
            price={product.price}
            className="text-center"
            listPrice={listPrice}
          />
        </div>
      </div>

      {(showAddToCart || (isWishlist && onRemove)) && (
        <div className='flex  items-center pt-3'>
          <div className='flex w-full items-center gap-2'>
            {showAddToCart && (
              <div className='flex-1'>
                <button
                  type='button'
                  aria-label='Add to Cart'
                  onClick={cart.addToCart}
                  disabled={cart.isAdding}
                  className='inline-flex w-full items-center justify-center whitespace-nowrap font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98] h-8 px-3 text-xs gap-1.5 bg-dark text-light'
                >
                  <span className='max-sm:hidden'>ADD TO CART</span>
                </button>
                {sizes.length > 0 && (
                  <SizePromptDialog cart={cart} sizes={sizes} itemName={product.name} />
                )}
              </div>
            )}
            {isWishlist && onRemove && (
              <button
                type='button'
                aria-label='Remove from wishlist'
                onClick={() => onRemove(product._id)}
                className='inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 h-10 w-10 shrink-0 rounded-full border border-main/60 text-main transition-colors hover:bg-red-600/10 hover:text-red-600 max-sm:hidden'
              >
                <Trash2 className='h-4 w-4' />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}


export function GiftProductCard({
  product,
}: {
  product: IProductDisplay | WishlistItem
}) {
  const images = isProductData(product) ? product.images : [product.image]
  const category = isProductData(product)
    ? product.categoryName
    : product.category
  const countInStock = isProductData(product) ? product.countInStock : 10

  const listPrice = isProductData(product) ? product.listPrice : 0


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

  const sizes = isProductData(product) ? product.size ?? [] : []
  const cart = useAddToCart({ item: orderItem, sizes })

  return (
    <div className='text-main bg-gray-light p-3 group relative flex flex-col overflow-hidden card-hover'>
      <div className='border border-main p-3 '>
        <div className='flex items-center gap-3 relative bg-secondary p-3 '>

           <div className='absolute top-5 right-5 items-center z-10 justify-center  '
                  >
                    <Image
                      src='/common/stars.png'
                      alt='Shop Now'
                      width={586}
                      height={116}
                      className='h-8 w-auto'
                    />
                  </div>

          {/* Left: Product Image */}
          <div className='relative w-2/5 shrink-0'>
            <Link href={`/product/${product.slug}`} className='block'>
              <div className='relative h-40 w-full overflow-hidden'>
                <Image
                  src={getImageUrl(images[0])}
                  alt={product.name}
                  fill
                  sizes='40vw'
                  className='object-contain'
                />
              </div>
            </Link>
          </div>

          {/* Right: Product Details */}
          <div className='flex min-w-0 flex-1 items-start flex-col gap-3'>

            {/* Actions */}
            <div className='flex gap-2'>
              <WishlistButton item={wishlistItem} imageIcon />
              <ShareButton name={product.name} slug={product.slug} />
              <ExpandButton name={product.name} image={images[0]} />
            </div>

            {/* Name & Price */}
            <div className='space-y-2 text-center'>
              <Link
                href={`/product/${product.slug}`}
                className='text-sm font-semibold leading-snug transition-colors'
                style={{
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {product.name}
              </Link>
              <ProductPrice
                price={product.price}
                className='text-center'
                listPrice={listPrice}
              />
            </div>

            {/* Add to Cart */}
            <div>
              <button
                type='button'
                aria-label='Add to Cart'
                onClick={cart.addToCart}
                disabled={cart.isAdding}
                className='inline-flex w-full items-center justify-center'
              >
               
 <Image
            src='/common/add_to_cart.png'
            alt='Shop Now'
            width={586}
            height={116}
            className='h-8 w-auto'
          />

              </button>
              {sizes.length > 0 && (
                <SizePromptDialog cart={cart} sizes={sizes} itemName={product.name} />
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}


export function CartItemRow({ item }: { item: CartItem }) {
  const { updateItem, removeItem } = useCartStore()
  const roundedPrice = Math.round(item.price)
  const roundedList = Math.round(item.listPrice ?? 0)
  const discountPercent =
    roundedList > roundedPrice
      ? Math.round(((roundedList - roundedPrice) / roundedList) * 100)
      : 0

  
  return (
    <div className='group relative flex flex-col gap-4  border border-main/60 bg-light p-4  transition-all hover:border-main/30 sm:flex-row sm:items-center sm:gap-6'>
      <Link
        href={`/product/${item.slug}`}
        className='shrink-0 self-center sm:self-auto'
      >
        <div className='relative h-28 w-28 overflow-hidden  bg-gradient-to-br from-secondary/10 via-gray-light to-main/[0.05]'>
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
        <p className='text-xs uppercase tracking-[0.12em] text-main/60'>
          {item.category}
        </p>
        <div className='flex flex-wrap items-center gap-2'>
          <Link
          href={`/product/${item.slug}`}
          className='text-base font-semibold leading-snug text-main transition-colors hover:text-main'
        >
          {item.name}
        </Link>
            {item.size && (
          <span className='text-sm font-semibold leading-snug text-main transition-colors'>
           |  Size: {item.size}
          </span>
        )}
        </div>
        

        <div className='flex flex-wrap items-center gap-2'>
          <ProductPrice
            price={item.price}
            listPrice={item.listPrice ?? 0}
            className='text-base'
          />
          {discountPercent > 0 && (
            <span className='text-xs font-semibold text-green-700'>
              {discountPercent}% off
            </span>
          )}
        </div>

        <p className='text-sm text-main/75 absolute bottom-4 right-3'>
          Line total:{' '}
          <span className='font-semibold text-main'>
            <ProductPrice price={round2(item.price * item.quantity)} plain />
          </span>
        </p>

      

        <div className='flex flex-wrap items-center gap-3 pt-1'>
          <label className='inline-flex px-2 items-center text-sm font-medium focus:ring-2 focus:ring-main/30 text-main border border-main/60 '>
            <span>Qty:</span>
            <select
              aria-label='Quantity'
              value={item.quantity}
              onChange={(e) => updateItem(item, Number(e.target.value))}
              className='h-7   px-1 text-sm font-semibold text-main outline-none '
            >
              {Array.from(
                { length: Math.max(1, item.countInStock) },
                (_, i) => i + 1
              ).map((qty) => (
                <option key={qty} value={qty}>
                  {qty}
                </option>
              ))}
            </select>
          </label>

          <button
            type='button'
            onClick={() => removeItem(item)}
            className='inline-flex items-center absolute top-2 right-2 gap-1.5 rounded-full border border-main  p-2 text-xs font-medium text-main transition-colors hover:border-red-600/40 hover:bg-red-600/10 hover:text-red-600'
          >
            <Trash2 className='h-3.5 w-3.5' />
            
          </button>

          <div>
            <WishlistButton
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

     
    </div>
  )
}


export function WishlistProductCard({
  product,
  onRemove,
}: {
  product: IProductDisplay | WishlistItem
  onRemove: (productId: string) => void
}) {
  const images = isProductData(product) ? product.images : [product.image]
  const category = isProductData(product)
    ? product.categoryName
    : product.category
  const countInStock = isProductData(product) ? product.countInStock : 10
  const listPrice = isProductData(product) ? product.listPrice : 0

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

  const sizes = isProductData(product) ? product.size ?? [] : []
  const cart = useAddToCart({ item: orderItem, sizes })

  return (
    <div className='group flex gap-4  border border-main/60 bg-light p-3 text-main transition-all hover:border-main/30'>
      <Link
        href={'/product/' + product.slug}
        className='shrink-0 self-center'
      >
        <div className='relative h-28 w-28 overflow-hidden mb-2 bg-gray-light sm:h-32 sm:w-32'>
          <Image
            src={getImageUrl(images[0])}
            alt={product.name}
            fill
            sizes='128px'
            className='object-contain'
          />
        </div>
         <button
            type='button'
            aria-label='Add to cart'
            onClick={cart.addToCart}
            disabled={cart.isAdding || countInStock === 0}
            className='inline-flex w-full items-center justify-center whitespace-nowrap font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98] h-8 px-3 text-xs gap-1.5 bg-dark text-light'
                >
                  <span className='max-sm:hidden'>ADD TO CART</span>
          </button>
      </Link>

      <div className='flex min-w-0 flex-1 items-center gap-3'>
        <div className='min-w-0 flex-1 space-y-1.5'>
          <p className='text-xs uppercase tracking-[0.12em] text-main/60'>
            {category}
          </p>
          <Link
            href={'/product/' + product.slug}
            className='block text-sm font-semibold leading-snug text-main transition-colors hover:text-main/80 sm:text-base'
            style={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {product.name}
          </Link>
          <ProductPrice price={product.price} listPrice={listPrice} />
         
        </div>

        <div className='flex shrink-0 flex-col items-center gap-2'>
          <ExpandButton name={product.name} image={images[0]} />
          <ShareButton name={product.name} slug={product.slug} />

             <button
            type='button'
            aria-label='Remove from wishlist'
            onClick={() => onRemove(product._id)}
            className='inline-flex h-9 w-9 items-center justify-center  text-main transition-colors hover:border-red-600/40 hover:bg-red-600/10 hover:text-red-600'
          >
            <Trash2 className='h-4 w-4' />
          </button>
          {sizes.length > 0 && (
            <SizePromptDialog cart={cart} sizes={sizes} itemName={product.name} />
          )}
        </div>
      </div>
    </div>
  )
}
