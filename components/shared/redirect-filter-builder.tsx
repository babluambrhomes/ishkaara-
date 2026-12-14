'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as SelectPrimitive from '@radix-ui/react-select'
import { Check, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react'
import { formatCurrency, toSlug } from '@/lib/utils'
import {
  buildSearchUrl,
  emptySearchFilterState,
  isSearchUrl,
  parseSearchUrl,
  SEARCH_RATING_OPTIONS,
  SEARCH_SORT_ORDERS,
  type SearchFilterState,
} from '@/lib/search-filters'
import { useSearchFilterOptions } from '@/hooks/use-search-filter-options'

export type BuilderState = SearchFilterState

export const emptyBuilder: BuilderState = emptySearchFilterState

export { buildSearchUrl, parseSearchUrl }

const ALL = 'all'

const inputClass =
  'flex h-10 w-full  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'

function FilterSelect({
  value,
  onValueChange,
  placeholder,
  options,
}: {
  value: string
  onValueChange: (value: string) => void
  placeholder: string
  options: { value: string; label: string }[]
}) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
      <SelectPrimitive.Trigger className='flex h-9 w-full max-w-md items-center justify-between whitespace-nowrap rounded-md border border-main bg-transparent px-3 py-2 text-sm ring-offset-gray-light placeholder:text-main focus:outline-none focus:ring-1 focus:ring-main disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1'>
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon asChild>
          <ChevronDown className='h-4 w-4 opacity-50' />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position='popper'
          className='relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-light text-main data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1'
        >
          <SelectPrimitive.ScrollUpButton className='flex cursor-default items-center justify-center py-1'>
            <ChevronUp className='h-4 w-4' />
          </SelectPrimitive.ScrollUpButton>
          <SelectPrimitive.Viewport className='p-1 h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]'>
            {options.map((opt) => (
              <SelectPrimitive.Item
                key={opt.value}
                value={opt.value}
                className='relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-secondary focus:text-main data-[disabled]:pointer-events-none data-[disabled]:opacity-50'
              >
                <span className='absolute right-2 flex h-3.5 w-3.5 items-center justify-center'>
                  <SelectPrimitive.ItemIndicator>
                    <Check className='h-4 w-4' />
                  </SelectPrimitive.ItemIndicator>
                </span>
                <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
          <SelectPrimitive.ScrollDownButton className='flex cursor-default items-center justify-center py-1'>
            <ChevronDown className='h-4 w-4' />
          </SelectPrimitive.ScrollDownButton>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

export function RedirectFilterBuilder({
  value,
  onChange,
  label = 'Redirect URL',
  placeholder = 'e.g. /search?category=Shirts',
}: {
  value: string
  onChange: (url: string) => void
  label?: string
  placeholder?: string
}) {
  const [builder, setBuilder] = useState<BuilderState>(() =>
    parseSearchUrl(value)
  )
  const [isCustom, setIsCustom] = useState(() => !isSearchUrl(value))
  const lastEmitted = useRef<string | null>(null)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  const { categories, tags, sizes, priceBounds, loading } =
    useSearchFilterOptions(builder.category)

  const rangeMax =
    priceBounds.max > priceBounds.min
      ? priceBounds.max
      : priceBounds.min + 100

  // Price is stored as the "lo-hi" string the search page parses. A range that
  // spans the whole catalogue means the same as no price filter at all.
  const priceRange = useMemo(() => {
    const clamp = (n: number) =>
      Math.min(Math.max(n, priceBounds.min), rangeMax)
    if (!builder.price || builder.price === ALL) {
      return { lo: priceBounds.min, hi: rangeMax }
    }
    const [lo, hi] = builder.price.split('-').map(Number)
    return {
      lo: Number.isNaN(lo) ? priceBounds.min : clamp(lo),
      hi: Number.isNaN(hi) ? rangeMax : clamp(hi),
    }
  }, [builder.price, priceBounds.min, rangeMax])

  const emit = useCallback((url: string) => {
    lastEmitted.current = url
    onChangeRef.current(url)
  }, [])

  useEffect(() => {
    // Ignore the value we just emitted, otherwise re-parsing it would strip
    // the text the admin is currently typing.
    if (lastEmitted.current !== null && lastEmitted.current === value) {
      lastEmitted.current = null
      return
    }
    lastEmitted.current = null
    setBuilder(parseSearchUrl(value))
    setIsCustom(!isSearchUrl(value))
  }, [value])

  // Sizes and tags are scoped to the chosen category, so a value that no longer
  // exists in that category would produce a dead link.
  useEffect(() => {
    if (loading) return
    const invalidSize = builder.size !== ALL && !sizes.includes(builder.size)
    const invalidTag =
      builder.tag !== ALL && !tags.some((t) => toSlug(t) === builder.tag)
    if (!invalidSize && !invalidTag) return
    const next = {
      ...builder,
      size: invalidSize ? ALL : builder.size,
      tag: invalidTag ? ALL : builder.tag,
    }
    setBuilder(next)
    emit(buildSearchUrl(next))
  }, [sizes, tags, loading, builder, emit])

  const update = (key: keyof BuilderState, v: string) => {
    let next = { ...builder, [key]: v }
    if (key === 'category' && v !== builder.category) {
      next = { ...next, size: ALL, tag: ALL }
    }
    setBuilder(next)
    setIsCustom(false)
    emit(buildSearchUrl(next))
  }

  const onManualChange = (url: string) => {
    setBuilder(parseSearchUrl(url))
    setIsCustom(!isSearchUrl(url))
    emit(url)
  }

  const commitPrice = (lo: number, hi: number) => {
    const clampedLo = Math.min(Math.max(lo, priceBounds.min), rangeMax)
    const clampedHi = Math.min(Math.max(hi, priceBounds.min), rangeMax)
    const price =
      clampedLo <= priceBounds.min && clampedHi >= rangeMax
        ? ALL
        : `${clampedLo}-${clampedHi}`
    update('price', price)
  }

  return (
    <div className='space-y-2'>
      <label className='text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'>
        {label}
      </label>

      <div className='grid grid-cols-2 gap-2 lg:grid-cols-4'>
        <FilterSelect
          value={builder.category}
          onValueChange={(v) => update('category', v)}
          placeholder='Category'
          options={[
            { value: ALL, label: 'Any category' },
            ...categories.map((c) => ({ value: c, label: c })),
          ]}
        />

        <FilterSelect
          value={builder.rating}
          onValueChange={(v) => update('rating', v)}
          placeholder='Rating'
          options={[
            { value: ALL, label: 'Any rating' },
            ...SEARCH_RATING_OPTIONS.map((r) => ({
              value: r.value,
              label: r.label,
            })),
          ]}
        />

        <FilterSelect
          value={builder.size}
          onValueChange={(v) => update('size', v)}
          placeholder='Size'
          options={[
            { value: ALL, label: 'Any size' },
            ...sizes.map((s) => ({ value: s, label: s })),
          ]}
        />

        <FilterSelect
          value={builder.tag}
          onValueChange={(v) => update('tag', v)}
          placeholder='Tag'
          options={[
            { value: ALL, label: 'Any tag' },
            ...tags.map((t) => ({ value: toSlug(t), label: t })),
          ]}
        />

        <FilterSelect
          value={builder.sort}
          onValueChange={(v) => update('sort', v)}
          placeholder='Sort'
          options={SEARCH_SORT_ORDERS.map((s) => ({
            value: s.value,
            label: s.name,
          }))}
        />
      </div>

      <div className='grid grid-cols-1 gap-2 sm:grid-cols-2'>
        <input
          placeholder='Search text (optional)'
          value={builder.q}
          onChange={(e) => update('q', e.target.value)}
          className={inputClass}
        />
        <div className='flex items-center gap-2'>
          <input
            type='number'
            min={priceBounds.min}
            max={rangeMax}
            value={priceRange.lo}
            aria-label='Minimum price'
            onChange={(e) => {
              const lo = Number(e.target.value)
              setBuilder((prev) => ({
                ...prev,
                price: `${lo}-${priceRange.hi}`,
              }))
            }}
            onBlur={(e) => commitPrice(Number(e.target.value), priceRange.hi)}
            className={inputClass}
          />
          <span className='text-sm text-main'>to</span>
          <input
            type='number'
            min={priceBounds.min}
            max={rangeMax}
            value={priceRange.hi}
            aria-label='Maximum price'
            onChange={(e) => {
              const hi = Number(e.target.value)
              setBuilder((prev) => ({
                ...prev,
                price: `${priceRange.lo}-${hi}`,
              }))
            }}
            onBlur={(e) => commitPrice(priceRange.lo, Number(e.target.value))}
            className={inputClass}
          />
          <span className='shrink-0 text-xs text-main'>
            {formatCurrency(priceBounds.min)} – {formatCurrency(rangeMax)}
          </span>
        </div>
      </div>

      <input
        placeholder={placeholder}
        value={value}
        onChange={(e) => onManualChange(e.target.value)}
        className={inputClass}
      />

      <div className='flex flex-wrap items-center gap-2'>
        {isCustom && value && (
          <div className='inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 text-main'>
            Custom URL
          </div>
        )}
        {value && (
          <a
            href={value}
            target='_blank'
            rel='noopener noreferrer'
            className='inline-flex items-center gap-1 text-xs text-main hover:underline'
          >
            <ExternalLink className='h-3 w-3' />
            Preview: {value}
          </a>
        )}
      </div>
    </div>
  )
}
