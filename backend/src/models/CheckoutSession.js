import mongoose from 'mongoose'
import {
  CHECKOUT_SESSION_STATUSES,
  CHECKOUT_SESSION_STATUS_VALUES,
  DELIVERY_METHODS,
  DELIVERY_METHOD_VALUES,
} from '../constants/enums.js'

const sessionAddressSnapshotSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    addressLine1: { type: String, required: true, trim: true },
    addressLine2: { type: String, trim: true, default: '' },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true, default: 'India' },
  },
  { _id: false },
)

const sessionItemSnapshotSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    productNameSnapshot: { type: String, required: true, trim: true },
    productImageSnapshot: { type: String, trim: true, default: '' },
    skuSnapshot: { type: String, required: true, trim: true, uppercase: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be a positive integer',
      },
    },
    selectedColor: { type: String, trim: true, default: '' },
    selectedMaterial: { type: String, trim: true, default: '' },
    discount: { type: Number, default: 0, min: 0 },
    finalItemTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false },
)

const checkoutSessionSchema = new mongoose.Schema(
  {
    reference: {
      type: String,
      required: [true, 'Checkout reference is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    itemsSnapshot: {
      type: [sessionItemSnapshotSchema],
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: 'Checkout session must contain at least one item',
      },
    },
    shippingAddressSnapshot: {
      type: sessionAddressSnapshotSchema,
      required: true,
    },
    billingAddressSnapshot: {
      type: sessionAddressSnapshotSchema,
      required: true,
    },
    appliedOffer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Offer',
      default: null,
    },
    subtotal: { type: Number, required: true, min: 0 },
    discountTotal: { type: Number, default: 0, min: 0 },
    shippingCharge: { type: Number, default: 0, min: 0 },
    taxAmount: { type: Number, default: 0, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    amountPaise: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: 'amountPaise must be a positive integer',
      },
    },
    currency: {
      type: String,
      trim: true,
      uppercase: true,
      default: 'INR',
    },
    deliveryMethod: {
      type: String,
      enum: DELIVERY_METHOD_VALUES,
      default: DELIVERY_METHODS.STANDARD,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Order notes cannot exceed 1000 characters'],
    },
    razorpayOrderId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    razorpayPaymentId: {
      type: String,
      trim: true,
      default: null,
    },
    status: {
      type: String,
      enum: CHECKOUT_SESSION_STATUS_VALUES,
      default: CHECKOUT_SESSION_STATUSES.PENDING,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      default: null,
    },
    failureReason: {
      type: String,
      trim: true,
      default: '',
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v
        return ret
      },
    },
  },
)

checkoutSessionSchema.index({ user: 1, status: 1, createdAt: -1 })

const CheckoutSession = mongoose.model('CheckoutSession', checkoutSessionSchema)

export default CheckoutSession
