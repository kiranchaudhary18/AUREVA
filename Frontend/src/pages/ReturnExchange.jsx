import { DamagedDefectiveSection } from '../components/return-exchange/DamagedDefectiveSection'
import { ExchangesSection } from '../components/return-exchange/ExchangesSection'
import { ProcessTimeline } from '../components/return-exchange/ProcessTimeline'
import { RefundInfoSection } from '../components/return-exchange/RefundInfoSection'
import { ReturnExchangeCTA } from '../components/return-exchange/ReturnExchangeCTA'
import { ReturnExchangeFAQ } from '../components/return-exchange/ReturnExchangeFAQ'
import { ReturnExchangeHero } from '../components/return-exchange/ReturnExchangeHero'
import { ReturnExchangeIntro } from '../components/return-exchange/ReturnExchangeIntro'
import { ReturnsSection } from '../components/return-exchange/ReturnsSection'

export function ReturnExchange() {
  return (
    <div className="bg-cream text-charcoal">
      <ReturnExchangeHero />
      <ReturnExchangeIntro />
      <ReturnsSection />
      <ExchangesSection />
      <DamagedDefectiveSection />
      <ProcessTimeline />
      <RefundInfoSection />
      <ReturnExchangeFAQ />
      <ReturnExchangeCTA />
    </div>
  )
}
