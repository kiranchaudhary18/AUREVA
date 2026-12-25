import { Environment, Lightformer } from '@react-three/drei'

/**
 * Warm natural late-afternoon architectural daylight rig with soft shadows
 * and an offline procedural sky environment (zero external HDRI fetches).
 */
export function ExteriorLighting({ shadowMapSize = 1024, envResolution = 128 }) {
  return (
    <>
      <color attach="background" args={['#E9E1D4']} />
      <fog attach="fog" args={['#E9E1D4', 32, 74]} />

      {/* Natural daylight fill + warm bounce from stone ground */}
      <ambientLight intensity={0.48} color="#FFF9F0" />
      <hemisphereLight args={['#FFF6E8', '#CBB69B', 0.72]} />

      {/* Golden architectural sun casting soft diagonal facade shadows */}
      <directionalLight
        position={[18, 22, 16]}
        intensity={2.1}
        color="#FFF0D4"
        castShadow
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-camera-left={-19}
        shadow-camera-right={19}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-near={3}
        shadow-camera-far={65}
        shadow-bias={-0.00035}
        shadow-normalBias={0.04}
      />

      {/* Gentle cool-cream back/rim fill to preserve architectural readability */}
      <directionalLight
        position={[-16, 12, -14]}
        intensity={0.55}
        color="#EDE5D8"
      />

      {/* Offline procedural sky dome lighting */}
      <Environment resolution={envResolution} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.1}
          color="#FFF3DF"
          position={[14, 12, 10]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[18, 10, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.1}
          color="#F4EFE6"
          position={[0, 18, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={24}
        />
        <Lightformer
          form="rect"
          intensity={0.7}
          color="#E4D5C2"
          position={[-14, 6, -10]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[20, 8, 1]}
        />
      </Environment>
    </>
  )
}
