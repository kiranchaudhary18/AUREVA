import { Router } from 'express'
import { USER_ROLES } from '../constants/enums.js'
import {
  deleteImage,
  uploadImage,
  uploadImages,
} from '../controllers/uploadController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { requireRole } from '../middleware/roleMiddleware.js'
import {
  uploadMultipleImagesMiddleware,
  uploadSingleImageMiddleware,
} from '../middleware/uploadMiddleware.js'
import { validate } from '../middleware/validationMiddleware.js'
import { uploadFolderSchema } from '../validators/uploadValidators.js'

const router = Router()

// All upload and deletion endpoints strictly require authenticated admins
router.use(requireAuth, requireRole(USER_ROLES.ADMIN))

router.post(
  '/image',
  uploadSingleImageMiddleware,
  validate(uploadFolderSchema),
  uploadImage,
)

router.post(
  '/images',
  uploadMultipleImagesMiddleware,
  validate(uploadFolderSchema),
  uploadImages,
)

// Supports both URL-encoded (`aureva%2Fproducts%2Fabc`) and nested paths (`aureva/products/abc`)
router.delete('/image/:publicId', deleteImage)
router.delete('/image/*publicId', deleteImage)

export default router
