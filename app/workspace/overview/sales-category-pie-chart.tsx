/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import React from 'react'
import {
  PieChart,
  Pie,
  ResponsiveContainer,
  Cell,
  Tooltip,
  TooltipProps,
} from 'recharts'

const COLORS = [
  '#5C2B06',
  '#E7B21B',
  'rgb(92 43 6 / 0.7)',
  'rgb(231 178 27 / 0.65)',
  'rgb(0 0 0 / 0.55)',
  '#F7E6DC',
]

interface CustomTooltipProps extends TooltipProps<number, string> {
  active?: boolean
  payload?: { name?: string; value: number; payload?: { _id?: string } }[]
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const item = payload[0]
    return (
      <div className='rounded-xl border border-main/60 bg-secondary px-3 py-2 '>
        <p className='text-xs font-medium text-main'>
          {item.payload?._id ?? item.name}
        </p>
        <p className='mt-0.5 text-lg font-bold text-main'>
          {item.value}{' '}
          <span className='text-xs font-medium text-main'>
            sales
          </span>
        </p>
      </div>
    )
  }
  return null
}

export default function SalesCategoryPieChart({ data }: { data: any[] }) {
  if (!data || data.length === 0) {
    return (
      <div className='flex h-[280px] items-center justify-center text-sm text-main'>
        No category data for this period
      </div>
    )
  }

  const total = data.reduce((sum, d) => sum + (d.totalSales || 0), 0)

  return (
    <div className='flex flex-col items-center gap-6 sm:flex-row'>
      <div className='relative h-[260px] w-full sm:w-1/2'>
        <ResponsiveContainer width='100%' height='100%'>
          <PieChart>
            <Pie
              data={data}
              dataKey='totalSales'
              nameKey='_id'
              cx='50%'
              cy='50%'
              innerRadius={62}
              outerRadius={100}
              paddingAngle={2}
              stroke='#F7E6DC'
              strokeWidth={2}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center'>
          <span className='text-xs font-medium text-main'>
            Total
          </span>
          <span className='text-2xl font-bold tracking-tight'>{total}</span>
          <span className='text-[11px] text-main'>sales</span>
        </div>
      </div>

      <ul className='w-full space-y-3 sm:w-1/2'>
        {data.map((entry, index) => {
          const pct = total
            ? Math.round((entry.totalSales / total) * 100)
            : 0
          return (
            <li key={entry._id} className='flex items-center gap-3'>
              <span
                className='h-3 w-3 shrink-0 rounded-circle'
                style={{ background: COLORS[index % COLORS.length] }}
              />
              <span className='min-w-0 flex-1 truncate text-sm font-medium'>
                {entry._id}
              </span>
              <span className='text-sm font-semibold tabular-nums'>
                {entry.totalSales}
              </span>
              <span className='w-10 text-right text-xs text-main tabular-nums'>
                {pct}%
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
