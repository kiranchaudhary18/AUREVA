import { ProductCareSection } from '../components/warranty/ProductCareSection'
import { WarrantyAssistance } from '../components/warranty/WarrantyAssistance'
import { WarrantyCoverage } from '../components/warranty/WarrantyCoverage'
import { WarrantyCTA } from '../components/warranty/WarrantyCTA'
import { WarrantyFAQ } from '../components/warranty/WarrantyFAQ'
import { WarrantyHero } from '../components/warranty/WarrantyHero'
import { WarrantyIntro } from '../components/warranty/WarrantyIntro'
import { WarrantyLimitations } from '../components/warranty/WarrantyLimitations'

export function Warranty() {
  return (
    <div className="bg-cream text-charcoal">
      <WarrantyHero />
      <WarrantyIntro />
      <WarrantyCoverage />
      <WarrantyLimitations />
      <WarrantyAssistance />
      <ProductCareSection />
      <WarrantyFAQ />
      <WarrantyCTA />
    </div>
  )
}
