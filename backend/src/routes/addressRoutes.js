import { Router } from 'express'
import {
  createAddress,
  deleteAddress,
  getAddressById,
  getAddresses,
  setDefaultAddress,
  updateAddress,
} from '../controllers/addressController.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { validate } from '../middleware/validationMiddleware.js'
import {
  createAddressSchema,
  updateAddressSchema,
} from '../validators/addressValidators.js'

const router = Router()

// Every address endpoint requires authentication
router.use(requireAuth)

router.get('/', getAddresses)
router.get('/:id', getAddressById)
router.post('/', validate(createAddressSchema), createAddress)
router.patch('/:id/default', setDefaultAddress)
router.patch('/:id', validate(updateAddressSchema), updateAddress)
router.delete('/:id', deleteAddress)

export default router
