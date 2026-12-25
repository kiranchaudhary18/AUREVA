/**
 * Reusable luxury minimal styling accents (ceramic vessels, stacked books,
 * potted olive/indoor plants) grounded with local y = 0 at base.
 */

export function CeramicVase({ position = [0, 0, 0], scale = 1, material, stemMaterial }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.09, 0]} castShadow material={material}>
        <cylinderGeometry args={[0.065, 0.08, 0.18, 16]} />
      </mesh>
      <mesh position={[0, 0.21, 0]} castShadow material={material}>
        <cylinderGeometry args={[0.03, 0.062, 0.07, 16]} />
      </mesh>
      {stemMaterial && (
        <>
          <mesh position={[0.02, 0.32, 0]} rotation={[0.06, 0, -0.18]} material={stemMaterial}>
            <cylinderGeometry args={[0.004, 0.005, 0.28, 6]} />
          </mesh>
          <mesh position={[-0.02, 0.34, 0.01]} rotation={[-0.05, 0, 0.16]} material={stemMaterial}>
            <cylinderGeometry args={[0.004, 0.005, 0.32, 6]} />
          </mesh>
          <mesh position={[0.04, 0.44, 0]} material={stemMaterial}>
            <sphereGeometry args={[0.035, 8, 8]} />
          </mesh>
          <mesh position={[-0.04, 0.46, 0.01]} material={stemMaterial}>
            <sphereGeometry args={[0.032, 8, 8]} />
          </mesh>
        </>
      )}
    </group>
  )
}

export function BookStack({ position = [0, 0, 0], rotation = [0, 0, 0], materials }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.018, 0]} castShadow receiveShadow material={materials.deepWalnut}>
        <boxGeometry args={[0.26, 0.036, 0.19]} />
      </mesh>
      <mesh position={[0.01, 0.052, 0]} rotation={[0, 0.08, 0]} castShadow receiveShadow material={materials.linen}>
        <boxGeometry args={[0.23, 0.032, 0.17]} />
      </mesh>
      <mesh position={[-0.005, 0.082, 0.005]} rotation={[0, -0.05, 0]} castShadow receiveShadow material={materials.ceramicDark}>
        <boxGeometry args={[0.2, 0.028, 0.15]} />
      </mesh>
    </group>
  )
}

export function PottedPlant({ position = [0, 0, 0], scale = 1, materials }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow material={materials.ceramic}>
        <cylinderGeometry args={[0.2, 0.15, 0.36, 18]} />
      </mesh>
      <mesh position={[0, 0.56, 0]} castShadow material={materials.deepWalnut}>
        <cylinderGeometry args={[0.022, 0.032, 0.5, 8]} />
      </mesh>
      <mesh position={[-0.08, 0.82, 0.04]} castShadow material={materials.foliage}>
        <sphereGeometry args={[0.17, 12, 12]} />
      </mesh>
      <mesh position={[0.1, 0.92, -0.04]} castShadow material={materials.foliage}>
        <sphereGeometry args={[0.19, 12, 12]} />
      </mesh>
      <mesh position={[0, 1.06, 0.02]} castShadow material={materials.foliage}>
        <sphereGeometry args={[0.16, 12, 12]} />
      </mesh>
    </group>
  )
}
