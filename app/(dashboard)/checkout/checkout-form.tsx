'use client'
import { useToast } from '@/hooks/use-toast'
import { createOrder } from '@/lib/actions/order.actions'
import { saveAddress } from '@/lib/actions/address.actions'
import { getActiveCoupons } from '@/lib/actions/coupon.actions'
import { ICoupon } from '@/lib/models/coupon.model'
import {
  FREE_SHIPPING_MIN_PRICE,
  SHIPPING_PRICE,
  TAX_RATE,
  DELIVERY_DAYS,
} from '@/config/data'
import {
  calculateFutureDate,
  cn,
  formatCurrency,
  formatDateTime,
  round2,
} from '@/lib/utils'
import { getImageUrl } from '@/lib/image-url'
import { ShippingAddressSchema } from '@/lib/validator'
import { zodResolver } from '@hookform/resolvers/zod'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Controller, FormProvider, SubmitHandler, useForm } from 'react-hook-form'
import CheckoutFooter from './checkout-footer'
import { CartItem, IAddressWithId, ShippingAddress } from '@/types'
import useIsMounted from '@/hooks/use-is-mounted'
import useCartStore from '@/hooks/use-cart-store'
import useSettingStore from '@/hooks/use-setting-store'
import ProductPrice from '@/components/shared/product/product-price'
import { startRazorpayCheckout } from '@/lib/razorpay-client'
import {
  ArrowLeft,
  Check,
  CreditCard,
  Lock,
  MapPin,
  Minus,
  Pencil,
  Plus,
  ShieldCheck,
  Ticket,
  Trash2,
  Truck,
  X,
} from 'lucide-react'

const shippingAddressDefaultValues =
  process.env.NODE_ENV === 'development'
    ? {
      fullName: 'John Doe',
      street: '1911, 65 Sherbrooke Est',
      city: 'Montreal',
      province: 'Quebec',
      phone: '4181234567',
      postalCode: 'H2X 1C4',
      country: 'Canada',
    }
    : {
      fullName: '',
      street: '',
      city: '',
      province: '',
      phone: '',
      postalCode: '',
      country: '',
    }

