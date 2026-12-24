import mongoose from 'mongoose'
import {
  DELIVERY_METHODS,
  DELIVERY_METHOD_VALUES,
  ORDER_STATUSES,
  ORDER_STATUS_VALUES,
  PAYMENT_METHODS,
  PAYMENT_METHOD_VALUES,
  PAYMENT_STATUSES,
  PAYMENT_STATUS_VALUES,
} from '../constants/enums.js'

const addressSnapshotSchema = new mongoose.Schema(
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

const paymentDetailsSchema = new mongoose.Schema(
  {
    razorpayOrderId: { type: String, trim: true, default: null },
    razorpayPaymentId: { type: String, trim: true, default: null },
    verifiedAt: { type: Date, default: null },
    paidAmount: { type: Number, min: [0, 'Paid amount cannot be negative'], default: null },
    failureReason: { type: String, trim: true, default: '' },
    refundStatus: { type: String, trim: true, default: '' },
    refundNote: { type: String, trim: true, default: '' },
  },
  { _id: false },
)

const statusHistoryEntrySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ORDER_STATUS_VALUES,
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    note: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Status note cannot exceed 500 characters'],
    },
  },
  { _id: false },
)

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required'],
    },
    productNameSnapshot: {
      type: String,
      required: [true, 'Product name snapshot is required'],
      trim: true,
    },
    productImageSnapshot: {
      type: String,
      trim: true,
      default: '',
    },
    skuSnapshot: {
      type: String,
      required: [true, 'SKU snapshot is required'],
      trim: true,
      uppercase: true,
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price is required'],
      min: [0, 'Unit price cannot be negative'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be a positive integer',
      },
    },
    selectedColor: {
      type: String,
      trim: true,
      default: '',
    },
    selectedMaterial: {
      type: String,
      trim: true,
      default: '',
    },
    discount: {
      type: Number,
      default: 0,
      min: [0, 'Item discount cannot be negative'],
    },
    finalItemTotal: {
      type: Number,
      required: [true, 'Final item total is required'],
      min: [0, 'Final item total cannot be negative'],
    },
  },
  { _id: false },
)

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: [true, 'Order number is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    checkoutReference: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: 'Order must contain at least one item',
      },
    },
    shippingAddressSnapshot: {
      type: addressSnapshotSchema,
      required: [true, 'Shipping address snapshot is required'],
    },
    billingAddressSnapshot: {
      type: addressSnapshotSchema,
      required: [true, 'Billing address snapshot is required'],
    },
    subtotal: {
      type: Number,
      required: [true, 'Subtotal is required'],
      min: [0, 'Subtotal cannot be negative'],
    },
    discountTotal: {
      type: Number,
      default: 0,
      min: [0, 'Discount total cannot be negative'],
    },
    shippingCharge: {
      type: Number,
      default: 0,
      min: [0, 'Shipping charge cannot be negative'],
    },
    taxAmount: {
      type: Number,
      default: 0,
      min: [0, 'Tax amount cannot be negative'],
    },
    grandTotal: {
      type: Number,
      required: [true, 'Grand total is required'],
      min: [0, 'Grand total cannot be negative'],
    },
    currency: {
      type: String,
      trim: true,
      uppercase: true,
      default: 'INR',
    },
    deliveryMethod: {
      type: String,
      enum: {
        values: DELIVERY_METHOD_VALUES,
        message: 'Invalid delivery method: {VALUE}',
      },
      default: DELIVERY_METHODS.STANDARD,
    },
    stockDecremented: {
      type: Boolean,
      default: false,
    },
    appliedOffer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Offer',
      default: null,
    },
    paymentMethod: {
      type: String,
      enum: {
        values: PAYMENT_METHOD_VALUES,
        message: 'Invalid payment method: {VALUE}',
      },
      default: PAYMENT_METHODS.COD,
    },
    paymentStatus: {
      type: String,
      enum: {
        values: PAYMENT_STATUS_VALUES,
        message: 'Invalid payment status: {VALUE}',
      },
      default: PAYMENT_STATUSES.PENDING,
    },
    paymentDetails: {
      type: paymentDetailsSchema,
      default: () => ({}),
    },
    orderStatus: {
      type: String,
      enum: {
        values: ORDER_STATUS_VALUES,
        message: 'Invalid order status: {VALUE}',
      },
      default: ORDER_STATUSES.PLACED,
    },
    statusHistory: {
      type: [statusHistoryEntrySchema],
      default: [],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Order notes cannot exceed 1000 characters'],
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

orderSchema.index({ user: 1, createdAt: -1 })
orderSchema.index({ orderStatus: 1, createdAt: -1 })
orderSchema.index({ paymentStatus: 1, createdAt: -1 })
orderSchema.index({ 'paymentDetails.razorpayOrderId': 1 }, { sparse: true })
orderSchema.index({ 'paymentDetails.razorpayPaymentId': 1 }, { sparse: true })

const Order = mongoose.model('Order', orderSchema)

export default Order
