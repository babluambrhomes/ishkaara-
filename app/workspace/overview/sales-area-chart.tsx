/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import ProductPrice from '@/components/shared/product/product-price'
import { formatDateTime } from '@/lib/utils'
import React from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
  XAxis,
  YAxis,
} from 'recharts'

interface CustomTooltipProps extends TooltipProps<number, string> {
  active?: boolean
  payload?: { value: number }[]
  label?: string
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
}) => {
  if (active && payload && payload.length) {
    return (
      <div className='rounded-xl border border-main/60 bg-secondary px-3 py-2 '>
        <p className='text-xs font-medium text-main'>
          {label && formatDateTime(new Date(label)).dateOnly}
        </p>
        <p className='text-main mt-0.5 text-lg font-bold'>
          <ProductPrice price={payload[0].value} plain />
        </p>
      </div>
    )
  }
  return null
}

const CustomXAxisTick: React.FC<any> = ({ x, y, payload }) => {
  return (
    <text
      x={x}
      y={y + 12}
      textAnchor='middle'
      fill='#5C2B06'
      className='text-[11px]'
    >
      {formatDateTime(new Date(payload.value)).dateOnly}
    </text>
  )
}

export default function SalesAreaChart({ data }: { data: any[] }) {
  return (
    <ResponsiveContainer width='100%' height={400}>
      <AreaChart
        data={data}
        margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
      >
        <defs>
          <linearGradient id='salesFill' x1='0' y1='0' x2='0' y2='1'>
            <stop
              offset='0%'
              stopColor='#5C2B06'
              stopOpacity={0.35}
            />
            <stop
              offset='100%'
              stopColor='#5C2B06'
              stopOpacity={0}
            />
          </linearGradient>
        </defs>
        <CartesianGrid
          vertical={false}
          stroke='#5C2B06'
          strokeDasharray='4 4'
        />
        <XAxis
          dataKey='date'
          tick={<CustomXAxisTick />}
          interval={3}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
        />
        <YAxis
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value: number) => `$${value}`}
          tick={{ fill: '#5C2B06' }}
          width={56}
        />
        <Tooltip
          content={<CustomTooltip />}
          cursor={{ stroke: 'rgb(92 43 6 / 0.35)', strokeWidth: 1 }}
        />
        <Area
          type='monotone'
          dataKey='totalSales'
          stroke='#5C2B06'
          strokeWidth={2.5}
          fill='url(#salesFill)'
          activeDot={{
            r: 5,
            stroke: '#F7E6DC',
            strokeWidth: 2,
            fill: '#5C2B06',
          }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
