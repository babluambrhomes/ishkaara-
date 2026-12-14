import { NextRequest, NextResponse } from 'next/server'

import { connectToDatabase } from '@/config/db'
import Category from '@/lib/models/category.model'

export const dynamic = 'force-dynamic'

export const GET = async (request: NextRequest) => {
  try {
    const type = request.nextUrl.searchParams.get('type')
    const filter: Record<string, unknown> = { status: 'public' }
    if (type === 'product' || type === 'blog') filter.type = type

    await connectToDatabase()
    const categories = await Category.find(filter)
      .select('name slug type imageUrl')
      .sort({ name: 1 })
      .lean()

    return NextResponse.json({ categories })
  } catch {
    return NextResponse.json(
      { message: 'Failed to load categories' },
      { status: 500 }
    )
  }
}
