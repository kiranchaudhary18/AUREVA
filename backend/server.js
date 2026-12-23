import app from './src/app.js'
import { configureCloudinary, isCloudinaryConfigured } from './src/config/cloudinary.js'
import { connectDB, disconnectDB } from './src/config/db.js'
import { env, validateStartupEnv } from './src/config/env.js'
import { isEmailConfigured } from './src/utils/emailUtils.js'

let server = null
let isShuttingDown = false

async function gracefulShutdown(signal, exitCode = 0) {
  if (isShuttingDown) return
  isShuttingDown = true
  console.log(`\n[SERVER] Received ${signal}. Shutting down gracefully...`)

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()))
      })
      console.log('[SERVER] HTTP server closed.')
    }
    await disconnectDB()
    process.exit(exitCode)
  } catch (error) {
    console.error('[SERVER] Error during shutdown:', error.message)
    process.exit(1)
  }
}

async function startServer() {
  try {
    const { warnings } = validateStartupEnv()
    for (const warning of warnings) {
      console.warn(`[ENV] ${warning}`)
    }

    await connectDB()

    if (isCloudinaryConfigured()) {
      configureCloudinary()
      console.log(`[CLOUDINARY] Configured for cloud: ${env.cloudinary.cloudName}`)
    }

    if (isEmailConfigured()) {
      console.log(`[EMAIL] SMTP configured (${env.smtp.host}:${env.smtp.port})`)
    }

    server = app.listen(env.port, () => {
      console.log(
        `[SERVER] AUREVA API listening on http://localhost:${env.port} (${env.nodeEnv})`,
      )
      console.log(
        `[SERVER] Allowed CORS origins: ${env.frontendUrls.join(', ')}`,
      )
    })

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`[SERVER] Port ${env.port} is already in use.`)
      } else {
        console.error('[SERVER] Server error:', error.message)
      }
      process.exit(1)
    })
  } catch (error) {
    console.error('[SERVER] Startup failed:', error.message)
    process.exit(1)
  }
}

process.on('SIGINT', () => gracefulShutdown('SIGINT', 0))
process.on('SIGTERM', () => gracefulShutdown('SIGTERM', 0))

process.on('unhandledRejection', (reason) => {
  console.error('[SERVER] Unhandled promise rejection:', reason)
  gracefulShutdown('unhandledRejection', 1)
})

process.on('uncaughtException', (error) => {
  console.error('[SERVER] Uncaught exception:', error)
  gracefulShutdown('uncaughtException', 1)
})

startServer()
