import { useMemo } from 'react'
import { EXPLORE_COLORS } from '../../constants/sceneConfig'

/**
 * Reusable room floor surface with subtle plank/stone seam lines and safe
 * click/hover room selection (ignores drags with `e.delta > 6`).
 */
export function RoomFloor({
  position = [0, 0, 0],
  width,
  depth,
  floorMaterial,
  seamMaterial,
  pattern = 'wood',
  name,
  isInteractive = false,
  isHovered = false,
  isSelected = false,
  onSelect,
  onHoverChange,
}) {
  const seamOffsets = useMemo(() => {
    const step = pattern === 'stone' ? 1.4 : 1.15
    const count = Math.max(1, Math.floor(width / step) - 1)
    const start = -((count - 1) * step) / 2
    return Array.from({ length: count }, (_, i) => start + i * step)
  }, [width, pattern])

  const crossOffsets = useMemo(() => {
    if (pattern !== 'stone') return []
    const step = 1.4
    const count = Math.max(1, Math.floor(depth / step) - 1)
    const start = -((count - 1) * step) / 2
    return Array.from({ length: count }, (_, i) => start + i * step)
  }, [depth, pattern])

  return (
    <group position={position} name={name}>
      <mesh
        position={[0, 0.005, 0]}
        receiveShadow
        material={floorMaterial}
        onPointerOver={
          isInteractive
            ? (e) => {
                e.stopPropagation()
                onHoverChange?.(true)
              }
            : undefined
        }
        onPointerOut={
          isInteractive
            ? (e) => {
                e.stopPropagation()
                onHoverChange?.(false)
              }
            : undefined
        }
        onClick={
          isInteractive
            ? (e) => {
                e.stopPropagation()
                if (e.delta > 6) return
                onSelect?.()
              }
            : undefined
        }
      >
        <boxGeometry args={[width, 0.01, depth]} />
      </mesh>

      {/* Subtle warm selection / hover highlight tint */}
      {(isHovered || isSelected) && (
        <mesh
          position={[0, 0.013, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          raycast={() => null}
        >
          <planeGeometry args={[width - 0.04, depth - 0.04]} />
          <meshStandardMaterial
            color={EXPLORE_COLORS.walnut}
            transparent
            opacity={isHovered ? 0.14 : 0.06}
            depthWrite={false}
          />
        </mesh>
      )}

      {seamOffsets.map((xPos) => (
        <mesh
          key={`vx-${xPos}`}
          position={[xPos, 0.011, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
          raycast={() => null}
          material={seamMaterial}
        >
          <planeGeometry args={[0.012, depth - 0.14]} />
        </mesh>
      ))}

      {crossOffsets.map((zPos) => (
        <mesh
          key={`hz-${zPos}`}
          position={[0, 0.011, zPos]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
          raycast={() => null}
          material={seamMaterial}
        >
          <planeGeometry args={[width - 0.14, 0.012]} />
        </mesh>
      ))}
    </group>
  )
}
