import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { MainLayout } from '../components/layout/MainLayout'
import { FILTER_CATEGORIES } from '../data/products'
import { About } from '../pages/About'
import { Account } from '../pages/Account'
import { AIRoomVisualizer } from '../pages/AIRoomVisualizer'
import { Cart } from '../pages/Cart'
import { Checkout } from '../pages/Checkout'
import { CollectionDetails } from '../pages/CollectionDetails'
import { Collections } from '../pages/Collections'
import { Contact } from '../pages/Contact'
import { Craftsmanship } from '../pages/Craftsmanship'
import { ExploreHome } from '../pages/ExploreHome'
import { FAQs } from '../pages/FAQs'
import { ForgotPassword } from '../pages/ForgotPassword'
import { Home } from '../pages/Home'
import { Journal } from '../pages/Journal'
import { JournalArticle } from '../pages/JournalArticle'
import { Login } from '../pages/Login'
import { NotFoundPage } from '../pages/NotFoundPage'
import { OfferDetails } from '../pages/OfferDetails'
import { OrderConfirmation } from '../pages/OrderConfirmation'
import { OrderDetails } from '../pages/OrderDetails'
import { PrivacyPolicy } from '../pages/PrivacyPolicy'
import { ProductDetails } from '../pages/ProductDetails'
import { ResetPassword } from '../pages/ResetPassword'
import { ReturnExchange } from '../pages/ReturnExchange'
import { SectionPlaceholderPage } from '../pages/SectionPlaceholderPage'
import { ShippingDelivery } from '../pages/ShippingDelivery'
import { Shop } from '../pages/Shop'
import { Showrooms } from '../pages/Showrooms'
import { Signup } from '../pages/Signup'
import { TermsOfService } from '../pages/TermsOfService'
import { Warranty } from '../pages/Warranty'
import { Wishlist } from '../pages/Wishlist'

const PLACEHOLDER_ROUTES = [
  {
    path: '/care-guide',
    eyebrow: 'Client Care',
    title: 'Materials & Care',
    description: 'Preservation notes for solid wood, natural stone, linen, and leather.',
  },
]

const SHOP_CATEGORY_SLUGS = new Set(
  FILTER_CATEGORIES.filter((c) => c.key !== 'all').map((c) => c.key),
)

/**
 * Dispatches /collections/:category cleanly:
 * - Room category slugs (living, bedroom, dining, office, outdoor, decor) open Shop pre-filtered.
 * - Curated collection slugs (living-edit, bedroom-retreat, etc.) and unknown slugs open CollectionDetails.
 */
function CollectionRouteResolver() {
  const { category } = useParams()
  if (category && SHOP_CATEGORY_SLUGS.has(category)) {
    return <Shop />
  }
  return <CollectionDetails slugOverride={category} />
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Full-viewport lazy-loaded 3D Home Experience (isolated from Navbar & Footer) */}
      <Route path="/explore-home" element={<ExploreHome />} />

      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/shop/:id" element={<ProductDetails />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/collections/:category" element={<CollectionRouteResolver />} />
        <Route path="/ai-room-visualizer" element={<AIRoomVisualizer />} />
        <Route path="/offers/:slug" element={<OfferDetails />} />
        <Route path="/about" element={<About />} />
        <Route path="/our-story" element={<About />} />
        <Route path="/craftsmanship" element={<Craftsmanship />} />
        <Route path="/showrooms" element={<Showrooms />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/journal/:slug" element={<JournalArticle />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/shipping-delivery" element={<ShippingDelivery />} />
        <Route
          path="/shipping"
          element={<Navigate to="/shipping-delivery" replace />}
        />
        <Route path="/return-exchange" element={<ReturnExchange />} />
        <Route
          path="/returns"
          element={<Navigate to="/return-exchange" replace />}
        />
        <Route path="/warranty" element={<Warranty />} />
        <Route path="/faqs" element={<FAQs />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route
          path="/privacy"
          element={<Navigate to="/privacy-policy" replace />}
        />
        <Route path="/terms-of-service" element={<TermsOfService />} />
        <Route
          path="/terms"
          element={<Navigate to="/terms-of-service" replace />}
        />
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute reason="checkout">
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order-confirmation"
          element={
            <ProtectedRoute reason="checkout">
              <OrderConfirmation />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <Account />
            </ProtectedRoute>
          }
        />
        <Route
          path="/account/orders/:orderId"
          element={
            <ProtectedRoute>
              <OrderDetails />
            </ProtectedRoute>
          }
        />
        {PLACEHOLDER_ROUTES.map(({ path, eyebrow, title, description }) => (
          <Route
            key={path}
            path={path}
            element={
              <SectionPlaceholderPage
                eyebrow={eyebrow}
                title={title}
                description={description}
              />
            }
          />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
