import app from '../src/app.js'
import { configureCloudinary, isCloudinaryConfigured } from '../src/config/cloudinary.js'
import { connectDB } from '../src/config/db.js'
import { env, validateStartupEnv } from '../src/config/env.js'

let initPromise = null

async function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      const { warnings } = validateStartupEnv()
      for (const warning of warnings) {
        console.warn(`[ENV] ${warning}`)
      }
      await connectDB()
      if (isCloudinaryConfigured()) {
        configureCloudinary()
      }
    })().catch((error) => {
      initPromise = null
      throw error
    })
  }
  await initPromise
}

export default async function handler(req, res) {
  try {
    await ensureInitialized()
    return app(req, res)
  } catch (error) {
    console.error('[VERCEL] Backend initialization failed:', error.message)
    const reqOrigin = String(req.headers?.origin || '').trim().replace(/\/+$/, '')
    if (reqOrigin && env.frontendUrls.includes(reqOrigin)) {
      res.setHeader('Access-Control-Allow-Origin', reqOrigin)
      res.setHeader('Access-Control-Allow-Credentials', 'true')
    }
    return res.status(500).json({
      success: false,
      message: 'Server configuration error. Check Vercel environment variables and MongoDB Atlas access.',
    })
  }
}
