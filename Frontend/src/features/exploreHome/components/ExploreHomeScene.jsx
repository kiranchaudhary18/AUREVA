import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { EXPLORE_COLORS } from '../constants/sceneConfig'
import { MainHouseScene } from '../scenes/MainHouseScene'
import { ExploreHomeControls } from './ExploreHomeControls'

/**
 * Architectural lighting rig, baked contact shadows, offline studio environment,
 * camera controls, and main prototype room scene.
 */
export function ExploreHomeScene({
  controlsRef,
  qualityPreset,
  navigationMode,
  selectedRoomId,
  hoveredRoomId,
  onSelectRoom,
  onRoomHoverChange,
  furnitureInteraction,
  showConsultantInLivingRoom = false,
  consultantAnimState = 'greeting',
  showFamilyMembers = false,
  familyHostState = 'idle',
  refreshmentSelection = null,
  selectedHomeType = null,
  activeTourSceneRoomId = null,
}) {
  const shadowSize = qualityPreset?.shadowMapSize || 1024
  const envResolution = qualityPreset?.envResolution || 128
  const showContactShadows = qualityPreset?.contactShadows !== false
  const contactShadowRes = qualityPreset?.contactShadowResolution || 256
  return (
    <>
      <color attach="background" args={[EXPLORE_COLORS.background]} />
      <fog attach="fog" args={[EXPLORE_COLORS.background, 28, 56]} />

      {/* Warm balanced interior lighting */}
      <ambientLight intensity={0.52} color="#FFF8EE" />
      <hemisphereLight args={['#FFF6E8', '#C6B094', 0.58]} />

      {/* Primary sunlit key light streaming through architectural windows */}
      <directionalLight
        position={[-12, 16, 11]}
        intensity={1.75}
        color="#FFF0D6"
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-camera-near={2}
        shadow-camera-far={40}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />

      {/* Soft warm fill from front-east side */}
      <directionalLight
        position={[11, 8, 6]}
        intensity={0.48}
        color="#EEDCC4"
      />

      {/* Procedural offline Environment map — adaptive resolution, zero external HDRI calls */}
      <Environment resolution={envResolution} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#FFF5E4"
          position={[-8, 6, 4]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[10, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#F4EFE6"
          position={[0, 10, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[16, 16, 1]}
        />
        <Lightformer
          form="ring"
          intensity={0.6}
          color="#E4D5C2"
          position={[8, 4, -6]}
          scale={8}
        />
      </Environment>

      {/* Main 4-Room Interactive Dollhouse */}
      <MainHouseScene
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

      {/* Baked single-frame soft ground shadow (skipped in Performance mode for low-end devices) */}
      {showContactShadows && (
        <ContactShadows
          position={[0, -0.265, 0]}
          opacity={0.32}
          scale={28}
          blur={2.4}
          far={8}
          resolution={contactShadowRes}
          frames={1}
          color="#29251F"
        />
      )}

      {/* Camera OrbitControls */}
      <ExploreHomeControls controlsRef={controlsRef} />
    </>
  )
}
