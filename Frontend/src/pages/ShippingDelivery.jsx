import { DeliveryCharges } from '../components/shipping/DeliveryCharges'
import { DeliveryCoverage } from '../components/shipping/DeliveryCoverage'
import { DeliveryTimeline } from '../components/shipping/DeliveryTimeline'
import { FurnitureDeliveryInfo } from '../components/shipping/FurnitureDeliveryInfo'
import { OrderTrackingCTA } from '../components/shipping/OrderTrackingCTA'
import { ShippingFAQ } from '../components/shipping/ShippingFAQ'
import { ShippingHero } from '../components/shipping/ShippingHero'
import { ShippingOverview } from '../components/shipping/ShippingOverview'
import { ShippingSupportBanner } from '../components/shipping/ShippingSupportBanner'

export function ShippingDelivery() {
  return (
    <div className="bg-cream text-charcoal">
      <ShippingHero />
      <ShippingOverview />
      <DeliveryTimeline />
      <DeliveryCharges />
      <DeliveryCoverage />
      <FurnitureDeliveryInfo />
      <OrderTrackingCTA />
      <ShippingFAQ />
      <ShippingSupportBanner />
    </div>
  )
}
