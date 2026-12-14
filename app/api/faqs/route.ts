import { NextResponse } from 'next/server'

import { connectToDatabase } from '@/config/db'
import Faq from '@/lib/models/faq.model'

export const dynamic = 'force-dynamic'

export const GET = async () => {
  try {
    await connectToDatabase()

    const faqs = await Faq.find({ is_public: true })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean()

    return NextResponse.json({ faqs })
  } catch {
    return NextResponse.json(
      { message: 'Failed to load FAQs' },
      { status: 500 }
    )
  }
}
