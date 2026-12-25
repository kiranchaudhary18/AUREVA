/**
 * Structural floor slab plinth giving the open dollhouse architectural grounding.
 */
export function RoomBase({ width, depth, thickness, material }) {
  return (
    <group name="house-base-plinth">
      <mesh
        position={[0, -thickness / 2, 0]}
        receiveShadow
        castShadow
        material={material}
      >
        <boxGeometry args={[width, thickness, depth]} />
      </mesh>
    </group>
  )
}
