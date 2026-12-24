import { CraftsmanshipCTA } from '../components/craftsmanship/CraftsmanshipCTA'
import { CraftsmanshipHero } from '../components/craftsmanship/CraftsmanshipHero'
import { CraftsmanshipIntro } from '../components/craftsmanship/CraftsmanshipIntro'
import { DesignJourney } from '../components/craftsmanship/DesignJourney'
import { DesignPrinciples } from '../components/craftsmanship/DesignPrinciples'
import { FurnitureDetails } from '../components/craftsmanship/FurnitureDetails'
import { MaterialsSection } from '../components/craftsmanship/MaterialsSection'

export function Craftsmanship() {
  return (
    <div className="bg-cream">
      <CraftsmanshipHero />
      <CraftsmanshipIntro />
      <DesignPrinciples />
      <MaterialsSection />
      <DesignJourney />
      <FurnitureDetails />
      <CraftsmanshipCTA />
    </div>
  )
}
