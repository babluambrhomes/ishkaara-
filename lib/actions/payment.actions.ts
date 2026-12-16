'use server'

import { auth } from '@/auth'
import { connectToDatabase } from '@/config/db'
import Payment, { IPayment } from '@/lib/models/payment.model'
import { isStaffRole } from '@/lib/roles'
import { formatError } from '@/lib/utils'
import { getSetting } from './setting.actions'

export type PaymentListData = {
  data: IPayment[]
  totalPages: number
  totalPayments: number
}

export async function getAllPaymentsForAdmin({
  page = 1,
  limit,
  status = 'all',
}: {
  page?: number
  limit?: number
  status?: string
}): Promise<PaymentListData> {
  const session = await auth()
  if (!isStaffRole(session?.user?.role)) {
    throw new Error('Staff permission required')
  }

  const {
    common: { pageSize },
  } = await getSetting()
  limit = limit || pageSize
  await connectToDatabase()

  const filter: Record<string, unknown> = {}
  if (status && status !== 'all') filter.status = status

  const skip = (page - 1) * limit
  const [data, totalPayments] = await Promise.all([
    Payment.find(filter)
      .populate('user', 'name email phone')
      .populate('order', '_id totalPrice status createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Payment.countDocuments(filter),
  ])

  return {
    data: JSON.parse(JSON.stringify(data)) as IPayment[],
    totalPages: Math.ceil(totalPayments / limit),
    totalPayments,
  }
}

export async function getPaymentById(id: string) {
  const session = await auth()
  if (!isStaffRole(session?.user?.role)) {
    throw new Error('Staff permission required')
  }

  await connectToDatabase()
  const payment = await Payment.findById(id)
    .populate('user', 'name email phone role')
    .populate('order')
    .lean()
  return payment ? (JSON.parse(JSON.stringify(payment)) as IPayment) : null
}

export async function getPaymentByOrderId(orderId: string) {
  try {
    const session = await auth()
    if (!isStaffRole(session?.user?.role)) {
      throw new Error('Staff permission required')
    }

    await connectToDatabase()
    const payment = await Payment.findOne({ order: orderId })
      .populate('user', 'name email phone role')
      .populate('order')
      .lean()
    return {
      success: true,
      data: payment ? (JSON.parse(JSON.stringify(payment)) as IPayment) : null,
    }
  } catch (error) {
    return { success: false, message: formatError(error), data: null }
  }
}
