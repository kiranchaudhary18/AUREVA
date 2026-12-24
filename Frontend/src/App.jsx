import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { ScrollToTop } from './components/common/ScrollToTop'
import { AuthProvider } from './context/AuthProvider'
import { OfferProvider } from './context/OfferContext'
import { StoreProvider } from './context/StoreProvider'
import { AppRoutes } from './routes/AppRoutes'

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <StoreProvider>
          <AuthProvider>
            <OfferProvider>
              <ScrollToTop />
              <AppRoutes />
            </OfferProvider>
          </AuthProvider>
        </StoreProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}

export default App
