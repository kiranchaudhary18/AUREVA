/**
 * Conservative device-aware rendering quality presets for AUREVA Explore Home (Step 12).
 * Balances crisp architectural lighting on high-end desktops with smooth 60fps
 * interaction on mid-range laptops and mobile devices.
 */

export const QUALITY_PRESETS = Object.freeze({
  high: {
    id: 'high',
    label: 'High',
    shortLabel: 'High',
    dpr: [1, 2],
    shadowMapSize: 2048,
    shadows: 'percentage',
    contactShadows: true,
    contactShadowResolution: 512,
    envResolution: 256,
    antialias: true,
  },
  balanced: {
    id: 'balanced',
    label: 'Balanced',
    shortLabel: 'Balanced',
    dpr: [1, 1.5],
    shadowMapSize: 1024,
    shadows: 'percentage',
    contactShadows: true,
    contactShadowResolution: 256,
    envResolution: 128,
    antialias: true,
  },
  performance: {
    id: 'performance',
    label: 'Performance',
    shortLabel: 'Perf',
    dpr: [1, 1.2],
    shadowMapSize: 512,
    shadows: true,
    contactShadows: false,
    contactShadowResolution: 128,
    envResolution: 64,
    antialias: false,
  },
})

export const QUALITY_ORDER = Object.freeze(['high', 'balanced', 'performance'])
