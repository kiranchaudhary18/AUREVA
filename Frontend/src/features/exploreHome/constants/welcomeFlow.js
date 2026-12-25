import { HOME_TYPES } from './homeLayouts.js'

/**
 * Pure deterministic state machine & configurable dialogue/waypoint data
 * for AUREVA Representative Welcome & House Entry Sequence (Step 7).
 *
 * Kept pure (zero JSX/Three imports) and structured cleanly for future AI/LLM
 * dialogue integration without rewriting navigation or camera logic.
 */

export const WELCOME_STATES = Object.freeze({
  IDLE: 'idle',
  REPRESENTATIVE_GREETING: 'representativeGreeting',
  INVITATION: 'invitation',
  LOOKING_AROUND: 'lookingAround',
  USER_CHOICE_ACK: 'userChoiceAck',
  REPRESENTATIVE_WALKING: 'representativeWalking',
  LIVING_ROOM_ARRIVAL: 'livingRoomArrival',
  COMPLETED: 'completed',
})

const VALID_WELCOME_TRANSITIONS = Object.freeze({
  [WELCOME_STATES.IDLE]: new Set([
    WELCOME_STATES.REPRESENTATIVE_GREETING,
    WELCOME_STATES.LIVING_ROOM_ARRIVAL,
  ]),
  [WELCOME_STATES.REPRESENTATIVE_GREETING]: new Set([
    WELCOME_STATES.INVITATION,
    WELCOME_STATES.USER_CHOICE_ACK,
    WELCOME_STATES.LOOKING_AROUND,
    WELCOME_STATES.LIVING_ROOM_ARRIVAL,
    WELCOME_STATES.IDLE,
  ]),
  [WELCOME_STATES.INVITATION]: new Set([
    WELCOME_STATES.USER_CHOICE_ACK,
    WELCOME_STATES.LOOKING_AROUND,
    WELCOME_STATES.REPRESENTATIVE_GREETING,
    WELCOME_STATES.LIVING_ROOM_ARRIVAL,
    WELCOME_STATES.IDLE,
  ]),
  [WELCOME_STATES.LOOKING_AROUND]: new Set([
    WELCOME_STATES.USER_CHOICE_ACK,
    WELCOME_STATES.REPRESENTATIVE_GREETING,
    WELCOME_STATES.LIVING_ROOM_ARRIVAL,
    WELCOME_STATES.IDLE,
  ]),
  [WELCOME_STATES.USER_CHOICE_ACK]: new Set([
    WELCOME_STATES.REPRESENTATIVE_WALKING,
    WELCOME_STATES.LIVING_ROOM_ARRIVAL,
    WELCOME_STATES.IDLE,
  ]),
  [WELCOME_STATES.REPRESENTATIVE_WALKING]: new Set([
    WELCOME_STATES.LIVING_ROOM_ARRIVAL,
    WELCOME_STATES.IDLE,
  ]),
  [WELCOME_STATES.LIVING_ROOM_ARRIVAL]: new Set([
    WELCOME_STATES.COMPLETED,
    WELCOME_STATES.REPRESENTATIVE_GREETING,
    WELCOME_STATES.IDLE,
  ]),
  [WELCOME_STATES.COMPLETED]: new Set([
    WELCOME_STATES.LIVING_ROOM_ARRIVAL,
    WELCOME_STATES.IDLE,
  ]),
})

export const WELCOME_SPEAKER = Object.freeze({
  id: 'aureva-consultant-01',
  name: 'AUREVA Home Consultant',
  role: 'Virtual Interior Guide',
})

