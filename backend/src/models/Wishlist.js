import mongoose from 'mongoose'

const wishlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      unique: true,
    },
    products: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
        },
      ],
      default: [],
      validate: {
        validator(productIds) {
          const uniqueIds = new Set(productIds.map((id) => String(id)))
          return uniqueIds.size === productIds.length
        },
        message: 'Wishlist cannot contain duplicate products',
      },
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

const Wishlist = mongoose.model('Wishlist', wishlistSchema)

export default Wishlist
