import { Router } from 'express'
import {
  changePassword,
  forgotPassword,
  getCurrentUser,
  login,
  logout,
  register,
  resetPassword,
  updateProfile,
} from '../controllers/authController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { authRateLimiter } from '../middleware/rateLimiter.js'
import { validate } from '../middleware/validationMiddleware.js'
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from '../validators/authValidators.js'

const router = Router()

router.use(authRateLimiter)

router.post('/register', validate(registerSchema), register)
router.post('/login', validate(loginSchema), login)
router.post('/logout', logout)
router.get('/me', requireAuth, getCurrentUser)
router.patch('/profile', requireAuth, validate(updateProfileSchema), updateProfile)
router.patch(
  '/change-password',
  requireAuth,
  validate(changePasswordSchema),
  changePassword,
)
router.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword)
router.post('/reset-password', validate(resetPasswordSchema), resetPassword)

export default router
