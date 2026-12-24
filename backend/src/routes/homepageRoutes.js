import { Router } from 'express'
import { USER_ROLES } from '../constants/enums.js'
import {
  addHotspot,
  createSection,
  deleteHotspot,
  deleteSection,
  getHomepage,
  getHotspots,
  getSectionByKey,
  updateHotspot,
  updateSection,
} from '../controllers/homepageController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import { validate, validateQuery } from '../middleware/validationMiddleware.js'
import {
  createHotspotSchema,
  createSectionSchema,
  hotspotQuerySchema,
  updateHotspotSchema,
  updateSectionSchema,
} from '../validators/homepageValidators.js'

const router = Router()

// Public routes (static /hotspots mounted before /sections/:sectionKey)
router.get('/', getHomepage)
router.get('/hotspots', validateQuery(hotspotQuerySchema), getHotspots)
router.get('/sections/:sectionKey', getSectionByKey)

// Admin-only section management
router.post(
  '/sections',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  validate(createSectionSchema),
  createSection,
)
router.patch(
  '/sections/:id',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  validate(updateSectionSchema),
  updateSection,
)
router.delete(
  '/sections/:id',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  deleteSection,
)

// Admin-only hotspot management
router.post(
  '/sections/:id/hotspots',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  validate(createHotspotSchema),
  addHotspot,
)
router.patch(
  '/sections/:id/hotspots/:hotspotId',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  validate(updateHotspotSchema),
  updateHotspot,
)
router.delete(
  '/sections/:id/hotspots/:hotspotId',
  requireAuth,
  requireRole(USER_ROLES.ADMIN),
  deleteHotspot,
)

export default router
