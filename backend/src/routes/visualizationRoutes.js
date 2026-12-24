import { Router } from 'express'
import {
  createVisualization,
  deleteVersion,
  deleteVisualization,
  generateGuestPreview,
  getVisualization,
  listVisualizations,
  requestGeneration,
  saveRoomImage,
  toggleFavouriteVersion,
  updateFurniture,
  updatePlacements,
  updateVisualization,
} from '../controllers/visualizationController.js'
import {
  deleteRoomImage,
  uploadRoomImage,
} from '../controllers/roomImageController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import {
  guestVisualizationRateLimiter,
  roomImageUploadRateLimiter,
  visualizationGenerateRateLimiter,
} from '../middleware/rateLimiter.js'
import { uploadSingleImageMiddleware } from '../middleware/uploadMiddleware.js'
import { validate, validateQuery } from '../middleware/validationMiddleware.js'
import {
  createVisualizationSchema,
  listVisualizationsQuerySchema,
  saveRoomImageSchema,
  toggleFavouriteVersionSchema,
  updateFurnitureSchema,
  updatePlacementsSchema,
  updateVisualizationSchema,
} from '../validators/visualizationValidators.js'

const router = Router()

// Public stateless guest preview endpoint (no login required, tightly rate-limited, no DB/Cloudinary writes)
router.post(
  '/guest-preview',
  guestVisualizationRateLimiter,
  uploadSingleImageMiddleware,
  generateGuestPreview,
)

// Every saved visualization route strictly requires authentication
router.use(requireAuth)

router.get('/', validateQuery(listVisualizationsQuerySchema), listVisualizations)
router.post('/', validate(createVisualizationSchema), createVisualization)

router.get('/:id', getVisualization)
router.patch('/:id', validate(updateVisualizationSchema), updateVisualization)
router.delete('/:id', deleteVisualization)

router.post(
  '/:id/upload-room-image',
  roomImageUploadRateLimiter,
  uploadSingleImageMiddleware,
  uploadRoomImage,
)
router.patch('/:id/room-image', validate(saveRoomImageSchema), saveRoomImage)
router.delete('/:id/room-image', deleteRoomImage)
router.patch('/:id/placements', validate(updatePlacementsSchema), updatePlacements)
router.patch('/:id/furniture', validate(updateFurnitureSchema), updateFurniture)

router.post('/:id/generate', visualizationGenerateRateLimiter, requestGeneration)

router.patch(
  '/:id/versions/:versionId/favourite',
  validate(toggleFavouriteVersionSchema),
  toggleFavouriteVersion,
)
router.delete('/:id/versions/:versionId', deleteVersion)

export default router
