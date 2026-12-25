/**
 * Centralized animation timing, easing, and cinematic camera configuration
 * for AUREVA Explore Home (Step 11).
 *
 * - GSAP drives 3D camera timelines and smooth PBR material color transitions.
 * - Framer Motion drives UI overlays, drawers, badges, and micro-interactions.
 */

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1]

export const GSAP_EASE = Object.freeze({
  camera: 'power3.inOut',
  introReveal: 'power2.out',
  material: 'power2.out',
})

export const ANIMATION_DURATIONS = Object.freeze({
  introReveal: 1.5, // Cinematic zoom-out revealing complete dollhouse
  roomEnter: 1.08, // Overview -> room interior
  roomSwitch: 0.92, // Room -> adjacent room
  overviewReturn: 1.02, // Interior -> full dollhouse
  materialLerp: 0.32, // Smooth swatch color/finish transition
  panelEnter: 0.34,
  panelExit: 0.24,
  overlayDelay: 0.38,
})

// Slightly closer starting viewpoints for the one-shot introductory zoom-out
export const INTRO_CAMERA_START = Object.freeze({
  desktop: [10.6, 8.8, 12.4],
  mobile: [13.5, 11.8, 16.6],
})
