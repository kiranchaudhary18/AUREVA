import mongoose from 'mongoose'
import { env } from './env.js'

const PLACEHOLDER_URI_PATTERNS = [
  'your_mongodb',
  '<username>',
  '<password>',
  '<cluster>',
]

function validateMongoUri(uri) {
  if (!uri || !uri.trim()) {
    throw new Error(
      'MONGODB_URI is missing. Add a valid MongoDB Atlas or local connection string to backend/.env.',
    )
  }

  const normalized = uri.trim().toLowerCase()
  const isPlaceholder = PLACEHOLDER_URI_PATTERNS.some((pattern) =>
    normalized.includes(pattern),
  )
  if (isPlaceholder) {
    throw new Error(
      'MONGODB_URI is still set to a placeholder value. Replace it with your MongoDB Atlas connection string in backend/.env.',
    )
  }

  if (
    !normalized.startsWith('mongodb://') &&
    !normalized.startsWith('mongodb+srv://')
  ) {
    throw new Error(
      'MONGODB_URI is invalid. It must start with "mongodb://" or "mongodb+srv://".',
    )
  }
}

export async function connectDB() {
  validateMongoUri(env.mongoUri)

  mongoose.set('strictQuery', true)

  try {
    const connection = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 10000,
    })

    console.log(
      `[DB] MongoDB connected: ${connection.connection.host}/${connection.connection.name}`,
    )

    mongoose.connection.on('error', (error) => {
      console.error('[DB] MongoDB runtime error:', error.message)
    })

    mongoose.connection.on('disconnected', () => {
      console.warn('[DB] MongoDB disconnected.')
    })

    return connection
  } catch (error) {
    throw new Error(`Failed to connect to MongoDB: ${error.message}`)
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close()
    console.log('[DB] MongoDB connection closed gracefully.')
  }
}
