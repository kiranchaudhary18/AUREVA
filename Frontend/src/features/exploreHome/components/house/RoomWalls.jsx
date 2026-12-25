import { HOUSE_DIMENSIONS } from '../../constants/sceneConfig'

/**
 * Reusable architectural wall segment with optional deep walnut skirting/baseboard.
 */
export function RoomWalls({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  length,
  height = HOUSE_DIMENSIONS.wallHeight,
  thickness = HOUSE_DIMENSIONS.outerWallThickness,
  material,
  baseboardMaterial,
  baseboardSide = 'both', // 'front' | 'back' | 'both' | 'none'
  castShadow = true,
  name,
}) {
  const { baseboardHeight, baseboardDepth } = HOUSE_DIMENSIONS
  const offset = thickness / 2 + baseboardDepth / 2

  return (
    <group position={position} rotation={rotation} name={name}>
      <mesh
        position={[0, height / 2, 0]}
        castShadow={castShadow}
        receiveShadow
        material={material}
      >
        <boxGeometry args={[length, height, thickness]} />
      </mesh>

      {baseboardMaterial &&
        (baseboardSide === 'front' || baseboardSide === 'both') && (
          <mesh
            position={[0, baseboardHeight / 2, offset]}
            receiveShadow
            material={baseboardMaterial}
          >
            <boxGeometry args={[length, baseboardHeight, baseboardDepth]} />
          </mesh>
        )}

      {baseboardMaterial &&
        (baseboardSide === 'back' || baseboardSide === 'both') && (
          <mesh
            position={[0, baseboardHeight / 2, -offset]}
            receiveShadow
            material={baseboardMaterial}
          >
            <boxGeometry args={[length, baseboardHeight, baseboardDepth]} />
          </mesh>
        )}
    </group>
  )
}
