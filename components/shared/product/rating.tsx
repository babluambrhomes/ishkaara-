import React from 'react'
import { Star } from 'lucide-react'

export default function Rating({
  rating = 0,
  size = 5,
}: {
  rating: number
  size?: number
}) {
  const fullStars = Math.floor(rating)
  const partialStar = rating % 1
  const emptyStars = 5 - Math.ceil(rating)

  return (
    <div
      className='flex items-center'
      aria-label={`Rating: ${rating} out of 5 stars`}
    >
      {[...Array(fullStars)].map((_, i) => (
        <Star
          key={`full-${i}`}
          style={{ width: `${size * 0.25}rem`, height: `${size * 0.25}rem` }}
          className={`w-${size} h-${size} fill-oranges text-oranges`}
        />
      ))}
      {partialStar > 0 && (
        <div className='relative'>
          <Star style={{ width: `${size * 0.25}rem`, height: `${size * 0.25}rem` }} className={`w-${size} h-${size} text-oranges`} />
          <div
            className='absolute top-0 left-0 overflow-hidden'
            style={{ width: `${partialStar * 100}%` }}
          >
            <Star style={{ width: `${size * 0.25}rem`, height: `${size * 0.25}rem` }} className={`w-${size} h-${size} fill-oranges text-oranges`} />
          </div>
        </div>
      )}
      {[...Array(emptyStars)].map((_, i) => (
        <Star
          key={`empty-${i}`}
          style={{ width: `${size * 0.25}rem`, height: `${size * 0.25}rem` }}
          className={`w-${size} h-${size} text-main/60`}
        />
      ))}
    </div>
  )
}
