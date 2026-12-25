import { HOUSE_DIMENSIONS } from '../../constants/sceneConfig'
import { RoomBase } from './RoomBase'
import { RoomDoorway } from './RoomDoorway'
import { RoomWalls } from './RoomWalls'
import { RoomWindow } from './RoomWindow'

/**
 * Cohesive outer architectural shell + interior cross-partition walls with
 * wide walnut-framed doorways connecting Living Room, Dining Room, Bedroom,
 * and Workspace into one unified luxury residence.
 */
export function HouseStructure({ materials }) {
  const {
    totalWidth,
    totalDepth,
    wallHeight,
    lowWallHeight,
    outerWallThickness,
    innerWallThickness,
    floorThickness,
    splitX,
    splitZ,
  } = HOUSE_DIMENSIONS

  const halfW = totalWidth / 2
  const halfD = totalDepth / 2
  const frontDepth = halfD - splitZ // 5.8
  const rearDepth = splitZ - -halfD // 5.4
  const frontCenterZ = splitZ + frontDepth / 2 // 2.7
  const rearCenterZ = -halfD + rearDepth / 2 // -2.9

  return (
    <group name="house-structure">
      {/* Grounded architectural plinth slab */}
      <RoomBase
        width={totalWidth + outerWallThickness * 2}
        depth={totalDepth + outerWallThickness * 2}
        thickness={floorThickness}
        material={materials.slab}
      />

      {/* === NORTH (REAR) EXTERIOR WALL: Full height with Bedroom & Workspace windows === */}
      <RoomWindow
        name="north-bedroom-window"
        position={[-halfW / 2, 0, -halfD - outerWallThickness / 2]}
        wallLength={halfW + outerWallThickness}
        windowWidth={2.7}
        windowBottom={0.95}
        windowHeight={1.45}
        wallHeight={wallHeight}
        thickness={outerWallThickness}
        wallMaterial={materials.plaster}
        frameMaterial={materials.charcoal}
        glassMaterial={materials.glass}
        baseboardMaterial={materials.deepWalnut}
        baseboardSide="front"
      />
      <RoomWindow
        name="north-workspace-window"
        position={[halfW / 2, 0, -halfD - outerWallThickness / 2]}
        wallLength={halfW + outerWallThickness}
        windowWidth={2.7}
        windowBottom={0.95}
        windowHeight={1.45}
        wallHeight={wallHeight}
        thickness={outerWallThickness}
        wallMaterial={materials.plaster}
        frameMaterial={materials.charcoal}
        glassMaterial={materials.glass}
        baseboardMaterial={materials.deepWalnut}
        baseboardSide="front"
      />

      {/* === WEST (LEFT) EXTERIOR WALL: Full height with large Living Room window === */}
      <RoomWindow
        name="west-living-window"
        position={[-halfW - outerWallThickness / 2, 0, frontCenterZ]}
        rotation={[0, Math.PI / 2, 0]}
        wallLength={frontDepth}
        windowWidth={3.1}
        windowBottom={0.72}
        windowHeight={1.72}
        wallHeight={wallHeight}
        thickness={outerWallThickness}
        wallMaterial={materials.plaster}
        frameMaterial={materials.charcoal}
        glassMaterial={materials.glass}
        baseboardMaterial={materials.deepWalnut}
        baseboardSide="front"
      />
      <RoomWalls
        name="west-bedroom-wall"
        position={[-halfW - outerWallThickness / 2, 0, rearCenterZ]}
        rotation={[0, Math.PI / 2, 0]}
        length={rearDepth}
        height={wallHeight}
        thickness={outerWallThickness}
        material={materials.plaster}
        baseboardMaterial={materials.deepWalnut}
        baseboardSide="front"
      />

      {/* === EAST (RIGHT) EXTERIOR WALL: Low architectural cutaway for unobstructed 3/4 view === */}
      <RoomWindow
        name="east-dining-window"
        position={[halfW + outerWallThickness / 2, 0, rearCenterZ]}
        rotation={[0, -Math.PI / 2, 0]}
        wallLength={rearDepth}
        windowWidth={2.2}
        windowBottom={0.95}
        windowHeight={1.38}
        wallHeight={wallHeight}
        thickness={outerWallThickness}
        wallMaterial={materials.plasterWarm}
        frameMaterial={materials.charcoal}
        glassMaterial={materials.glass}
        baseboardMaterial={materials.deepWalnut}
        baseboardSide="front"
      />
      <RoomWalls
        name="east-front-cutaway-curb"
        position={[halfW + outerWallThickness / 2, 0, frontCenterZ]}
        rotation={[0, -Math.PI / 2, 0]}
        length={frontDepth}
        height={lowWallHeight}
        thickness={outerWallThickness}
        material={materials.outerWall}
        baseboardSide="none"
        castShadow={false}
      />

      {/* === SOUTH (FRONT) EXTERIOR WALL: Open cutaway curb revealing Living & Dining Rooms === */}
      <RoomWalls
        name="south-cutaway-curb"
        position={[0, 0, halfD + outerWallThickness / 2]}
        length={totalWidth + outerWallThickness * 2}
        height={lowWallHeight}
        thickness={outerWallThickness}
        material={materials.outerWall}
        baseboardSide="none"
        castShadow={false}
      />

      {/* Subtle architectural corner pilasters anchoring the silhouette */}
      {[
        [-halfW - outerWallThickness / 2, -halfD - outerWallThickness / 2],
        [halfW + outerWallThickness / 2, -halfD - outerWallThickness / 2],
      ].map(([cx, cz]) => (
        <mesh
          key={`pilaster-${cx}-${cz}`}
          position={[cx, wallHeight / 2, cz]}
          castShadow
          receiveShadow
          material={materials.deepWalnut}
        >
          <boxGeometry args={[outerWallThickness + 0.04, wallHeight, outerWallThickness + 0.04]} />
        </mesh>
      ))}

      {/* === INTERIOR PARTITIONS WITH OPEN WALNUT-CASED DOORWAYS === */}

      {/* Central N-S Divider (Living <-> Dining) — generous open passage */}
      <RoomDoorway
        name="partition-living-dining"
        position={[splitX, 0, frontCenterZ]}
        rotation={[0, Math.PI / 2, 0]}
        wallLength={frontDepth}
        openingWidth={2.75}
        openingHeight={2.35}
        openingOffset={0.15}
        wallHeight={wallHeight * 0.88}
        thickness={innerWallThickness}
        wallMaterial={materials.plaster}
        trimMaterial={materials.deepWalnut}
      />

      {/* Central N-S Divider (Bedroom <-> Workspace) */}
      <RoomDoorway
        name="partition-bedroom-workspace"
        position={[splitX, 0, rearCenterZ]}
        rotation={[0, Math.PI / 2, 0]}
        wallLength={rearDepth}
        openingWidth={1.7}
        openingHeight={2.25}
        openingOffset={0.75}
        wallHeight={wallHeight}
        thickness={innerWallThickness}
        wallMaterial={materials.plaster}
        trimMaterial={materials.deepWalnut}
      />

      {/* E-W Divider (Living <-> Bedroom) */}
      <RoomDoorway
        name="partition-living-bedroom"
        position={[-halfW / 2, 0, splitZ]}
        wallLength={halfW}
        openingWidth={1.8}
        openingHeight={2.28}
        openingOffset={1.95}
        wallHeight={wallHeight * 0.92}
        thickness={innerWallThickness}
        wallMaterial={materials.plaster}
        trimMaterial={materials.deepWalnut}
      />

      {/* E-W Divider (Dining <-> Workspace) */}
      <RoomDoorway
        name="partition-dining-workspace"
        position={[halfW / 2, 0, splitZ]}
        wallLength={halfW}
        openingWidth={1.9}
        openingHeight={2.28}
        openingOffset={-1.95}
        wallHeight={wallHeight * 0.92}
        thickness={innerWallThickness}
        wallMaterial={materials.plaster}
        trimMaterial={materials.deepWalnut}
      />
    </group>
  )
}
