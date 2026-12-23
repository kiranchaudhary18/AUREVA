import mongoose from 'mongoose'
import { env } from '../config/env.js'
import { HTTP_STATUS } from '../constants/httpStatus.js'

export function getHealthStatus(_req, res) {
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'AUREVA API is running',
    environment: env.nodeEnv,
  })
}

/**
 * Readiness probe verifying live MongoDB connectivity without exposing
 * database URIs, hostnames, or credentials.
 */
export async function getReadinessStatus(_req, res) {
  const readyState = mongoose.connection.readyState
  if (readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: 'Service is not ready: database connection unavailable',
      data: {
        status: 'not-ready',
        database: 'disconnected',
      },
    })
  }

  try {
    if (typeof mongoose.connection.db?.admin === 'function') {
      await mongoose.connection.db.admin().ping()
    }
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'AUREVA API is ready',
      data: {
        status: 'ready',
        database: 'connected',
      },
    })
  } catch {
    return res.status(503).json({
      success: false,
      message: 'Service is not ready: database ping failed',
      data: {
        status: 'not-ready',
        database: 'error',
      },
    })
  }
}
