import { Document, Model, model, models, Schema, Types } from 'mongoose'

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'

export interface IPaymentResult {
  id?: string
  status?: string
  email_address?: string
  pricePaid?: string
  razorpay_order_id?: string
  razorpay_payment_id?: string
  razorpay_signature?: string
}

export interface IPayment extends Document {
  order: Types.ObjectId | string
  user: Types.ObjectId | string
  method: string
  provider: string
  status: PaymentStatus
  amount: number
  currency: string
  gatewayOrderId?: string
  gatewayPaymentId?: string
  gatewaySignature?: string
  result?: IPaymentResult
  email?: string
  paidAt?: Date
  note?: string
  createdAt: Date
  updatedAt: Date
}

const paymentResultSchema = new Schema<IPaymentResult>(
  {
    id: { type: String },
    status: { type: String },
    email_address: { type: String },
    pricePaid: { type: String },
    razorpay_order_id: { type: String },
    razorpay_payment_id: { type: String },
    razorpay_signature: { type: String },
  },
  { _id: false }
)

const paymentSchema = new Schema<IPayment>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    method: {
      type: String,
      required: true,
      trim: true,
    },
    provider: {
      type: String,
      trim: true,
      default: 'manual',
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      required: true,
      default: 'INR',
      trim: true,
      uppercase: true,
    },
    gatewayOrderId: { type: String, trim: true },
    gatewayPaymentId: { type: String, trim: true },
    gatewaySignature: { type: String, trim: true },
    result: { type: paymentResultSchema },
    email: { type: String, trim: true, lowercase: true },
    paidAt: { type: Date },
    note: { type: String, trim: true },
  },
  {
    timestamps: true,
  }
)

const Payment =
  (models.Payment as Model<IPayment>) ||
  model<IPayment>('Payment', paymentSchema)

export default Payment
