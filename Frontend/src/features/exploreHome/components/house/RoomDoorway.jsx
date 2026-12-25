import { HOUSE_DIMENSIONS } from '../../constants/sceneConfig'

/**
 * Interior wall segment featuring a wide open architectural doorway framed in
 * deep walnut casing so adjacent rooms feel connected and cohesive.
 */
export function RoomDoorway({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  wallLength,
  openingWidth = 2.0,
  openingHeight = 2.32,
  openingOffset = 0, // Shift opening along wall local X
  wallHeight = HOUSE_DIMENSIONS.wallHeight,
  thickness = HOUSE_DIMENSIONS.innerWallThickness,
  wallMaterial,
  trimMaterial,
  name,
}) {
  const leftEnd = -wallLength / 2
  const rightEnd = wallLength / 2
  const openLeft = openingOffset - openingWidth / 2
  const openRight = openingOffset + openingWidth / 2
  const leftLen = Math.max(0.2, openLeft - leftEnd)
  const rightLen = Math.max(0.2, rightEnd - openRight)
  const headerHeight = Math.max(0.2, wallHeight - openingHeight)

  return (
    <group position={position} rotation={rotation} name={name}>
      {/* Left partition segment */}
      <mesh
        position={[leftEnd + leftLen / 2, wallHeight / 2, 0]}
        castShadow
        receiveShadow
        material={wallMaterial}
      >
        <boxGeometry args={[leftLen, wallHeight, thickness]} />
      </mesh>

      {/* Right partition segment */}
      <mesh
        position={[openRight + rightLen / 2, wallHeight / 2, 0]}
        castShadow
        receiveShadow
        material={wallMaterial}
      >
        <boxGeometry args={[rightLen, wallHeight, thickness]} />
      </mesh>

      {/* Transom header over doorway */}
      <mesh
        position={[openingOffset, openingHeight + headerHeight / 2, 0]}
        castShadow
        receiveShadow
        material={wallMaterial}
      >
        <boxGeometry args={[openingWidth, headerHeight, thickness]} />
      </mesh>

      {/* Deep walnut door casing trim */}
      {trimMaterial && (
        <>
          <mesh
            position={[openLeft + 0.03, openingHeight / 2, 0]}
            material={trimMaterial}
          >
            <boxGeometry args={[0.06, openingHeight, thickness + 0.035]} />
          </mesh>
          <mesh
            position={[openRight - 0.03, openingHeight / 2, 0]}
            material={trimMaterial}
          >
            <boxGeometry args={[0.06, openingHeight, thickness + 0.035]} />
          </mesh>
          <mesh
            position={[openingOffset, openingHeight - 0.03, 0]}
            material={trimMaterial}
          >
            <boxGeometry args={[openingWidth + 0.06, 0.06, thickness + 0.035]} />
          </mesh>
        </>
      )}
    </group>
  )
}
