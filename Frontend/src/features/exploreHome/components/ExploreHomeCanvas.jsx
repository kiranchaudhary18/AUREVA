import { Suspense, useCallback, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { INTRO_CAMERA_START } from '../constants/animationConfig'
import { CAMERA_PRESETS } from '../constants/sceneConfig'
import { prefersReducedMotion } from '../utils/webglSupport'
import { ExploreHomeScene } from './ExploreHomeScene'

/**
 * Reusable React Three Fiber Canvas configured with device-aware DPR, shadows,
 * antialiasing, and WebGL context recovery across desktop, tablet, and mobile.
 */
export function ExploreHomeCanvas({
  controlsRef,
  qualityPreset,
  navigationMode,
  selectedRoomId,
  hoveredRoomId,
  onSelectRoom,
  onRoomHoverChange,
  furnitureInteraction,
  onClearFurnitureSelection,
  onSceneReady,
  onContextLost,
  showConsultantInLivingRoom = false,
  consultantAnimState = 'greeting',
  showFamilyMembers = false,
  familyHostState = 'idle',
  refreshmentSelection = null,
  selectedHomeType = null,
  activeTourSceneRoomId = null,
}) {
  const [initialPosition] = useState(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
    if (prefersReducedMotion()) {
      return isMobile
        ? CAMERA_PRESETS.overview.mobilePosition
        : CAMERA_PRESETS.overview.position
    }
    return isMobile ? INTRO_CAMERA_START.mobile : INTRO_CAMERA_START.desktop
  })
  const [canvasEl, setCanvasEl] = useState(null)

  useEffect(() => {
    if (!canvasEl) return undefined
    const handleLost = (event) => {
      event.preventDefault()
      onContextLost?.()
    }
    canvasEl.addEventListener('webglcontextlost', handleLost, false)
    return () => {
      canvasEl.removeEventListener('webglcontextlost', handleLost, false)
    }
  }, [canvasEl, onContextLost])

  const handleCreated = useCallback(
    ({ gl }) => {
      setCanvasEl(gl.domElement)
      onSceneReady?.()
    },
    [onSceneReady],
  )

  return (
    <div className="explore-home-canvas-wrap">
      <Canvas
        shadows={qualityPreset?.shadows ?? 'percentage'}
        dpr={qualityPreset?.dpr ?? [1, 1.5]}
        camera={{
          position: initialPosition,
          fov: CAMERA_PRESETS.overview.fov,
          near: 0.1,
          far: 100,
        }}
        gl={{
          antialias: qualityPreset?.antialias ?? true,
          powerPreference: 'high-performance',
          toneMappingExposure: 1.0,
        }}
        onCreated={handleCreated}
        onPointerMissed={onClearFurnitureSelection}
      >
        <Suspense fallback={null}>
          <ExploreHomeScene
            controlsRef={controlsRef}
            qualityPreset={qualityPreset}
            navigationMode={navigationMode}
            selectedRoomId={selectedRoomId}
            hoveredRoomId={hoveredRoomId}
            onSelectRoom={onSelectRoom}
            onRoomHoverChange={onRoomHoverChange}
            furnitureInteraction={furnitureInteraction}
            showConsultantInLivingRoom={showConsultantInLivingRoom}
            consultantAnimState={consultantAnimState}
            showFamilyMembers={showFamilyMembers}
            familyHostState={familyHostState}
            refreshmentSelection={refreshmentSelection}
            selectedHomeType={selectedHomeType}
            activeTourSceneRoomId={activeTourSceneRoomId}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
