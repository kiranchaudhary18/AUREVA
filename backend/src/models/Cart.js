import mongoose from 'mongoose'

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required'],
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
  },
  { _id: true },
)

/**
 * One active cart per user.
 * Intentionally stores NO frontend-submitted prices — unit prices and discounts
 * are always computed from database Product/Offer records on the server.
 */
const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      unique: true,
    },
    items: {
      type: [cartItemSchema],
      default: [],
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

const Cart = mongoose.model('Cart', cartSchema)

export default Cart
