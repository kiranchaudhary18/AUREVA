import { memo, useRef } from 'react'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { EXPLORE_COLORS } from '../../constants/sceneConfig'
import { prefersReducedMotion } from '../../utils/webglSupport'
import { FurnitureModel } from './FurnitureModel'

const RING_RADIUS_BY_CATEGORY = {
  Beds: 1.42,
  Tables: 1.15,
  Seating: 0.72,
  Storage: 0.85,
  Lighting: 0.42,
  Decor: 0.48,
}

const LABEL_HEIGHT_BY_CATEGORY = {
  Beds: 1.25,
  Tables: 1.05,
  Seating: 1.08,
  Storage: 1.45,
  Lighting: 1.95,
  Decor: 0.95,
}

/**
 * Mounted ONLY when a piece is hovered or selected so ZERO idle `useFrame`
 * callbacks execute across the 28 furniture objects during normal exploration.
 */
function SelectionRing({ position, radius, isSelected, isInvalid = false }) {
  const ringRef = useRef(null)

  useFrame((state) => {
    if (!ringRef.current || prefersReducedMotion()) return
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.6) * (isSelected ? 0.035 : 0.02)
    ringRef.current.scale.set(pulse, pulse, 1)
  })

  return (
    <mesh
      ref={ringRef}
      position={[position[0], Math.max(0.014, position[1] + 0.008), position[2]]}
      rotation={[-Math.PI / 2, 0, 0]}
      raycast={() => null}
    >
      <ringGeometry args={[radius * 0.9, radius, 36]} />
      <meshBasicMaterial
        color={
          isInvalid
            ? '#A63D2F'
            : isSelected
              ? EXPLORE_COLORS.deepWalnut
              : EXPLORE_COLORS.walnut
        }
        transparent
        opacity={isInvalid ? 0.85 : isSelected ? 0.78 : 0.4}
        depthWrite={false}
      />
    </mesh>
  )
}

/**
 * Memoized interactive wrapper around `FurnitureModel`.
 * Prevents unnecessary re-renders when unrelated UI panels or rooms update.
 */
export const InteractiveFurniture = memo(function InteractiveFurniture({
  asset,
  fallback = null,
  materialOverride = null,
  transformOverride = null,
  isSelected = false,
  isHovered = false,
  isInvalid = false,
  onSelect,
  onHoverChange,
}) {
  if (!asset || transformOverride?.removed) return null

  const interactive = asset.isInteractive !== false
  const effectiveAsset = transformOverride?.position
    ? {
        ...asset,
        position: transformOverride.position,
        rotation: [
          asset.rotation?.[0] ?? 0,
          transformOverride.rotationY ?? asset.rotation?.[1] ?? 0,
          asset.rotation?.[2] ?? 0,
        ],
      }
    : asset
  const showRing = interactive && effectiveAsset.showFloorRing !== false && (isHovered || isSelected)
  const ringRadius = RING_RADIUS_BY_CATEGORY[effectiveAsset.category] || 0.85
  const labelHeight = LABEL_HEIGHT_BY_CATEGORY[effectiveAsset.category] || 1.15
  const position = effectiveAsset.position || [0, 0, 0]

  return (
    <group
      onPointerOver={
        interactive
          ? (e) => {
              e.stopPropagation()
              onHoverChange?.(asset, true)
            }
          : undefined
      }
      onPointerOut={
        interactive
          ? (e) => {
              e.stopPropagation()
              onHoverChange?.(asset, false)
            }
          : undefined
      }
      onClick={
        interactive
          ? (e) => {
              e.stopPropagation()
              if (e.delta > 6) return
              onSelect?.(asset)
            }
          : undefined
      }
    >
      <FurnitureModel
        asset={effectiveAsset}
        fallback={fallback}
        materialOverride={materialOverride}
      />

      {showRing && (
        <SelectionRing
          position={position}
          radius={ringRadius}
          isSelected={isSelected}
          isInvalid={isInvalid}
        />
      )}

      {interactive && (isHovered || isSelected) && (
        <Html
          position={[position[0], position[1] + labelHeight, position[2]]}
          center
          distanceFactor={12}
          style={{ pointerEvents: 'none' }}
          zIndexRange={[10, 0]}
        >
          <div
            style={{
              backgroundColor: isSelected ? EXPLORE_COLORS.charcoal : EXPLORE_COLORS.cream,
              color: isSelected ? EXPLORE_COLORS.cream : EXPLORE_COLORS.charcoal,
              border: `1px solid ${isSelected ? EXPLORE_COLORS.deepWalnut : 'rgba(41,37,31,0.2)'}`,
            }}
            className="whitespace-nowrap px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.14em] shadow-sm"
          >
            {asset.displayName}
          </div>
        </Html>
      )}
    </group>
  )
})
