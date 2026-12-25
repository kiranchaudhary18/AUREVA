import { useCallback, useEffect, useRef } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { prefersReducedMotion } from '../../utils/webglSupport'
import { ExteriorLighting } from '../exterior/ExteriorLighting'
import { UnfurnishedRoomShell } from './UnfurnishedRoomShell'

/**
 * Dynamic 3D scene mounting ONLY the rooms defined in Step 3's configuration.
 * Supports smooth GSAP camera transitions for Exterior/Overview/Room entry,
 * and hands full follow-camera control to the user inside focused room mode.
 */
export function UnfurnishedEnvironmentScene({
  spec,
  viewMode = 'overview',
  activeRoomId = null,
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
  shadowMapSize = 1024,
  envResolution = 128,
  onSelectRoom,
  onFloorClick,
  onMovePreview,
  onCommitMove,
  onDoorClick,
  onAvatarStep,
  onManualMove,
  onTargetReached,
  onSelectFurnitureSlot,
  onToggleSlotOpen,
  onHoverFurnitureSlot,
}) {
  const controlsRef = useRef(null)
  const tweenRef = useRef(null)
  const { camera } = useThree()

  const handleMoveDelta = useCallback(
    (deltaX, deltaZ, x, z) => {
      // Cancel any intro camera tween immediately once the user walks
      if (tweenRef.current) {
        tweenRef.current.kill()
        tweenRef.current = null
      }
      if (viewMode === 'room' && controlsRef.current) {
        camera.position.x += deltaX
        camera.position.z += deltaZ
        controlsRef.current.target.x += deltaX
        controlsRef.current.target.z += deltaZ
        controlsRef.current.update()
      }
      onAvatarStep?.(x, z)
    },
    [camera, onAvatarStep, viewMode],
  )

  const showExteriorShell = spec.mode === 'complete-home' && viewMode === 'exterior'

  useEffect(() => {
    let targetCam = spec.cameras.overview
    if (viewMode === 'exterior' && spec.cameras.exterior) {
      targetCam = spec.cameras.exterior
    } else if (viewMode === 'entrance' && spec.cameras.entrance) {
      targetCam = spec.cameras.entrance
    } else if (viewMode === 'room' && activeRoomId) {
      const hit = spec.rooms.find((r) => r.roomId === activeRoomId)
      if (hit?.camera) targetCam = hit.camera
    }

    if (!targetCam) return

    tweenRef.current?.kill?.()
    const reduced = prefersReducedMotion()
    const dur = reduced ? 0 : 1.05

    const pos = targetCam.position
    const tgt = targetCam.target

    if (controlsRef.current) {
      if (dur === 0) {
        camera.position.set(pos[0], pos[1], pos[2])
        controlsRef.current.target.set(tgt[0], tgt[1], tgt[2])
        controlsRef.current.update()
      } else {
        tweenRef.current = gsap.timeline()
        tweenRef.current.to(
          camera.position,
          { x: pos[0], y: pos[1], z: pos[2], duration: dur, ease: 'power3.inOut' },
          0,
        )
        tweenRef.current.to(
          controlsRef.current.target,
          {
            x: tgt[0],
            y: tgt[1],
            z: tgt[2],
            duration: dur,
            ease: 'power3.inOut',
            onUpdate: () => controlsRef.current?.update(),
          },
          0,
        )
      }
    }

    return () => {
      tweenRef.current?.kill?.()
    }
  }, [activeRoomId, camera, spec, viewMode])

  const { centerX, centerZ, width, depth } = spec.bounds

  return (
    <>
      <ExteriorLighting shadowMapSize={shadowMapSize} envResolution={envResolution} />

      {/* Ground Plane & Subtle Plinth / Lawn Landscaping */}
      <mesh
        position={[centerX, -0.14, centerZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#DFD6C7" roughness={0.96} metalness={0} />
      </mesh>

      {/* Architectural Stone Terrace Plinth */}
      <mesh
        position={[centerX, -0.09, centerZ]}
        receiveShadow
      >
        <boxGeometry args={[width + 1.6, 0.08, depth + 1.6]} />
        <meshStandardMaterial color="#CBC0B0" roughness={0.85} metalness={0.02} />
      </mesh>

      {/* Entrance Pathway aligned straight to the Living Room MAIN ENTRANCE (hidden inside focused room) */}
      {spec.mode === 'complete-home' && spec.entranceAnchor && viewMode !== 'room' && (
        <group position={[spec.entranceAnchor.x, -0.05, spec.entranceAnchor.z + 2.6]}>
          <mesh receiveShadow>
            <boxGeometry args={[2.0, 0.05, 5.2]} />
            <meshStandardMaterial color="#BFB3A2" roughness={0.86} />
          </mesh>
          {/* Low neat planters flanking doorway edge (never blocking camera!) */}
          {[-1.55, 1.55].map((sx) => (
            <group key={sx} position={[sx, 0, -2.0]}>
              <mesh position={[0, 0.16, 0]} castShadow>
                <boxGeometry args={[0.42, 0.32, 0.42]} />
                <meshStandardMaterial color="#8A7B6A" roughness={0.88} />
              </mesh>
              <mesh position={[0, 0.46, 0]} castShadow>
                <sphereGeometry args={[0.26, 14, 12]} />
                <meshStandardMaterial color="#6D7A5E" roughness={0.92} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Dynamic Rooms: in ROOM mode render ONLY the active room so ZERO neighbor walls can block your view! */}
      {(viewMode === 'room' && activeRoomId
        ? spec.rooms.filter((r) => r.roomId === activeRoomId)
        : spec.rooms
      ).map((room) => (
        <UnfurnishedRoomShell
          key={room.roomId}
          room={room}
          isFocused={viewMode === 'room' && activeRoomId === room.roomId}
          showExteriorShell={showExteriorShell}
          showRoomLabel={viewMode === 'overview' || viewMode === 'exterior'}
          showInteriorCeiling={false}
          showFurniture={showFurniture}
          furnitureOverrides={furnitureOverrides}
          openSlotKeys={openSlotKeys}
          avatarState={viewMode === 'room' && activeRoomId === room.roomId ? avatarState : null}
          avatarPosRef={avatarPosRef}
          steerInputRef={steerInputRef}
          openDoorId={openDoorId}
          nearDoorId={nearDoorId}
          movingSlotKey={movingSlotKey}
          movePreviewPos={movePreviewPos}
          selectedSlotKey={selectedSlotKey}
          hoveredSlotKey={hoveredSlotKey}
          onSelectRoom={(rid) => onSelectRoom?.(rid)}
          onFloorClick={onFloorClick}
          onMovePreview={onMovePreview}
          onCommitMove={onCommitMove}
          onDoorClick={onDoorClick}
          onMoveDelta={handleMoveDelta}
          onManualMove={onManualMove}
          onTargetReached={onTargetReached}
          onSelectFurnitureSlot={onSelectFurnitureSlot}
          onToggleSlotOpen={onToggleSlotOpen}
          onHoverFurnitureSlot={onHoverFurnitureSlot}
        />
      ))}

      {/* Subtle Roof Overhang when viewing Complete Home Exterior */}
      {showExteriorShell && (
        <mesh
          position={[centerX, 3.16, centerZ]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width + 1.1, 0.22, depth + 1.1]} />
          <meshStandardMaterial color="#DED4C6" roughness={0.88} />
        </mesh>
      )}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.07}
        minDistance={viewMode === 'room' ? 2.1 : 3.2}
        maxDistance={viewMode === 'room' ? 8.8 : 46}
        minPolarAngle={viewMode === 'room' ? Math.PI * 0.2 : Math.PI * 0.12}
        maxPolarAngle={viewMode === 'room' ? Math.PI * 0.49 : Math.PI * 0.47}
        onStart={() => {
          if (tweenRef.current) {
            tweenRef.current.kill()
            tweenRef.current = null
          }
        }}
      />
    </>
  )
}
