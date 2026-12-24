import { Outlet } from 'react-router-dom'
import { QuickViewModal } from '../common/QuickViewModal'
import { ToastNotification } from '../common/ToastNotification'
import { OfferPopup } from '../offers/OfferPopup'
import { Footer } from './Footer'
import { Navbar } from './Navbar'

export function MainLayout() {
  return (
    <div className="flex min-h-svh flex-col bg-cream text-charcoal">
      <Navbar />
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <Footer />
      <QuickViewModal />
      <OfferPopup />
      <ToastNotification />
    </div>
  )
}
