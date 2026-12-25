import { HOUSE_DIMENSIONS } from '../../constants/sceneConfig'

/**
 * Recessed architectural window opening with charcoal frame, center mullion,
 * deep walnut sill trim, and translucent glass pane.
 */
export function RoomWindow({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  wallLength,
  windowWidth = 2.6,
  windowBottom = 0.85,
  windowHeight = 1.55,
  wallHeight = HOUSE_DIMENSIONS.wallHeight,
  thickness = HOUSE_DIMENSIONS.outerWallThickness,
  wallMaterial,
  frameMaterial,
  glassMaterial,
  baseboardMaterial,
  baseboardSide = 'front',
  name,
}) {
  const sideWidth = Math.max(0.2, (wallLength - windowWidth) / 2)
  const headerHeight = Math.max(0.2, wallHeight - (windowBottom + windowHeight))
  const windowCenterY = windowBottom + windowHeight / 2
  const { baseboardHeight, baseboardDepth } = HOUSE_DIMENSIONS
  const bbOffset =
    baseboardSide === 'back'
      ? -(thickness / 2 + baseboardDepth / 2)
      : thickness / 2 + baseboardDepth / 2

  return (
    <group position={position} rotation={rotation} name={name}>
      {/* Sill wall */}
      <mesh
        position={[0, windowBottom / 2, 0]}
        castShadow
        receiveShadow
        material={wallMaterial}
      >
        <boxGeometry args={[wallLength, windowBottom, thickness]} />
      </mesh>

      {/* Header wall */}
      <mesh
        position={[0, windowBottom + windowHeight + headerHeight / 2, 0]}
        castShadow
        receiveShadow
        material={wallMaterial}
      >
        <boxGeometry args={[wallLength, headerHeight, thickness]} />
      </mesh>

      {/* Left & right jamb segments */}
      <mesh
        position={[-(windowWidth / 2 + sideWidth / 2), windowCenterY, 0]}
        castShadow
        receiveShadow
        material={wallMaterial}
      >
        <boxGeometry args={[sideWidth, windowHeight, thickness]} />
      </mesh>
      <mesh
        position={[windowWidth / 2 + sideWidth / 2, windowCenterY, 0]}
        castShadow
        receiveShadow
        material={wallMaterial}
      >
        <boxGeometry args={[sideWidth, windowHeight, thickness]} />
      </mesh>

      {/* Charcoal perimeter frame & central mullion */}
      <mesh position={[0, windowBottom + 0.025, 0]} material={frameMaterial}>
        <boxGeometry args={[windowWidth + 0.04, 0.05, thickness * 0.96]} />
      </mesh>
      <mesh
        position={[0, windowBottom + windowHeight - 0.025, 0]}
        material={frameMaterial}
      >
        <boxGeometry args={[windowWidth + 0.04, 0.05, thickness * 0.96]} />
      </mesh>
      <mesh
        position={[-windowWidth / 2 + 0.025, windowCenterY, 0]}
        material={frameMaterial}
      >
        <boxGeometry args={[0.05, windowHeight, thickness * 0.92]} />
      </mesh>
      <mesh
        position={[windowWidth / 2 - 0.025, windowCenterY, 0]}
        material={frameMaterial}
      >
        <boxGeometry args={[0.05, windowHeight, thickness * 0.92]} />
      </mesh>
      <mesh position={[0, windowCenterY, 0]} material={frameMaterial}>
        <boxGeometry args={[0.045, windowHeight - 0.06, 0.06]} />
      </mesh>

      {/* Subtle glass pane */}
      <mesh position={[0, windowCenterY, 0]} material={glassMaterial}>
        <boxGeometry args={[windowWidth - 0.06, windowHeight - 0.06, 0.02]} />
      </mesh>

      {/* Baseboard trim */}
      {baseboardMaterial && (
        <mesh
          position={[0, baseboardHeight / 2, bbOffset]}
          receiveShadow
          material={baseboardMaterial}
        >
          <boxGeometry args={[wallLength, baseboardHeight, baseboardDepth]} />
        </mesh>
      )}
    </group>
  )
}
