import { useEffect, useMemo, useRef, useState } from 'react'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { ALL_PRODUCTS } from '../../../../data/products'
import {
  buildRoomColliders,
  clampFurniturePosition,
  resolveAvatarCollisions,
  AVATAR_RADIUS,
} from '../../constants/roomCollision'
import { computeRoomDoorPortals } from '../../constants/roomDoors'
import {
  getSlotKey,
  getStarterFurnitureForRoom,
} from '../../constants/roomStarterFurniture'
import { StoreFurnitureMesh } from './StoreFurnitureMesh'
import { RoomVisitorAvatar } from './RoomVisitorAvatar'

/**
 * Real hinged wooden doorway portal that swings open (~85°) when the visitor
 * reaches out to open it before walking into the connected room.
 */
function HingedRoomDoor({
  portal,
  isOpen = false,
  isNearby = false,
  trimMat,
  doorMat,
  metalMat,
  onClick,
}) {
  const hingeRef = useRef(null)
  const [hovered, setHovered] = useState(false)
  const { doorW, doorH } = portal

  useFrame((_, delta) => {
    if (!hingeRef.current) return
    const targetRotY = isOpen ? -Math.PI * 0.48 : 0
    const k = Math.min(1, Math.min(delta, 0.05) * 6.2)
    hingeRef.current.rotation.y = THREE.MathUtils.lerp(
      hingeRef.current.rotation.y,
      targetRotY,
      k,
    )
  })

  return (
    <group
      position={portal.position}
      rotation={[0, portal.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation()
        onClick?.(portal)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        if (typeof document !== 'undefined') document.body.style.cursor = 'pointer'
      }}
      onPointerOut={(e) => {
        e.stopPropagation()
        setHovered(false)
        if (typeof document !== 'undefined') document.body.style.cursor = 'auto'
      }}
    >
      {/* Door Frame */}
      <mesh material={trimMat}>
        <boxGeometry args={[doorW + 0.14, doorH + 0.1, 0.07]} />
      </mesh>

      {/* Dark recessed passage glow behind open door */}
      <mesh position={[0, -0.02, -0.015]}>
        <planeGeometry args={[doorW, doorH]} />
        <meshBasicMaterial color={isOpen ? '#2C231B' : '#1E1914'} />
      </mesh>

      {/* Hinged Door Leaf pivoting from the left jamb */}
      <group ref={hingeRef} position={[-doorW / 2, -0.02, 0.02]}>
        <mesh position={[doorW / 2, 0, 0]} castShadow material={doorMat}>
          <boxGeometry args={[doorW, doorH, 0.045]} />
        </mesh>
        {/* Brass Lever Handle */}
        <mesh position={[doorW - 0.12, -0.06, 0.045]} material={metalMat}>
          <sphereGeometry args={[0.032, 10, 10]} />
        </mesh>
      </group>

      {/* Compact plaque shown only when hovered or avatar walks close */}
      {(hovered || isNearby || isOpen) && (
        <Html
          position={[0, doorH * 0.5 + 0.22, 0.12]}
          center
          style={{ pointerEvents: 'auto' }}
          zIndexRange={[15, 0]}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onClick?.(portal)
            }}
            className={`cursor-pointer whitespace-nowrap border px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.14em] shadow-md transition-colors ${
              isNearby || isOpen
                ? 'border-walnut bg-charcoal text-cream hover:bg-deep-walnut'
                : 'border-charcoal/25 bg-cream/95 text-charcoal hover:bg-charcoal hover:text-cream'
            }`}
          >
            {isOpen ? `Entering ${portal.targetRoomName}...` : `${portal.targetRoomName} →`}
          </button>
        </Html>
      )}
    </group>
  )
}

/**
 * Modular, mostly unfurnished 3D residential room shell (Step 4).
 * Includes warm plaster walls, natural flooring, baseboards, wooden door,
 * realistic glass window, electrical plates, soft ceiling light strip, and ONLY
 * basic kitchen/bathroom fixtures where applicable.
 * Disposes created materials cleanly on unmount.
 */
