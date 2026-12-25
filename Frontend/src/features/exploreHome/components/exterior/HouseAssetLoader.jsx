import { Component, Suspense, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'

class ExteriorAssetErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch() {
    // Fall back gracefully to procedural architectural building
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null
    }
    return this.props.children
  }
}

function ArchitecturalGLTFMesh({ url }) {
  const { scene } = useGLTF(url)
  const cloned = useMemo(() => {
    const copy = scene.clone(true)
    copy.traverse((child) => {
      if (!child.isMesh) return
      child.castShadow = true
      child.receiveShadow = true
    })
    return copy
  }, [scene])
  return <primitive object={cloned} />
}

/**
 * Reusable GLB/GLTF architectural loader supporting drop-in licensed exterior models
 * with automatic shadow assignment and graceful fallback to procedural Three.js architecture.
 */
export function HouseAssetLoader({ modelPath = null, fallback = null }) {
  if (!modelPath) {
    return fallback
  }

  return (
    <ExteriorAssetErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <ArchitecturalGLTFMesh url={modelPath} />
      </Suspense>
    </ExteriorAssetErrorBoundary>
  )
}
