'use client'

import * as React from 'react'
import { CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { DateRange, DayPicker, UI } from 'react-day-picker'
import * as PopoverPrimitive from '@radix-ui/react-popover'

import { cn, formatDateTime } from '@/lib/utils'

const buttonBaseClasses =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0'
const buttonDefaultClasses = cn(
  buttonBaseClasses,
  'bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-10 px-5 py-2'
)
const buttonOutlineClasses = cn(
  buttonBaseClasses,
  'border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 px-5 py-2'
)
const buttonGhostClasses = cn(
  buttonBaseClasses,
  'hover:bg-secondary hover:text-main h-10 px-5 py-2'
)

export function CalendarDateRangePicker({
  defaultDate,
  setDate,
  className,
}: {
  defaultDate?: DateRange
  setDate: React.Dispatch<React.SetStateAction<DateRange | undefined>>
  className?: string
}) {
  const [calendarDate, setCalendarDate] = React.useState<DateRange | undefined>(
    defaultDate
  )

  return (
    <div className={cn('grid gap-2', className)}>
      <PopoverPrimitive.Root>
        <PopoverPrimitive.Trigger asChild>
          <button
            id='date'
            type='button'
            className={cn(
              buttonOutlineClasses,
              'justify-start text-left font-normal',
              !calendarDate && 'text-main'
            )}
          >
            <CalendarIcon className='mr-0 h-4 w-4' />
            {calendarDate?.from ? (
              calendarDate.to ? (
                <>
                  {formatDateTime(calendarDate.from).dateOnly} -{' '}
                  {formatDateTime(calendarDate.to).dateOnly}
                </>
              ) : (
                formatDateTime(calendarDate.from).dateOnly
              )
            ) : (
              <span>Pick a date</span>
            )}
          </button>
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            onCloseAutoFocus={() => setCalendarDate(defaultDate)}
            align='end'
            sideOffset={4}
            className='z-50 w-auto rounded-md border bg-light p-0 text-main outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2'
          >
            <DayPicker
              mode='range'
              defaultMonth={defaultDate?.from}
              selected={calendarDate}
              onSelect={setCalendarDate}
              numberOfMonths={2}
              showOutsideDays
              className='relative p-3'
              classNames={{
                [UI.Months]:
                  'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
                [UI.Month]: 'space-y-4',
                [UI.MonthCaption]: 'flex justify-center pt-2',
                [UI.CaptionLabel]: 'text-sm font-medium',
                [UI.Nav]:
                  'absolute inset-x-0 top-0 z-50 flex items-center justify-between px-1',
                [UI.PreviousMonthButton]: cn(
                  buttonOutlineClasses,
                  'h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100'
                ),
                [UI.NextMonthButton]: cn(
                  buttonOutlineClasses,
                  'h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100'
                ),
                [UI.Chevron]: 'size-4',
                [UI.MonthGrid]: 'w-full border-collapse space-y-1',
                [UI.Weekdays]: 'flex',
                [UI.Weekday]:
                  'text-main rounded-md w-8 font-normal text-[0.8rem]',
                [UI.Week]: 'flex w-full mt-2',
                [UI.Day]: cn(
                  'relative p-0 text-center text-sm focus-within:relative focus-within:z-20',
                  '[&[aria-selected]]:bg-secondary [&[aria-selected].day-outside]:bg-secondary/50 [&[aria-selected].day-range-end]:rounded-r-md',
                  '[&[aria-selected].day-range-start]:rounded-l-md first:[&[aria-selected]]:rounded-l-md last:[&[aria-selected]]:rounded-r-md'
                ),
                [UI.DayButton]: cn(
                  buttonGhostClasses,
                  'h-8 w-8 p-0 font-normal'
                ),
                range_start: 'day-range-start',
                range_end: 'day-range-end',
                selected:
                  'bg-main text-light hover:bg-main hover:text-light focus:bg-main focus:text-light',
                today: 'bg-secondary text-main',
                outside:
                  'day-outside text-main aria-selected:bg-secondary/50 aria-selected:text-main',
                disabled: 'text-main opacity-50',
                range_middle:
                  'aria-selected:bg-secondary aria-selected:text-main',
                hidden: 'invisible',
              }}
              components={{
                Chevron: ({ className: chevronClassName, orientation, ...props }) =>
                  orientation === 'left' || orientation === 'up' ? (
                    <ChevronLeft
                      className={cn('size-4', chevronClassName)}
                      {...props}
                    />
                  ) : (
                    <ChevronRight
                      className={cn('size-4', chevronClassName)}
                      {...props}
                    />
                  ),
              }}
            />
            <div className='flex gap-4 p-4 pt-0'>
              <PopoverPrimitive.Close asChild>
                <button
                  type='button'
                  className={buttonDefaultClasses}
                  onClick={() => setDate(calendarDate)}
                >
                  Apply
                </button>
              </PopoverPrimitive.Close>
              <PopoverPrimitive.Close asChild>
                <button type='button' className={buttonOutlineClasses}>
                  Cancel
                </button>
              </PopoverPrimitive.Close>
            </div>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    </div>
  )
}
