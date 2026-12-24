import { useRef } from 'react'
import { Newsletter } from '../components/home/Newsletter'
import { HowItWorksSection } from '../components/room-visualizer/HowItWorksSection'
import { RoomVisualizerHero } from '../components/room-visualizer/RoomVisualizerHero'
import { VisualizationWorkspace } from '../components/room-visualizer/VisualizationWorkspace'
import { VisualizerBenefitsSection } from '../components/room-visualizer/VisualizerBenefitsSection'

export function AIRoomVisualizer() {
  const workspaceRef = useRef(null)
  const howItWorksRef = useRef(null)

  const scrollToWorkspace = () => {
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const scrollToHowItWorks = () => {
    howItWorksRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <RoomVisualizerHero
        onStartDesigning={scrollToWorkspace}
        onHowItWorks={scrollToHowItWorks}
      />

      <div ref={workspaceRef} className="scroll-mt-20">
        <VisualizationWorkspace />
      </div>

      <div ref={howItWorksRef} className="scroll-mt-20">
        <HowItWorksSection />
      </div>

      <VisualizerBenefitsSection />

      <Newsletter
        eyebrow="The Aureva Journal"
        title="Stay Inspired."
        description="Discover new furniture arrivals, room styling ideas, and updates as our AI Room Studio evolves."
      />
    </>
  )
}
