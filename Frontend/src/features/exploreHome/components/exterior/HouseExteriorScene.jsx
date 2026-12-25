import { memo, useEffect, useRef } from 'react'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import { useExteriorMaterials } from '../../hooks/useExteriorMaterials'
import { ExteriorLighting } from './ExteriorLighting'
import { HouseAssetLoader } from './HouseAssetLoader'
import { HouseBuilding } from './HouseBuilding'
import { HouseEnvironment } from './HouseEnvironment'

/**
 * Complete sunlit 3D House Exterior scene with smooth OrbitControls,
 * procedural/GLTF building loader, entrance, landscaping, and soft ground shadows.
 */
export const HouseExteriorScene = memo(function HouseExteriorScene({
  config,
  qualityPreset,
  controlsRef,
  entranceState,
  representativeAnimState,
  walkWaypoints,
  walkDurationSec,
  greetingSeq,
  onWalkComplete,
  onDoorbellPress,
  onControlsReady,
}) {
  const materials = useExteriorMaterials()
  const readyFiredRef = useRef(false)

  useEffect(() => {
    if (!readyFiredRef.current && controlsRef.current) {
      readyFiredRef.current = true
      onControlsReady?.()
    }
  })

  const overviewLimits = config.camera.overview.limits
  const shadowMapSize = qualityPreset?.shadowMapSize || 1024
  const envResolution = qualityPreset?.envResolution || 128
  const showContactShadows = qualityPreset?.contactShadows !== false
  const contactShadowRes = qualityPreset?.contactShadowResolution || 256

  return (
    <>
      <ExteriorLighting
        shadowMapSize={shadowMapSize}
        envResolution={envResolution}
      />

      <HouseEnvironment config={config} materials={materials} />

      <HouseAssetLoader
        modelPath={config.modelPath}
        fallback={
          <HouseBuilding
            config={config}
            materials={materials}
            entranceState={entranceState}
            representativeAnimState={representativeAnimState}
            walkWaypoints={walkWaypoints}
            walkDurationSec={walkDurationSec}
            greetingSeq={greetingSeq}
            onWalkComplete={onWalkComplete}
            onDoorbellPress={onDoorbellPress}
          />
        }
      />

      {showContactShadows && (
        <ContactShadows
          position={[0, 0.032, 0.8]}
          opacity={0.34}
          scale={config.footprint.width + 12}
          blur={2.4}
          far={12}
          resolution={contactShadowRes}
          frames={1}
          color="#29251F"
        />
      )}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.06}
        enablePan={false}
        rotateSpeed={0.58}
        zoomSpeed={0.8}
        minDistance={overviewLimits.minDistance}
        maxDistance={overviewLimits.maxDistance}
        minPolarAngle={overviewLimits.minPolarAngle}
        maxPolarAngle={overviewLimits.maxPolarAngle}
        target={config.camera.overview.target}
      />
    </>
  )
})
