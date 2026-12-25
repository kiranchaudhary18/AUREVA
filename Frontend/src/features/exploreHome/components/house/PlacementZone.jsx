import { EXPLORE_COLORS } from '../../constants/sceneConfig'

/**
 * Subtle architectural floor marker denoting a future real 3D furniture
 * placement zone (Step 6+). Highlights cleanly when exploring inside its room.
 */
export function PlacementZone({
  position,
  size = [1, 1],
  rotation = [0, 0, 0],
  material,
  isRoomFocused = false,
  name,
}) {
  const [w, d] = size
  return (
    <group
      name={name}
      position={[position[0], 0.019, position[2]]}
      rotation={[0, rotation[1] || 0, 0]}
    >
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        raycast={() => null}
        material={isRoomFocused ? undefined : material}
      >
        <planeGeometry args={[w, d]} />
        {isRoomFocused && (
          <meshStandardMaterial
            color={EXPLORE_COLORS.deepWalnut}
            transparent
            opacity={0.28}
            roughness={0.9}
            depthWrite={false}
          />
        )}
      </mesh>
    </group>
  )
}