export const WELCOME_DIALOGUE = Object.freeze({
  greeting: {
    id: 'welcome-greeting',
    speaker: WELCOME_SPEAKER.name,
    text: 'Namaste! AUREVA mein aapka swagat hai. Andar aaiye!',
  },
  invitationOptions: Object.freeze([
    {
      id: 'go-inside',
      label: "Yes, let's go inside.",
      action: 'enter',
    },
    {
      id: 'look-around',
      label: "I'd like to look around first.",
      action: 'browse_exterior',
    },
  ]),
  lookingAround: {
    id: 'welcome-look-around',
    speaker: WELCOME_SPEAKER.name,
    text: 'Please take your time enjoying the exterior. Whenever you are ready, I will be right here at the entrance.',
  },
  acknowledgeEnter: {
    id: 'welcome-ack-enter',
    speaker: WELCOME_SPEAKER.name,
    text: 'Wonderful! Right this way — let me show you inside to the living room.',
  },
  livingRoomArrival: {
    id: 'welcome-living-arrival',
    speaker: WELCOME_SPEAKER.name,
    text: 'Welcome to your Living Room! Feel free to explore every piece, customize finishes, or return outside anytime.',
  },
})

export const WELCOME_TIMINGS = Object.freeze({
  greetingToInviteMs: 2100,
  ackToWalkMs: 1350,
  exteriorWalkSec: 2.35,
  fadeTransitionMs: 420,
})

/**
 * Configurable entry waypoints for each home type (1 BHK, 2 BHK, 3 BHK, 4 BHK, Villa).
 * Local to HouseEntrance (`facadeZ = 0` inside entrance group) plus interior living room
 * arrival target inside the existing 4-room 3D dollhouse.
 */
export const LAYOUT_ENTRY_WAYPOINTS = Object.freeze({
  [HOME_TYPES.BHK_1]: {
    thresholdStart: [0.08, 0, 0.34],
    doorwayMid: [0.06, 0, 0.14],
    interiorTarget: [0.0, 0, -0.35],
    livingRoomSpot: [-0.92, 0.02, 3.9],
    livingRoomFacingY: 0.38,
  },
  [HOME_TYPES.BHK_2]: {
    thresholdStart: [0.08, 0, 0.34],
    doorwayMid: [0.06, 0, 0.14],
    interiorTarget: [0.0, 0, -0.4],
    livingRoomSpot: [-0.92, 0.02, 3.9],
    livingRoomFacingY: 0.38,
  },
  [HOME_TYPES.BHK_3]: {
    thresholdStart: [0.08, 0, 0.34],
    doorwayMid: [0.06, 0, 0.12],
    interiorTarget: [0.0, 0, -0.45],
    livingRoomSpot: [-0.92, 0.02, 3.9],
    livingRoomFacingY: 0.38,
  },
  [HOME_TYPES.BHK_4]: {
    thresholdStart: [0.08, 0, 0.34],
    doorwayMid: [0.06, 0, 0.12],
    interiorTarget: [0.0, 0, -0.5],
    livingRoomSpot: [-0.92, 0.02, 3.9],
    livingRoomFacingY: 0.38,
  },
  [HOME_TYPES.VILLA]: {
    thresholdStart: [0.08, 0, 0.34],
    doorwayMid: [0.06, 0, 0.12],
    interiorTarget: [0.0, 0, -0.55],
    livingRoomSpot: [-0.92, 0.02, 3.9],
    livingRoomFacingY: 0.38,
  },
})

export function canTransitionWelcome(fromState, toState) {
  const allowed = VALID_WELCOME_TRANSITIONS[fromState]
  return Boolean(allowed && allowed.has(toState))
}

export function transitionWelcomeState(fromState, toState) {
  return canTransitionWelcome(fromState, toState) ? toState : fromState
}

export function getWelcomeWaypoints(homeType = HOME_TYPES.BHK_2, plinthHeight = 0.44) {
  const base =
    LAYOUT_ENTRY_WAYPOINTS[homeType] || LAYOUT_ENTRY_WAYPOINTS[HOME_TYPES.BHK_2]
  return {
    thresholdStart: [base.thresholdStart[0], plinthHeight, base.thresholdStart[2]],
    doorwayMid: [base.doorwayMid[0], plinthHeight, base.doorwayMid[2]],
    interiorTarget: [base.interiorTarget[0], plinthHeight, base.interiorTarget[2]],
    livingRoomSpot: [...base.livingRoomSpot],
    livingRoomFacingY: base.livingRoomFacingY,
  }
}
