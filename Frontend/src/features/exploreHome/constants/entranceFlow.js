/**
 * Pure deterministic state machine for the AUREVA Main Entrance, Doorbell,
 * and Cinematic Door-Opening experience (Step 5).
 *
 * Pure JS module (zero JSX/Three imports) so transitions can be unit-tested directly.
 */

export const ENTRANCE_STATES = Object.freeze({
  EXTERIOR_OVERVIEW: 'exteriorOverview',
  ENTRANCE_APPROACH: 'entranceApproach',
  WAITING_AT_DOOR: 'waitingAtDoor',
  DOORBELL_PRESSED: 'doorbellPressed',
  DOOR_OPENING: 'doorOpening',
  DOOR_OPEN: 'doorOpen',
  READY_FOR_WELCOME: 'readyForWelcome',
})

const VALID_TRANSITIONS = Object.freeze({
  [ENTRANCE_STATES.EXTERIOR_OVERVIEW]: new Set([
    ENTRANCE_STATES.ENTRANCE_APPROACH,
  ]),
  [ENTRANCE_STATES.ENTRANCE_APPROACH]: new Set([
    ENTRANCE_STATES.WAITING_AT_DOOR,
    ENTRANCE_STATES.EXTERIOR_OVERVIEW,
  ]),
  [ENTRANCE_STATES.WAITING_AT_DOOR]: new Set([
    ENTRANCE_STATES.DOORBELL_PRESSED,
    ENTRANCE_STATES.EXTERIOR_OVERVIEW,
  ]),
  [ENTRANCE_STATES.DOORBELL_PRESSED]: new Set([
    ENTRANCE_STATES.DOOR_OPENING,
    ENTRANCE_STATES.EXTERIOR_OVERVIEW,
  ]),
  [ENTRANCE_STATES.DOOR_OPENING]: new Set([
    ENTRANCE_STATES.DOOR_OPEN,
    ENTRANCE_STATES.EXTERIOR_OVERVIEW,
  ]),
  [ENTRANCE_STATES.DOOR_OPEN]: new Set([
    ENTRANCE_STATES.READY_FOR_WELCOME,
    ENTRANCE_STATES.EXTERIOR_OVERVIEW,
  ]),
  [ENTRANCE_STATES.READY_FOR_WELCOME]: new Set([
    ENTRANCE_STATES.EXTERIOR_OVERVIEW,
  ]),
})

export const ENTRANCE_TIMINGS = Object.freeze({
  approachCameraSec: 1.3,
  overviewCameraSec: 1.1,
  doorbellWaitMs: 2150,
  doorOpenDurationSec: 1.85,
  settleToWelcomeMs: 650,
  doorOpenCameraSec: 1.75,
})

export function canTransitionEntrance(fromState, toState) {
  const allowed = VALID_TRANSITIONS[fromState]
  return Boolean(allowed && allowed.has(toState))
}

export function transitionEntranceState(fromState, toState) {
  return canTransitionEntrance(fromState, toState) ? toState : fromState
}

/**
 * Returns the physical hinge pivot angle (in radians) for a door configuration.
 * Left-hinged inward doors rotate around Y by a negative angle; right-hinged by positive.
 */
export function getDoorOpenAngle(hingeSide = 'left', degrees = 102) {
  const rad = (Math.max(45, Math.min(120, Number(degrees) || 102)) * Math.PI) / 180
  return hingeSide === 'right' ? rad : -rad
}
