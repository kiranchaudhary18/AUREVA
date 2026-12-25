import { Component, Suspense, useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'

class ModelLoadErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch() {
    // Gracefully fall back to procedural furniture when an external GLB is missing/corrupt
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null
    }
    return this.props.children
  }
}

function GLTFMesh({
  url,
  materialOverride = null,
  castShadow = true,
  receiveShadow = true,
}) {
  const { scene } = useGLTF(url)

  const { cloned, ownedMaterials } = useMemo(() => {
    const copy = scene.clone(true)
    const createdMats = []
    const targetNames = (materialOverride?.gltfSlotNames || []).map((s) =>
      String(s).toLowerCase(),
    )

    copy.traverse((child) => {
      if (!child.isMesh) return
      child.castShadow = castShadow
      child.receiveShadow = receiveShadow

      if (
        materialOverride?.color &&
        child.material &&
        targetNames.length > 0
      ) {
        const matName = String(child.material.name || child.name || '').toLowerCase()
        const isTarget = targetNames.some((slot) => matName.includes(slot))
        if (isTarget) {
          const nextMat = child.material.clone()
          nextMat.color.set(materialOverride.color)
          if (typeof materialOverride.roughness === 'number') {
            nextMat.roughness = materialOverride.roughness
          }
          if (typeof materialOverride.metalness === 'number') {
            nextMat.metalness = materialOverride.metalness
          }
          nextMat.needsUpdate = true
          child.material = nextMat
          createdMats.push(nextMat)
        }
      }
    })

    return { cloned: copy, ownedMaterials: createdMats }
  }, [scene, castShadow, receiveShadow, materialOverride])

  useEffect(() => {
    return () => {
      // Only dispose cloned override materials — never dispose cached GLTF source geometry
      ownedMaterials.forEach((m) => m?.dispose?.())
    }
  }, [ownedMaterials])

  return <primitive object={cloned} />
}

/**
 * Reusable GLB/GLTF furniture loader supporting cached Drei `useGLTF`,
 * shadow assignment, targeted slot material overrides, Suspense loading,
 * and graceful fallback to detailed procedural furniture geometry.
 */
export function FurnitureModel({
  asset,
  fallback = null,
  materialOverride = null,
  castShadow = true,
  receiveShadow = true,
}) {
  if (!asset) return null

  const position = asset.position || [0, 0, 0]
  const rotation = asset.rotation || [0, 0, 0]
  const scale = asset.scale || [1, 1, 1]

  return (
    <group
      name={asset.id}
      position={position}
      rotation={rotation}
      scale={scale}
      userData={{
        assetId: asset.id,
        furnitureId: asset.furnitureId || asset.id,
        roomId: asset.roomId,
        displayName: asset.displayName,
        category: asset.category,
        productSlug: asset.productSlug || null,
        productName: asset.productName || null,
        productCategory: asset.productCategory || null,
      }}
    >
      {asset.modelPath ? (
        <ModelLoadErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <GLTFMesh
              url={asset.modelPath}
              materialOverride={materialOverride}
              castShadow={castShadow}
              receiveShadow={receiveShadow}
            />
          </Suspense>
        </ModelLoadErrorBoundary>
      ) : (
        fallback
      )}
    </group>
  )
}
