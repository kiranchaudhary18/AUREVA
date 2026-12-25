import { OrbitControls } from '@react-three/drei'
import { CAMERA_PRESETS, ORBIT_CONSTRAINTS } from '../constants/sceneConfig'

/**
 * Restricted OrbitControls wrapper preventing floor clipping and keeping
 * the camera framed around the architectural space.
 */
export function ExploreHomeControls({ controlsRef }) {
  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={ORBIT_CONSTRAINTS.dampingFactor}
      enablePan
      panSpeed={ORBIT_CONSTRAINTS.panSpeed}
      rotateSpeed={ORBIT_CONSTRAINTS.rotateSpeed}
      zoomSpeed={ORBIT_CONSTRAINTS.zoomSpeed}
      minDistance={ORBIT_CONSTRAINTS.minDistance}
      maxDistance={ORBIT_CONSTRAINTS.maxDistance}
      minPolarAngle={ORBIT_CONSTRAINTS.minPolarAngle}
      maxPolarAngle={ORBIT_CONSTRAINTS.maxPolarAngle}
      target={CAMERA_PRESETS.overview.target}
    />
  )
}