export function UnfurnishedRoomShell({
  room,
  isFocused = false,
  showExteriorShell = false,
  showRoomLabel = false,
  showInteriorCeiling = false,
  showFurniture = true,
  furnitureOverrides = {},
  openSlotKeys = {},
  avatarState = null,
  avatarPosRef = null,
  steerInputRef = null,
  openDoorId = null,
  nearDoorId = null,
  movingSlotKey = null,
  movePreviewPos = null,
  selectedSlotKey = null,
  hoveredSlotKey = null,
  onSelectRoom,
  onFloorClick,
  onMovePreview,
  onCommitMove,
  onDoorClick,
  onMoveDelta,
  onManualMove,
  onTargetReached,
  onSelectFurnitureSlot,
  onToggleSlotOpen,
  onHoverFurnitureSlot,
}) {
  const { x, z, width, depth, height, floorColor, wallColor } = room
  const wallT = 0.14
  const floorT = 0.12
  const pointerDownPosRef = useRef(null)

  const starterSlots = useMemo(() => getStarterFurnitureForRoom(room), [room])
  const doorPortals = useMemo(() => computeRoomDoorPortals(room), [room])
  const roomBounds = useMemo(
    () => ({
      minX: -width / 2 + 0.42,
      maxX: width / 2 - 0.42,
      minZ: -depth / 2 + 0.42,
      maxZ: depth / 2 - 0.42,
    }),
    [width, depth],
  )
  const colliders = useMemo(
    () =>
      buildRoomColliders({
        room,
        starterSlots,
        furnitureOverrides,
        showFurniture,
      }),
    [room, starterSlots, furnitureOverrides, showFurniture],
  )

  const mats = useMemo(
    () => ({
      floor: new THREE.MeshStandardMaterial({
        color: floorColor,
        roughness: 0.72,
        metalness: 0.02,
      }),
      wall: new THREE.MeshStandardMaterial({
        color: wallColor,
        roughness: 0.92,
        metalness: 0.0,
      }),
      trim: new THREE.MeshStandardMaterial({
        color: '#8B6A4E', // Natural walnut trim
        roughness: 0.56,
        metalness: 0.04,
      }),
      door: new THREE.MeshStandardMaterial({
        color: '#7A593F', // Warm solid timber door
        roughness: 0.54,
        metalness: 0.04,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#DCE7EA',
        transparent: true,
        opacity: 0.38,
        roughness: 0.08,
        metalness: 0.05,
      }),
      fixtureStone: new THREE.MeshStandardMaterial({
        color: '#E7E3DC',
        roughness: 0.35,
        metalness: 0.04,
      }),
      counterTop: new THREE.MeshStandardMaterial({
        color: '#3D3730',
        roughness: 0.38,
        metalness: 0.08,
      }),
      metal: new THREE.MeshStandardMaterial({
        color: '#B5AEA3',
        roughness: 0.25,
        metalness: 0.85,
      }),
      socket: new THREE.MeshStandardMaterial({
        color: '#F8F6F2',
        roughness: 0.45,
        metalness: 0.02,
      }),
      lightGlow: new THREE.MeshStandardMaterial({
        color: '#FFF6E6',
        emissive: '#FFE4BA',
        emissiveIntensity: isFocused ? 0.9 : 0.45,
        roughness: 0.2,
      }),
    }),
    [floorColor, wallColor, isFocused],
  )

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m?.dispose?.())
    }
  }, [mats])

  const backWallZ = -depth / 2 + wallT / 2
  const leftWallX = -width / 2 + wallT / 2
  const rightWallX = width / 2 - wallT / 2
  const frontWallZ = depth / 2 - wallT / 2

  return (
    <group
      position={[x, 0, z]}
      name={`room-shell-${room.roomId}`}
      onClick={(e) => {
        if (!isFocused) {
          e.stopPropagation()
          onSelectRoom?.(room.roomId)
        }
      }}
    >
      {/* Floor Slab — supports click-to-walk AND live furniture placement while moving a piece */}
      <mesh
        position={[0, -floorT / 2, 0]}
        receiveShadow
        material={mats.floor}
        onPointerMove={(e) => {
          if (!isFocused || !movingSlotKey) return
          e.stopPropagation()
          onMovePreview?.(e.point.x - x, e.point.z - z)
        }}
        onPointerDown={(e) => {
          if (isFocused) {
            pointerDownPosRef.current = { x: e.clientX, y: e.clientY }
          }
        }}
        onPointerUp={(e) => {
          if (!isFocused || !pointerDownPosRef.current) return
          const dx = e.clientX - pointerDownPosRef.current.x
          const dy = e.clientY - pointerDownPosRef.current.y
          pointerDownPosRef.current = null
          if (Math.hypot(dx, dy) < 6) {
            e.stopPropagation()
            if (movingSlotKey) {
              onCommitMove?.(e.point.x - x, e.point.z - z)
              return
            }
            const safe = resolveAvatarCollisions(
              e.point.x - x,
              e.point.z - z,
              colliders,
              roomBounds,
              AVATAR_RADIUS,
            )
            onFloorClick?.([safe.x, 0, safe.z])
          }
        }}
      >
        <boxGeometry args={[width, floorT, depth]} />
      </mesh>

      {/* Subtle Room Highlight Border when Focused */}
      {isFocused && (
        <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[
              Math.min(width, depth) * 0.44,
              Math.min(width, depth) * 0.46,
              48,
            ]}
          />
          <meshBasicMaterial color="#A47C59" transparent opacity={0.45} />
        </mesh>
      )}

      {/* Back Wall (North) */}
      <mesh
        position={[0, height / 2, backWallZ]}
        castShadow
        receiveShadow
        material={mats.wall}
      >
        <boxGeometry args={[width, height, wallT]} />
      </mesh>

      {/* Left Wall (West) */}
      <mesh
        position={[leftWallX, height / 2, 0]}
        castShadow
        receiveShadow
        material={mats.wall}
      >
        <boxGeometry args={[wallT, height, depth]} />
      </mesh>

      {/* Right Wall (East — low open cutaway in focused room so rotating NEVER hits a wall) */}
      <mesh
        position={[
          rightWallX,
          (showExteriorShell ? height : isFocused ? 0.24 : height * 0.55) / 2,
          0,
        ]}
        castShadow
        receiveShadow
        material={mats.wall}
      >
        <boxGeometry
          args={[
            wallT,
            showExteriorShell ? height : isFocused ? 0.24 : height * 0.55,
            depth,
          ]}
        />
      </mesh>

      {/* Front Wall (Cutaway low parapet in interior mode; full facade wall in exterior mode) */}
      {showExteriorShell ? (
        <mesh
          position={[0, height / 2, frontWallZ]}
          castShadow
          receiveShadow
          material={mats.wall}
        >
          <boxGeometry args={[width, height, wallT]} />
        </mesh>
      ) : (
        <mesh
          position={[0, 0.14, frontWallZ]}
          receiveShadow
          material={mats.trim}
        >
          <boxGeometry args={[width, 0.28, wallT * 0.9]} />
        </mesh>
      )}

      {/* Skirting Baseboards (Back & Left) */}
      <mesh position={[0, 0.06, backWallZ + wallT / 2 + 0.015]} material={mats.trim}>
        <boxGeometry args={[width - wallT * 2, 0.12, 0.03]} />
      </mesh>
      <mesh position={[leftWallX + wallT / 2 + 0.015, 0.06, 0]} material={mats.trim}>
        <boxGeometry args={[0.03, 0.12, depth - wallT * 2]} />
      </mesh>

      {/* Soft Ceiling Slab when standing INSIDE this room at eye level */}
      {showInteriorCeiling && isFocused && (
        <mesh position={[0, height + 0.04, 0]} receiveShadow>
          <boxGeometry args={[width, 0.08, depth]} />
          <meshStandardMaterial color="#F7F4EE" roughness={0.95} />
        </mesh>
      )}

      {/* Realistic Glass Window on Back Wall (skipped directly behind kitchen cabinets!) */}
      {room.hasWindow && !room.hasKitchenCounter && (
        <group position={[0.25, height * 0.58, backWallZ + wallT / 2 + 0.02]}>
          <mesh material={mats.trim}>
            <boxGeometry args={[Math.min(1.8, width * 0.42) + 0.14, 1.38, 0.06]} />
          </mesh>
          <mesh position={[0, 0, 0.02]} material={mats.glass}>
            <boxGeometry args={[Math.min(1.8, width * 0.42), 1.24, 0.04]} />
          </mesh>
          {/* Center Mullion */}
          <mesh position={[0, 0, 0.03]} material={mats.trim}>
            <boxGeometry args={[0.05, 1.28, 0.05]} />
          </mesh>
        </group>
      )}

      {/* Compact Kitchen Window tucked neatly BETWEEN counter & overhead cabinet */}
      {room.hasKitchenCounter && (
        <group position={[0.35, 1.28, backWallZ + wallT / 2 + 0.02]}>
          <mesh material={mats.trim}>
            <boxGeometry args={[Math.min(1.4, width * 0.34) + 0.1, 0.58, 0.05]} />
          </mesh>
          <mesh position={[0, 0, 0.02]} material={mats.glass}>
            <boxGeometry args={[Math.min(1.4, width * 0.34), 0.48, 0.03]} />
          </mesh>
        </group>
      )}

      {/* Real Hinged Connecting Doors — walk up and press E or click to swing open & enter next room! */}
      {isFocused && doorPortals.length > 0 ? (
        doorPortals.map((portal) => (
          <HingedRoomDoor
            key={`${portal.targetRoomId}-${portal.side}`}
            portal={portal}
            isOpen={openDoorId === portal.targetRoomId}
            isNearby={nearDoorId === portal.targetRoomId}
            trimMat={mats.trim}
            doorMat={mats.door}
            metalMat={mats.metal}
            onClick={onDoorClick}
          />
        ))
      ) : room.hasDoor ? (
        <group position={[leftWallX + wallT / 2 + 0.02, 1.05, depth * 0.18]}>
          <mesh material={mats.trim}>
            <boxGeometry args={[0.05, 2.16, 0.98]} />
          </mesh>
          <mesh position={[0.02, -0.02, 0]} material={mats.door}>
            <boxGeometry args={[0.04, 2.08, 0.88]} />
          </mesh>
          <mesh position={[0.06, -0.08, 0.32]} material={mats.metal}>
            <sphereGeometry args={[0.032, 10, 10]} />
          </mesh>
        </group>
      ) : null}

      {/* Minimal Electrical Switchboard / Outlet Plate */}
      <mesh position={[-width * 0.3, 0.45, backWallZ + wallT / 2 + 0.015]} material={mats.socket}>
        <boxGeometry args={[0.18, 0.1, 0.02]} />
      </mesh>
      <mesh position={[width * 0.28, 1.25, leftWallX + wallT / 2 + 0.015]} material={mats.socket}>
        <boxGeometry args={[0.02, 0.12, 0.16]} />
      </mesh>

      {/* Soft Recessed Ceiling Light Bar (mounted on back soffit overhang) */}
      <mesh position={[0, height - 0.08, backWallZ + 0.32]} material={mats.lightGlow}>
        <boxGeometry args={[Math.min(1.6, width * 0.35), 0.06, 0.22]} />
      </mesh>

      {/* Main House Entrance Foyer Marker (front +Z of Living Room) */}
      {room.hasMainEntrance && !isFocused && (
        <group position={[0, 0, frontWallZ]}>
          <mesh position={[-0.78, 1.06, 0]} castShadow material={mats.door}>
            <boxGeometry args={[0.14, 2.12, 0.16]} />
          </mesh>
          <mesh position={[0.78, 1.06, 0]} castShadow material={mats.door}>
            <boxGeometry args={[0.14, 2.12, 0.16]} />
          </mesh>
          <mesh position={[0, 2.12, 0]} castShadow material={mats.door}>
            <boxGeometry args={[1.7, 0.12, 0.18]} />
          </mesh>
          {/* Welcome Foyer Mat inside entry */}
          <mesh position={[0, 0.015, -0.48]} receiveShadow>
            <boxGeometry args={[1.15, 0.025, 0.65]} />
            <meshStandardMaterial color="#8A6A4E" roughness={0.95} />
          </mesh>
          {/* Exterior Threshold Step */}
          <mesh position={[0, -0.02, 0.42]} receiveShadow material={mats.fixtureStone}>
            <boxGeometry args={[1.9, 0.08, 0.72]} />
          </mesh>
          <Html
            position={[0, 2.38, 0.18]}
            center
            distanceFactor={12}
            style={{ pointerEvents: 'auto' }}
            zIndexRange={[12, 0]}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onSelectRoom?.(room.roomId)
              }}
              className="cursor-pointer whitespace-nowrap border border-deep-walnut/60 bg-charcoal px-3 py-1 font-sans text-[9.5px] font-semibold uppercase tracking-[0.2em] text-cream shadow-md hover:bg-deep-walnut"
            >
              Enter {room.roomName} &rarr;
            </button>
          </Html>
        </group>
      )}

      {/* Realistic Kitchen Counter + Overhead Cabinets + Hob + Sink */}
      {room.hasKitchenCounter && (
        <group position={[0, 0, backWallZ + 0.42]}>
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow material={mats.fixtureStone}>
            <boxGeometry args={[width * 0.76, 0.84, 0.62]} />
          </mesh>
          <mesh position={[0, 0.86, 0]} receiveShadow material={mats.counterTop}>
            <boxGeometry args={[width * 0.78, 0.05, 0.66]} />
          </mesh>
          {/* Sink Basin */}
          <mesh position={[0.42, 0.89, 0]} material={mats.metal}>
            <boxGeometry args={[0.52, 0.02, 0.4]} />
          </mesh>
          {/* 3-Burner Glass Cooktop */}
          <mesh position={[-0.45, 0.89, 0]} material={mats.counterTop}>
            <boxGeometry args={[0.56, 0.025, 0.42]} />
          </mesh>
          {/* Overhead Wall Cabinets */}
          <mesh position={[0, 2.02, -0.14]} castShadow material={mats.trim}>
            <boxGeometry args={[width * 0.74, 0.62, 0.34]} />
          </mesh>
          {/* Chimney Hood */}
          <mesh position={[-0.45, 1.56, -0.06]} material={mats.metal}>
            <boxGeometry args={[0.62, 0.14, 0.42]} />
          </mesh>
        </group>
      )}

      {/* Essential Bathroom Fixtures (Vanity + Mirror + WC + Glass Shower) */}
      {room.hasBathFixtures && (
        <group position={[0, 0, backWallZ + 0.36]}>
          {/* Vanity Basin */}
          <mesh position={[-width * 0.24, 0.42, 0]} castShadow material={mats.fixtureStone}>
            <boxGeometry args={[0.66, 0.84, 0.46]} />
          </mesh>
          <mesh position={[-width * 0.24, 0.86, 0]} material={mats.counterTop}>
            <boxGeometry args={[0.7, 0.04, 0.5]} />
          </mesh>
          {/* Vanity Mirror */}
          <mesh position={[-width * 0.24, 1.48, -0.22]} material={mats.glass}>
            <boxGeometry args={[0.58, 0.78, 0.03]} />
          </mesh>
          {/* Sleek Wall-Hung WC */}
          <mesh position={[0, 0.28, 0.08]} castShadow material={mats.fixtureStone}>
            <boxGeometry args={[0.38, 0.36, 0.5]} />
          </mesh>
          {/* Shower Glass Partition */}
          <mesh position={[width * 0.24, 1.0, 0.12]} material={mats.glass}>
            <boxGeometry args={[0.04, 2.0, 0.85]} />
          </mesh>
        </group>
      )}

      {/* Interactive Pre-Placed AUREVA Store Furniture (supports user move, rotate, swap, colour & open) */}
      {showFurniture &&
        !showExteriorShell &&
        starterSlots.map((slot) => {
          const slotKey = getSlotKey(room.roomId, slot.slotId)
          const override = furnitureOverrides[slotKey] || null
          const activeSlug = override?.slug || slot.defaultSlug
          const product = ALL_PRODUCTS.find((p) => p.id === activeSlug)
          const colorName = override?.color || ''
          const basePos = Array.isArray(override?.position) ? override.position : slot.position
          const effRot =
            typeof override?.rotationY === 'number' ? override.rotationY : slot.rotationY
          const isMovingThis = isFocused && movingSlotKey === slotKey
          const effPos =
            isMovingThis && Array.isArray(movePreviewPos)
              ? clampFurniturePosition(
                  movePreviewPos[0],
                  movePreviewPos[2],
                  activeSlug,
                  slot.scale,
                  effRot,
                  room,
                )
              : basePos
          return (
            <StoreFurnitureMesh
              key={slotKey}
              slug={activeSlug}
              displayName={product?.name || slot.label}
              colorName={colorName}
              position={effPos}
              rotationY={effRot}
              scale={slot.scale}
              isSelected={selectedSlotKey === slotKey || isMovingThis}
              isHovered={hoveredSlotKey === slotKey}
              isOpen={Boolean(openSlotKeys[slotKey])}
              onClick={() => {
                if (isMovingThis) {
                  onCommitMove?.(effPos[0], effPos[2])
                  return
                }
                onSelectFurnitureSlot?.({
                  slotKey,
                  slotId: slot.slotId,
                  slotRole: slot.slotRole,
                  label: slot.label,
                  defaultSlug: slot.defaultSlug,
                  activeSlug,
                  activeColor: colorName,
                  localPosition: basePos,
                  rotationY: effRot,
                  scale: slot.scale,
                  roomId: room.roomId,
                  roomName: room.roomName,
                })
              }}
              onDoubleClick={() => onToggleSlotOpen?.(slotKey)}
              onHover={(hovering) =>
                onHoverFurnitureSlot?.(hovering ? slotKey : null)
              }
            />
          )
        })}

      {/* Interactive 3D Human Visitor inside the focused room */}
      {isFocused && (
        <RoomVisitorAvatar
          key={room.roomId}
          spawnPos={avatarState?.spawnPos || [0, 0, Math.min(depth * 0.3, 1.05)]}
          spawnFacingY={avatarState?.spawnFacingY ?? Math.PI}
          targetPos={avatarState?.targetPos || null}
          targetSeq={avatarState?.targetSeq || 0}
          facingY={avatarState?.facingY ?? Math.PI}
          pose={avatarState?.pose || 'stand'}
          seatHeight={avatarState?.seatHeight ?? 0.44}
          bedHeight={avatarState?.bedHeight ?? 0.48}
          roomBounds={roomBounds}
          colliders={colliders}
          steerInputRef={steerInputRef}
          avatarPosRef={avatarPosRef}
          onMoveDelta={onMoveDelta}
          onManualMove={onManualMove}
          onTargetReached={onTargetReached}
        />
      )}

      {/* Subtle Room Label Tag — visible ONLY in Overview / Exterior modes to prevent visual clutter */}
      {showRoomLabel && (
        <Html
          position={[0, height + 0.24, 0]}
          center
          distanceFactor={20}
          style={{ pointerEvents: 'none' }}
          zIndexRange={[6, 0]}
        >
          <div className="whitespace-nowrap border border-charcoal/18 bg-cream/92 px-2 py-0.5 font-sans text-[8.5px] font-medium uppercase tracking-[0.14em] text-charcoal/85 shadow-xs">
            {room.roomName}
          </div>
        </Html>
      )}
    </group>
  )
}
