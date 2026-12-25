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

const globalCache = globalThis.__aurevaMongoCache || {
  conn: null,
  promise: null,
  listenersAttached: false,
}
globalThis.__aurevaMongoCache = globalCache

export async function connectDB() {
  validateMongoUri(env.mongoUri)

  // Reuse active connection across serverless invocations
  if (globalCache.conn && mongoose.connection.readyState === 1) {
    return globalCache.conn
  }

  mongoose.set('strictQuery', true)

  if (!globalCache.listenersAttached) {
    globalCache.listenersAttached = true
    mongoose.connection.on('error', (error) => {
      console.error('[DB] MongoDB runtime error:', error.message)
    })
    mongoose.connection.on('disconnected', () => {
      globalCache.conn = null
      globalCache.promise = null
      console.warn('[DB] MongoDB disconnected.')
    })
  }

  try {
    if (!globalCache.promise) {
      globalCache.promise = mongoose
        .connect(env.mongoUri, {
          serverSelectionTimeoutMS: 10000,
        })
        .then((connection) => {
          globalCache.conn = connection
          console.log(
            `[DB] MongoDB connected: ${connection.connection.host}/${connection.connection.name}`,
          )
          return connection
        })
        .catch((error) => {
          globalCache.promise = null
          throw error
        })
    }

    return await globalCache.promise
  } catch (error) {
    throw new Error(`Failed to connect to MongoDB: ${error.message}`)
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close()
    globalCache.conn = null
    globalCache.promise = null
    console.log('[DB] MongoDB connection closed gracefully.')
  }
}
