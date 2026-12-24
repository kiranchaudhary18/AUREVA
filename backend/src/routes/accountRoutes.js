import { Router } from 'express'
import {
  getActivity,
  getOverview,
  getProfile,
  getSettings,
  patchProfile,
  patchSettings,
} from '../controllers/accountController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { validate, validateQuery } from '../middleware/validationMiddleware.js'
import {
  accountActivityQuerySchema,
  updateAccountSettingsSchema,
  updateProfileSchema,
} from '../validators/accountValidators.js'

const router = Router()

router.use(requireAuth)

router.get('/overview', getOverview)
router.get('/profile', getProfile)
router.patch('/profile', validate(updateProfileSchema), patchProfile)
router.get('/settings', getSettings)
router.patch('/settings', validate(updateAccountSettingsSchema), patchSettings)
router.get('/activity', validateQuery(accountActivityQuerySchema), getActivity)

export default router
