import { Router } from 'express'
import accountRoutes from './accountRoutes.js'
import addressRoutes from './addressRoutes.js'
import authRoutes from './authRoutes.js'
import cartRoutes from './cartRoutes.js'
import categoryRoutes from './categoryRoutes.js'
import checkoutRoutes from './checkoutRoutes.js'
import collectionRoutes from './collectionRoutes.js'
import consultationRoutes from './consultationRoutes.js'
import contactRoutes, { adminContactRoutes } from './contactRoutes.js'
import healthRoutes from './healthRoutes.js'
import homepageRoutes from './homepageRoutes.js'
import newsletterRoutes, { adminNewsletterRoutes } from './newsletterRoutes.js'
import offerRoutes from './offerRoutes.js'
import orderRoutes, { adminOrderRoutes } from './orderRoutes.js'
import productRoutes from './productRoutes.js'
import reviewRoutes, { adminReviewRoutes } from './reviewRoutes.js'
import uploadRoutes from './uploadRoutes.js'
import visualizationRoutes from './visualizationRoutes.js'
import wishlistRoutes from './wishlistRoutes.js'

const router = Router()

// Active routes
router.use('/health', healthRoutes)
router.use('/auth', authRoutes)
router.use('/products', productRoutes)
router.use('/categories', categoryRoutes)
router.use('/collections', collectionRoutes)
router.use('/homepage', homepageRoutes)
router.use('/offers', offerRoutes)
router.use('/cart', cartRoutes)
router.use('/wishlist', wishlistRoutes)
router.use('/addresses', addressRoutes)
router.use('/account', accountRoutes)
router.use('/checkout', checkoutRoutes)
router.use('/orders', orderRoutes)
router.use('/admin/orders', adminOrderRoutes)
router.use('/reviews', reviewRoutes)
router.use('/admin/reviews', adminReviewRoutes)
router.use('/contact', contactRoutes)
router.use('/admin/contact', adminContactRoutes)
router.use('/newsletter', newsletterRoutes)
router.use('/admin/newsletter', adminNewsletterRoutes)
router.use('/uploads', uploadRoutes)
router.use('/visualizations', visualizationRoutes)
router.use('/ai', consultationRoutes)

export default router