const StepBadge = ({
  step,
  done,
  active,
}: {
  step: number
  done?: boolean
  active?: boolean
}) => (
  <span
    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-circle text-sm font-bold transition-colors ${done
      ? 'bg-main text-light'
      : active
        ? 'bg-main text-light'
        : 'border border-main bg-secondary text-main'
      }`}
  >
    {done ? <Check className='h-4 w-4' /> : step}
  </span>
)

const StepHeading = ({
  step,
  title,
  done,
  active,
}: {
  step: number
  title: string
  done?: boolean
  active?: boolean
}) => (
  <div className='flex items-center gap-3'>
    <StepBadge step={step} done={done} active={active} />
    <h2 className='text-base font-bold md:text-lg'>{title}</h2>
    {done && (
      <div
        className={cn(
          'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2',
          'border-transparent bg-main text-light  hover:bg-main/80',
          'rounded-full border-main/20 bg-main/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-main hover:bg-main/10'
        )}
      >
        Done
      </div>
    )}
  </div>
)

const SectionCard = ({ children }: { children: React.ReactNode }) => (
  <section className=' p-5  md:p-6'>
    {children}
  </section>
)

const ItemThumb = ({
  item,
  className = 'h-14 w-14',
}: {
  item: CartItem
  className?: string
}) => (
  <div
    className={`relative ${className} shrink-0 overflow-hidden rounded-lg border border-main/60 bg-secondary`}
  >
    <Image
      src={getImageUrl(item.image)}
      alt={item.name}
      fill
      sizes='20vw'
      className='object-contain p-1'
    />
  </div>
)

const CheckoutForm = ({
  savedAddresses = [],
}: {
  savedAddresses?: IAddressWithId[]
}) => {
  const { toast } = useToast()
  const router = useRouter()
  const {
    setting: {
      site,
      availablePaymentMethods,
      defaultPaymentMethod,
    },
  } = useSettingStore()

  const {
    cart: {
      items,
      itemsPrice,
      shippingPrice,
      taxPrice,
      shippingAddress,
      paymentMethod = defaultPaymentMethod,
    },
    setShippingAddress,
    setPaymentMethod,
    updateItem,
    removeItem,
    clearCart,
  } = useCartStore()
  const isMounted = useIsMounted()

  const shippingAddressForm = useForm<ShippingAddress>({
    resolver: zodResolver(ShippingAddressSchema),
    defaultValues: shippingAddress || shippingAddressDefaultValues,
  })

  useEffect(() => {
    if (!isMounted || !shippingAddress) return
    shippingAddressForm.setValue('fullName', shippingAddress.fullName)
    shippingAddressForm.setValue('street', shippingAddress.street)
    shippingAddressForm.setValue('city', shippingAddress.city)
    shippingAddressForm.setValue('country', shippingAddress.country)
    shippingAddressForm.setValue('postalCode', shippingAddress.postalCode)
    shippingAddressForm.setValue('province', shippingAddress.province)
    shippingAddressForm.setValue('phone', shippingAddress.phone)
  }, [isMounted, shippingAddress, shippingAddressForm])

  const [isAddressSelected, setIsAddressSelected] = useState<boolean>(false)
  const [isPaymentMethodSelected, setIsPaymentMethodSelected] =
    useState<boolean>(false)
  const [showManualAddressForm, setShowManualAddressForm] =
    useState<boolean>(false)
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null
  )
  const [isPlacingOrder, setIsPlacingOrder] = useState<boolean>(false)

  const canReview = isAddressSelected && isPaymentMethodSelected

  const hasFreeShipping = itemsPrice >= FREE_SHIPPING_MIN_PRICE
  const displayShippingPrice = hasFreeShipping
    ? 0
    : typeof shippingPrice === 'number'
      ? shippingPrice
      : SHIPPING_PRICE
  const displayTaxPrice =
    typeof taxPrice === 'number' ? taxPrice : round2(itemsPrice * TAX_RATE)
  const displayTotalPrice = round2(
    itemsPrice + displayShippingPrice + displayTaxPrice
  )
  const freeShippingGap = Math.max(0, FREE_SHIPPING_MIN_PRICE - itemsPrice)
  const shippingProgress = Math.min(
    100,
    Math.round((itemsPrice / FREE_SHIPPING_MIN_PRICE) * 100)
  )

  const [coupons, setCoupons] = useState<ICoupon[]>([])
  const [couponCode, setCouponCode] = useState<string>('')
  const [appliedCoupon, setAppliedCoupon] = useState<ICoupon | null>(null)
  const [couponError, setCouponError] = useState<string | null>(null)
  const [isLoadingCoupons, setIsLoadingCoupons] = useState<boolean>(true)

  useEffect(() => {
    let active = true
    getActiveCoupons()
      .then((res) => {
        if (active) setCoupons(res.data ?? [])
      })
      .catch(() => { })
      .finally(() => {
        if (active) setIsLoadingCoupons(false)
      })
    return () => {
      active = false
    }
  }, [])

  const couponDiscount = appliedCoupon
    ? Math.min(appliedCoupon.value, itemsPrice)
    : 0
  const finalTotalPrice = round2(displayTotalPrice - couponDiscount)

  const applyCoupon = (coupon: ICoupon) => {
    if (itemsPrice < coupon.minAmount) {
      setCouponError(
        `This coupon requires a minimum order of ${formatCurrency(
          coupon.minAmount
        )}`
      )
      return
    }
    setAppliedCoupon(coupon)
    setCouponCode(coupon.code)
    setCouponError(null)
  }

  const handleApplyCouponCode = () => {
    const code = couponCode.trim().toUpperCase()
    if (!code) return
    const found = coupons.find((c) => c.code === code)
    if (!found) {
      setCouponError('This coupon code is invalid or has expired.')
      setAppliedCoupon(null)
      return
    }
    if (itemsPrice < found.minAmount) {
      setCouponError(
        `This coupon requires a minimum order of ${formatCurrency(
          found.minAmount
        )}`
      )
      return
    }
    setAppliedCoupon(found)
    setCouponCode(found.code)
    setCouponError(null)
  }

  const removeAppliedCoupon = () => {
    setAppliedCoupon(null)
    setCouponError(null)
    setCouponCode('')
  }

  const selectSavedAddress = (address: IAddressWithId) => {
    setShippingAddress({
      fullName: address.fullName,
      street: address.street,
      city: address.city,
      province: address.province,
      postalCode: address.postalCode,
      phone: address.phone,
      country: address.country,
    })
    setSelectedAddressId(address._id.toString())
    setShowManualAddressForm(false)
    setIsAddressSelected(true)
  }

  const onSubmitShippingAddress: SubmitHandler<ShippingAddress> = async (
    values
  ) => {
    setShippingAddress(values)
    setSelectedAddressId('new')
    setShowManualAddressForm(false)
    setIsAddressSelected(true)
    try {
      await saveAddress({
        ...values,
        label: 'Other',
        isDefault: savedAddresses.length === 0,
      })
    } catch {
      // saving to address book is optional — never block checkout
    }
  }

  const handleEditAddress = () => {
    setSelectedAddressId(null)
    setShowManualAddressForm(false)
    setIsAddressSelected(false)
  }

  const handlePlaceOrder = async () => {
    if (!shippingAddress) {
      toast({
        description: 'Please select a shipping address first.',
        variant: 'destructive',
      })
      return
    }
    setIsPlacingOrder(true)
    const res = await createOrder({
      items,
      shippingAddress,
      expectedDeliveryDate: calculateFutureDate(DELIVERY_DAYS),
      paymentMethod,
      coupon: appliedCoupon
        ? {
          code: appliedCoupon.code,
          value: appliedCoupon.value,
          minAmount: appliedCoupon.minAmount,
        }
        : undefined,
      itemsPrice,
      shippingPrice: displayShippingPrice,
      taxPrice: displayTaxPrice,
      totalPrice: finalTotalPrice,
    })
    if (!res.success) {
      setIsPlacingOrder(false)
      toast({
        description: res.message,
        variant: 'destructive',
      })
      return
    }

    const orderId = res.data?.orderId
    if (!orderId) {
      setIsPlacingOrder(false)
      toast({
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      })
      return
    }

    clearCart()

    if (paymentMethod === 'Cash On Delivery') {
      setIsPlacingOrder(false)
      router.push(`/order-success/${orderId}`)
      return
    }

    await startRazorpayCheckout({
      orderId,
      siteName: site.name,
      description: `Order #${orderId}`,
      prefill: {
        name: shippingAddress.fullName,
        contact: shippingAddress.phone,
      },
      onSuccess: () => {
        setIsPlacingOrder(false)
        router.push(`/order-success/${orderId}`)
      },
      onFailure: () => {
        setIsPlacingOrder(false)
        router.push(`/order-failed/${orderId}`)
      },
    })
  }

  const NewAddressForm = ({ onCancel }: { onCancel?: () => void }) => (
    <FormProvider {...shippingAddressForm}>
      <form
        method='post'
        onSubmit={shippingAddressForm.handleSubmit(onSubmitShippingAddress)}
        className='mt-4 space-y-4'
      >
        <div className='rounded-2xl border border-main/70 bg-gray-light p-4 md:p-5'>
          <div className='mb-4 flex items-center justify-between gap-3'>
            <p className='text-sm font-bold'>Add a new address</p>
            {onCancel && (
              <button
                type='button'
                onClick={onCancel}
                className='inline-flex items-center gap-1 text-sm font-semibold text-main hover:text-main'
              >
                <ArrowLeft className='h-4 w-4' />
                Back
              </button>
            )}
          </div>
          <div className='space-y-4'>
            <Controller
              control={shippingAddressForm.control}
              name='fullName'
              render={({ field, fieldState }) => (
                <div className='space-y-2 w-full'>
                  <label
                    htmlFor='checkout-fullName'
                    className={cn(
                      'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                      fieldState.error && 'text-red-600'
                    )}
                  >
                    Full Name
                  </label>
                  <input
                    id='checkout-fullName'
                    placeholder='Enter full name'
                    aria-invalid={!!fieldState.error}
                    className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                    {...field}
                  />
                  {fieldState.error?.message && (
                    <p className='text-[0.8rem] font-medium text-red-600'>
                      {String(fieldState.error.message)}
                    </p>
                  )}
                </div>
              )}
            />
            <Controller
              control={shippingAddressForm.control}
              name='street'
              render={({ field, fieldState }) => (
                <div className='space-y-2 w-full'>
                  <label
                    htmlFor='checkout-street'
                    className={cn(
                      'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                      fieldState.error && 'text-red-600'
                    )}
                  >
                    Street Address
                  </label>
                  <input
                    id='checkout-street'
                    placeholder='Enter street address'
                    aria-invalid={!!fieldState.error}
                    className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                    {...field}
                  />
                  {fieldState.error?.message && (
                    <p className='text-[0.8rem] font-medium text-red-600'>
                      {String(fieldState.error.message)}
                    </p>
                  )}
                </div>
              )}
            />
            <div className='grid gap-4 md:grid-cols-3'>
              <Controller
                control={shippingAddressForm.control}
                name='city'
                render={({ field, fieldState }) => (
                  <div className='space-y-2'>
                    <label
                      htmlFor='checkout-city'
                      className={cn(
                        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      City
                    </label>
                    <input
                      id='checkout-city'
                      placeholder='Enter city'
                      aria-invalid={!!fieldState.error}
                      className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                      {...field}
                    />
                    {fieldState.error?.message && (
                      <p className='text-[0.8rem] font-medium text-red-600'>
                        {String(fieldState.error.message)}
                      </p>
                    )}
                  </div>
                )}
              />
              <Controller
                control={shippingAddressForm.control}
                name='province'
                render={({ field, fieldState }) => (
                  <div className='space-y-2'>
                    <label
                      htmlFor='checkout-province'
                      className={cn(
                        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Province / State
                    </label>
                    <input
                      id='checkout-province'
                      placeholder='Enter province'
                      aria-invalid={!!fieldState.error}
                      className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                      {...field}
                    />
                    {fieldState.error?.message && (
                      <p className='text-[0.8rem] font-medium text-red-600'>
                        {String(fieldState.error.message)}
                      </p>
                    )}
                  </div>
                )}
              />
              <Controller
                control={shippingAddressForm.control}
                name='country'
                render={({ field, fieldState }) => (
                  <div className='space-y-2'>
                    <label
                      htmlFor='checkout-country'
                      className={cn(
                        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Country
                    </label>
                    <input
                      id='checkout-country'
                      placeholder='Enter country'
                      aria-invalid={!!fieldState.error}
                      className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                      {...field}
                    />
                    {fieldState.error?.message && (
                      <p className='text-[0.8rem] font-medium text-red-600'>
                        {String(fieldState.error.message)}
                      </p>
                    )}
                  </div>
                )}
              />
            </div>
            <div className='grid gap-4 md:grid-cols-2'>
              <Controller
                control={shippingAddressForm.control}
                name='postalCode'
                render={({ field, fieldState }) => (
                  <div className='space-y-2'>
                    <label
                      htmlFor='checkout-postalCode'
                      className={cn(
                        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Postal Code
                    </label>
                    <input
                      id='checkout-postalCode'
                      placeholder='Enter postal code'
                      aria-invalid={!!fieldState.error}
                      className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                      {...field}
                    />
                    {fieldState.error?.message && (
                      <p className='text-[0.8rem] font-medium text-red-600'>
                        {String(fieldState.error.message)}
                      </p>
                    )}
                  </div>
                )}
              />
              <Controller
                control={shippingAddressForm.control}
                name='phone'
                render={({ field, fieldState }) => (
                  <div className='space-y-2'>
                    <label
                      htmlFor='checkout-phone'
                      className={cn(
                        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
                        fieldState.error && 'text-red-600'
                      )}
                    >
                      Phone Number
                    </label>
                    <input
                      id='checkout-phone'
                      placeholder='Enter phone number'
                      aria-invalid={!!fieldState.error}
                      className='flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                      {...field}
                    />
                    {fieldState.error?.message && (
                      <p className='text-[0.8rem] font-medium text-red-600'>
                        {String(fieldState.error.message)}
                      </p>
                    )}
                  </div>
                )}
              />
            </div>
          </div>
        </div>
        <button
          type='submit'
          className={cn(
            'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
            'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main',
            'h-10 px-5 py-2',
            'gap-2 rounded-full font-bold'
          )}
        >
          <MapPin className='h-4 w-4' />
          Ship to this address
        </button>
      </form>
    </FormProvider>
  )

  const PaymentRow = ({
    name,
    commission,
    selected,
    onClick,
  }: {
    name: string
    commission: number
    selected: boolean
    onClick: () => void
  }) => (
    <button
      type='button'
      onClick={onClick}
      className={`flex w-full items-center gap-3  border px-4 py-3 text-left transition-all ${selected
        ? 'border-main bg-main/5 ring-2 ring-main/20'
        : 'border-main hover:border-main/40 hover:bg-secondary/40'
        }`}
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-circle ${selected
          ? 'bg-main/10 text-main'
          : 'bg-secondary text-main'
          }`}
      >
        <CreditCard className='h-4 w-4' />
      </span>
      <span className='flex-1'>
        <span className='block text-sm font-bold'>{name}</span>
        <span className='block text-xs text-main'>
          {commission > 0
            ? `${commission}% processing fee`
            : 'No extra charges'}
        </span>
      </span>
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-circle border-2 ${selected ? 'border-main bg-main text-light' : 'border-main'
          }`}
      >
        {selected && <Check className='h-3 w-3' />}
      </span>
    </button>
  )

  const AddressCard = ({
    address,
    selected,
    onSelect,
  }: {
    address: IAddressWithId
    selected: boolean
    onSelect: (a: IAddressWithId) => void
  }) => (
    <button
      type='button'
      onClick={() => onSelect(address)}
      className={`flex flex-col  border p-4 text-left transition-all ${selected
        ? 'border-main bg-main/5 ring-2 ring-main/20'
        : 'border-main bg-secondary hover:border-main/40'
        }`}
    >
      <span className='flex items-center gap-2'>
        <MapPin
          className={`h-4 w-4 shrink-0 ${selected ? 'text-main' : 'text-main'
            }`}
        />
        <span className='truncate text-sm font-bold'>{address.label}</span>
        {address.isDefault && (
          <div
            className={cn(
              'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2',
              'border-transparent bg-main text-light  hover:bg-main/80',
              'rounded-full bg-oranges px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-light'
            )}
          >
            Default
          </div>
        )}
        <span
          className={`ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-circle border-2 ${selected ? 'border-main bg-main text-light' : 'border-main'
            }`}
        >
          {selected && <Check className='h-3 w-3' />}
        </span>
      </span>
      <span className='mt-2 text-sm font-semibold'>{address.fullName}</span>
      <span className='mt-0.5 text-xs text-main'>
        {address.street}
      </span>
      <span className='text-xs text-main'>
        {address.city}, {address.province} {address.postalCode}
      </span>
      <span className='text-xs text-main'>
        {address.country} · {address.phone}
      </span>
    </button>
  )

  const OrderSummary = () => {
    return (
      <div className='rounded-2xl border border-main/70 bg-secondary '>
        <div className={cn('p-2 sm:p-6 pt-0', 'p-5')}>
          <div className='mb-4 flex items-center justify-between'>
            <p className='text-base font-bold'>Order Summary</p>
            <div
              className={cn(
                'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2',
                'border-transparent bg-secondary text-main hover:bg-secondary/80',
                'rounded-full px-2 py-0.5 text-xs'
              )}
            >
              {items.length} {items.length === 1 ? 'Item' : 'Items'}
            </div>
          </div>

          {hasFreeShipping ? (
            <div className='mt-3 flex items-center gap-2  bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700'>
              <Truck className='h-4 w-4 shrink-0' />
              Your order qualifies for FREE Shipping
            </div>
          ) : (
            <div className='mt-3  border border-main/60 bg-light p-3 '>
              <p className='text-xs text-main'>
                Add{' '}
                <span className='font-semibold text-oranges'>
                  <ProductPrice price={freeShippingGap} plain />
                </span>{' '}
                more to qualify for{' '}
                <span className='font-semibold'>FREE Shipping</span>
              </p>
              <div className='mt-2 h-1.5 overflow-hidden rounded-full bg-secondary'>
                <div
                  className='h-full rounded-full bg-gradient-to-r from-oranges to-main transition-all duration-500'
                  style={{ width: `${shippingProgress}%` }}
                />
              </div>
            </div>
          )}

          {items.length > 0 && (
            <div className='mt-3 space-y-3  border border-main/60 bg-light p-3 '>
              {appliedCoupon ? (
                <div className='flex items-center justify-between gap-3'>
                  <div className='flex items-center gap-2'>
                    <span className='flex h-7 w-7 shrink-0 items-center justify-center rounded-circle bg-emerald-500/15'>
                      <Check className='h-3.5 w-3.5 text-emerald-600' />
                    </span>
                    <div>
                      <p className='text-xs font-bold uppercase tracking-wide text-emerald-700'>
                        {appliedCoupon.code}
                      </p>
                      <p className='text-[11px] text-main'>
                        {formatCurrency(appliedCoupon.value)} off applied
                      </p>
                    </div>
                  </div>
                  <button
                    type='button'
                    onClick={removeAppliedCoupon}
                    className='flex h-7 w-7 shrink-0 items-center justify-center rounded-circle text-main transition-colors hover:bg-red-600/10 hover:text-red-600'
                    title='Remove coupon'
                  >
                    <X className='h-4 w-4' />
                  </button>
                </div>
              ) : (
                <>
                  <p className='text-xs font-bold'>Apply Coupon</p>
                  <div className='flex gap-2'>
                    <input
                      type='text'
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleApplyCouponCode()
                        }
                      }}
                      placeholder='Enter coupon code'
                      className={cn(
                        'flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
                        'h-9 flex-1 font-mono uppercase'
                      )}
                    />
                    <button
                      type='button'
                      onClick={handleApplyCouponCode}
                      disabled={!couponCode.trim()}
                      className={cn(
                        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                        'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main',
                        'h-8 rounded-lg px-3 text-xs',
                        'h-9 '
                      )}
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && (
                    <p className='text-[11px] font-medium text-red-500'>
                      {couponError}
                    </p>
                  )}
                </>
              )}

              {isLoadingCoupons ? (
                <p className='border-t border-main/50 pt-3 text-[11px] text-main'>
                  Loading available coupons…
                </p>
              ) : (
                coupons.length > 0 && (
                  <div className='border-t border-main/50 pt-3'>

                    <div className='max-h-36 space-y-1.5 overflow-y-auto pr-1'>
                      {coupons.map((coupon) => {
                        const isApplied = appliedCoupon?._id === coupon._id
                        const isEligible =
                          !isApplied && itemsPrice >= coupon.minAmount
                        return (
                          <button
                            type='button'
                            key={String(coupon._id)}
                            disabled={!isEligible}
                            onClick={() => applyCoupon(coupon)}
                            className={`w-full rounded-lg border p-2 text-left transition-colors ${isEligible
                              ? 'border-main/60 hover:border-main/40 hover:bg-main/5'
                              : 'cursor-not-allowed border-main/30 opacity-45'
                              }`}
                          >
                            <div className='flex items-center justify-between gap-2'>
                              <span className='flex items-center gap-1.5 font-mono text-[11px] font-bold text-main'>
                                <Ticket className='h-3.5 w-3.5 shrink-0' />
                                {coupon.code}
                              </span>
                              <span className='text-[11px] font-semibold'>
                                <ProductPrice price={coupon.value} plain /> off
                              </span>
                            </div>
                            <p className='mt-0.5 text-[10px] text-main'>
                              Min. order <ProductPrice price={coupon.minAmount} plain />
                              {isApplied ? ' · Applied' : ''}
                            </p>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          <div className='mt-2 space-y-2 border-t pt-4 text-sm'>
            <div className='flex justify-between'>
              <span className='text-main'>Items:</span>
              <span className='font-semibold'>
                <ProductPrice price={itemsPrice} plain />
              </span>
            </div>
            <div className='flex justify-between'>
              <span className='text-main'>Shipping & Handling:</span>
              <span className='font-semibold'>
                {displayShippingPrice === 0 ? (
                  'FREE'
                ) : (
                  <ProductPrice price={displayShippingPrice} plain />
                )}
              </span>
            </div>
            <div className='flex justify-between'>
              <span className='text-main'>
                Tax ({Math.round(TAX_RATE * 100)}%):
              </span>
              <span className='font-semibold'>
                <ProductPrice price={displayTaxPrice} plain />
              </span>
            </div>
            {appliedCoupon && couponDiscount > 0 && (
              <div className='flex justify-between text-emerald-600'>
                <span className='text-main'>
                  Coupon ({appliedCoupon.code}):
                </span>
                <span className='font-semibold'>
                  -<ProductPrice price={couponDiscount} plain />
                </span>
              </div>
            )}
            <div className='flex justify-between border-t pt-3 text-base font-bold'>
              <span>Order Total:</span>
              <span>
                <ProductPrice price={finalTotalPrice} plain />
              </span>
            </div>
          </div>

          <button
            onClick={handlePlaceOrder}
            disabled={isPlacingOrder}
            className={cn(
              'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
              'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main',
              'h-10 px-5 py-2',
              'mt-5 w-full gap-2 rounded-full font-bold'
            )}
          >
            <Lock className='h-4 w-4' />
            {isPlacingOrder ? 'Placing Order…' : 'Place Your Order'}
          </button>

          <div className='mt-4 flex items-start gap-2 border-t pt-4 text-xs text-main'>
            Secure checkout · 100% protected payments. Free &amp; easy 30-day
            returns.
          </div>
        </div>
      </div>
    )
  }



  return (
    <main className=' px-4 pb-12 highlight-link sm:px-6 lg:px-8'>
      <div className='flex flex-wrap items-center justify-between gap-3 py-6 md:py-8'>
        <div>
          <p className='mt-1 text-sm text-main'>
            Review your order and complete payment.
          </p>
        </div>
        <button
          onClick={() => router.push('/cart')}
          className={cn(
            'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
            'border border-main bg-gray-light hover:bg-secondary hover:text-main',
            'h-8 rounded-lg px-3 text-xs',
            'gap-2'
          )}
        >
          <ArrowLeft className='h-4 w-4' />
          Back to cart
        </button>
      </div>
      <div className='grid gap-6 md:grid-cols-3'>
        <div className='space-y-6 md:col-span-2'>
          <div className='mb-6 flex items-center gap-4 overflow-hidden  '>
            <span className='flex  items-center justify-center  text-main '>
              <Truck className='h-5 w-5' />
            </span>
            <div className='flex items-center gap-2'>
              <p className='text-[11px] font-semibold  tracking-wide text-main'>
                Estimated Delivery
              </p>
              <p className='text-sm font-bold text-main'>
                {formatDateTime(calculateFutureDate(DELIVERY_DAYS)).dateOnly}
                <span className='font-medium text-main'>
                  {' '}
                  · delivered in {DELIVERY_DAYS} days
                </span>
              </p>
            </div>
          </div>

          <div className='space-y-6 md:col-span-2'>
              <div>
                <StepHeading
                  step={1}
                  title='Shipping Address'
                  done={isAddressSelected && !!shippingAddress}
                  active={!isAddressSelected}
                />
                {isAddressSelected && shippingAddress ? (
                  <div className='mt-4  border border-main/30 bg-main/5 p-4'>
                    <div className='flex items-start justify-between gap-4'>
                      <div className='flex gap-3'>
                        <span className='mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-circle bg-main/10 text-main'>
                          <MapPin className='h-4 w-4' />
                        </span>
                        <div className='text-sm'>
                          <p className='font-bold'>{shippingAddress.fullName}</p>
                          <p className='mt-0.5 text-main'>
                            {shippingAddress.street}
                          </p>
                          <p className='text-main'>
                            {shippingAddress.city}, {shippingAddress.province}{' '}
                            {shippingAddress.postalCode},{' '}
                            {shippingAddress.country}
                          </p>
                          <p className='text-main'>
                            {shippingAddress.phone}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={handleEditAddress}
                        className={cn(
                          'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                          'border border-main bg-gray-light hover:bg-secondary hover:text-main',
                          'h-8 rounded-lg px-3 text-xs',
                          'shrink-0 gap-1.5'
                        )}
                      >
                        <Pencil className='h-3.5 w-3.5' />
                        Change
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {savedAddresses.length > 0 && (
                      <>
                        <p className='mb-3 mt-4 text-sm text-main'>
                          Select a saved address or add a new one
                        </p>
                        <div className='grid gap-3 sm:grid-cols-2'>
                          {savedAddresses.map((address) => (
                            <AddressCard
                              key={address._id.toString()}
                              address={address}
                              selected={
                                selectedAddressId === address._id.toString()
                              }
                              onSelect={selectSavedAddress}
                            />
                          ))}
                          <button
                            type='button'
                            onClick={() => setShowManualAddressForm(true)}
                            className='flex min-h-[7.5rem] items-center justify-center gap-2  border border-dashed border-main text-sm font-semibold text-main transition-colors hover:border-main hover:text-main'
                          >
                            <Plus className='h-4 w-4' />
                            Add new address
                          </button>
                        </div>
                      </>
                    )}
                    {showManualAddressForm && savedAddresses.length > 0 && (
                      <NewAddressForm
                        onCancel={() => setShowManualAddressForm(false)}
                      />
                    )}
                    {savedAddresses.length === 0 && (
                      <>
                        <p className='mb-1 mt-4 text-sm text-main'>
                          You have no saved addresses yet. Add one below to
                          continue.
                        </p>
                        <NewAddressForm />
                      </>
                    )}
                  </>
                )}

              </div>
                <StepHeading
                  step={2}
                  title='Payment Method'
                  done={isPaymentMethodSelected}
                  active={!isPaymentMethodSelected}
                />
                <p className='mb-3 mt-4 text-sm text-main'>
                  Choose how you want to pay
                </p>
                <div className='space-y-3'>
                  {availablePaymentMethods.map((pm) => (
                    <PaymentRow
                      key={pm.name}
                      name={pm.name}
                      commission={pm.commission}
                      selected={paymentMethod === pm.name}
                      onClick={() => {
                        setPaymentMethod(pm.name)
                        setIsPaymentMethodSelected(true)
                      }}
                    />
                  ))}
                </div>

               <div className='mb-3 flex items-center justify-between'>
                  <p className='text-sm font-bold'>Your Items</p>
                  <div
                    className={cn(
                      'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2',
                      'border-transparent bg-secondary text-main hover:bg-secondary/80',
                      'rounded-full px-2 py-0.5 text-xs'
                    )}
                  >
                    {items.length} {items.length === 1 ? 'Item' : 'Items'}
                  </div>
                </div>
                <div className='space-y-3'>
                  {items.map((item) => (
                    <div
                      key={item.clientId}
                      className='flex gap-3  border border-main/60 p-3'
                    >
                      <ItemThumb item={item} className='h-16 w-16' />
                      <div className='flex min-w-0 flex-1 flex-col'>
                        <div className='flex items-start justify-between gap-3'>
                          <p className='truncate text-sm font-semibold'>
                            {item.name}
                          </p>
                          <p className='shrink-0 text-sm font-bold'>
                            <ProductPrice price={item.price} plain />
                          </p>
                        </div>
                        <p className='mt-0.5 flex items-center gap-2 text-xs text-main'>
                          {item.color && <span>{item.color}</span>}
                          {item.size && (
                            <div
                              className={cn(
                                'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2',
                                'text-main',
                                'h-5 px-1.5 text-[10px]'
                              )}
                            >
                              {item.size}
                            </div>
                          )}
                        </p>
                        <div className='mt-2 flex items-center justify-between gap-3'>
                          <div className='flex items-center gap-2'>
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
                                  updateItem(
                                    item,
                                    Math.min(item.countInStock, item.quantity + 1)
                                  )
                                }
                                className='flex h-9 w-9 items-center justify-center rounded-circle text-main transition-colors hover:text-main disabled:opacity-40'
                              >
                                <Plus className='h-4 w-4' />
                              </button>
                            </div>
                            <button
                              type='button'
                              onClick={() => removeItem(item)}
                              className={cn(
                                'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                                'hover:bg-secondary hover:text-main',
                                'h-8 rounded-lg px-3 text-xs',
                                'gap-1.5 text-main hover:text-red-600'
                              )}
                            >
                              <Trash2 className='h-4 w-4' />
                              <span className='hidden sm:inline'>Remove</span>
                            </button>
                          </div>
                          <p className='text-xs text-main'>
                            Line total:{' '}
                            <span className='font-semibold text-main'>
                              <ProductPrice
                                price={item.price * item.quantity}
                                plain
                              />
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className='mt-6 border-t pt-5'>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={isPlacingOrder}
                    className={cn(
                      'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                      'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main',
                      'h-10 px-5 py-2',
                      'w-full gap-2 rounded-full py-3 font-bold'
                    )}
                  >
                    <Lock className='h-4 w-4' />
                    {isPlacingOrder ? 'Placing Order…' : 'Place Your Order'}
                  </button>
                  <p className='mt-3 text-center text-xs text-main'>
                    Secure checkout · 100% protected payments. Free & easy 30-day returns.
                   
                
                  </p>
                </div>

              <CheckoutFooter />
            </div>
        </div>
        <div className=''>{OrderSummary()}</div>
      </div>
    </main>
  )
}
export default CheckoutForm
