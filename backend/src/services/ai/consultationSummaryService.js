import mongoose from 'mongoose'
import Product from '../../models/Product.js'
import { generateDesignSummaryPdf } from '../../utils/simplePdfGenerator.js'
import { generateConsultationCompletion } from './providers/consultationLLMProvider.js'

const HOME_TYPE_LABELS = {
  '1bhk': '1 BHK Residence',
  '2bhk': '2 BHK Residence',
  '3bhk': '3 BHK Residence',
  '4bhk': '4 BHK Residence',
  villa: 'Luxury Villa',
}

const ROOM_LABELS = {
  'living-room': 'Living Room',
  bedroom: 'Bedroom',
  'dining-room': 'Dining Room',
  workspace: 'Workspace',
}

const STYLE_LABELS = {
  'modern-minimal': 'Modern Minimal',
  'luxury-premium': 'Luxury & Premium',
  'traditional-elegant': 'Traditional & Elegant',
  'contemporary-comfortable': 'Contemporary & Comfortable',
}

function buildTemplateSummary({ homeLabel, styleLabel, groups, estimatedTotal, preferences }) {
  const roomCount = groups.length
  const totalPieces = groups.reduce((s, g) => s + g.entries.reduce((qs, e) => qs + e.quantity, 0), 0)
  const sampleNames = groups
    .flatMap((g) => g.entries)
    .slice(0, 4)
    .map((e) => e.name)

  const colors = Array.isArray(preferences?.colorPreferences) && preferences.colorPreferences.length > 0
    ? preferences.colorPreferences.join(', ').replace(/-/g, ' ')
    : 'neutral warm palette'
  const reqs = Array.isArray(preferences?.specialRequirements) && preferences.specialRequirements.length > 0
    ? preferences.specialRequirements.join(', ').replace(/-/g, ' ')
    : ''

  const highlights = []
  if (styleLabel && styleLabel !== 'Not specified') {
    highlights.push(`Interior direction: ${styleLabel}`)
  }
  highlights.push(`Colour theme preference: ${colors}`)
  if (reqs) highlights.push(`Special requirements noted: ${reqs}`)
  if (totalPieces > 0) {
    highlights.push(`Curated ${totalPieces} piece(s) across ${roomCount} room(s) (Est. Rs. ${Math.round(estimatedTotal).toLocaleString('en-IN')})`)
  }

  const nextSteps = [
    'Review quantities and available colours inside My Dream Home before proceeding to Cart.',
    'Confirm final prices, stock availability, shipping, and applicable taxes at Checkout.',
  ]
  if (groups.some((g) => g.roomId === 'living-room') && !groups.some((g) => g.roomId === 'bedroom')) {
    nextSteps.push('Explore the Bedroom next if you want to coordinate storage and bedding with your Living Room.')
  }

  const summaryText =
    totalPieces > 0
      ? `For your ${homeLabel}, you selected ${totalPieces} AUREVA piece(s) across ${roomCount} room(s)` +
        `${sampleNames.length ? `, including ${sampleNames.join(', ')}` : ''}. ` +
        `Your overall direction reflects a ${styleLabel !== 'Not specified' ? styleLabel.toLowerCase() : 'warm, minimal'} aesthetic paired with ${colors}` +
        `${reqs ? ` and a focus on ${reqs}` : ''}. ` +
        'All pricing shown is an estimate based on current catalog records and is verified again during Cart and Checkout.'
      : `Your ${homeLabel} consultation preferences (${styleLabel}, ${colors}) have been noted. ` +
        'Add pieces from any room to your Dream Home collection to generate a tailored product summary.'

  return { summaryText, highlights, suggestedNextSteps: nextSteps }
}

/**
 * Re-verifies every submitted item strictly against live MongoDB Product records.
 * Never trusts frontend prices, totals, stock status, or product names.
 */
export async function verifySummarySelection(payload = {}) {
  const safeItems = Array.isArray(payload.items) ? payload.items : []
  const objectIds = []
  const slugs = []

  for (const item of safeItems) {
    const pid = String(item.productId || '').trim()
    const slug = String(item.productSlug || '').trim().toLowerCase()
    if (mongoose.Types.ObjectId.isValid(pid)) objectIds.push(pid)
    if (slug) slugs.push(slug)
  }

  const orClauses = []
  if (objectIds.length > 0) orClauses.push({ _id: { $in: objectIds } })
  if (slugs.length > 0) orClauses.push({ slug: { $in: slugs } })

  const docs =
    orClauses.length > 0
      ? await Product.find({ $or: orClauses })
          .select('name slug price stock isActive material availableColors')
          .lean()
      : []

  const byId = new Map(docs.map((d) => [String(d._id), d]))
  const bySlug = new Map(docs.map((d) => [String(d.slug || '').toLowerCase(), d]))

  const roomMap = new Map()
  const unavailableItems = []
  let estimatedTotal = 0

  for (const item of safeItems) {
    const pid = String(item.productId || '').trim()
    const slug = String(item.productSlug || '').trim().toLowerCase()
    const doc = byId.get(pid) || bySlug.get(slug) || null
    const qty = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)))
    const roomId = ROOM_LABELS[item.roomId] ? item.roomId : 'living-room'

    if (!doc || doc.isActive === false) {
      unavailableItems.push({
        productId: pid || slug,
        name: slug || 'Unavailable Product',
        reason: 'Product is no longer available in our catalog.',
      })
      continue
    }

    const unitPrice = Number(doc.price || 0)
    const lineTotal = unitPrice * qty
    const inStock = Number(doc.stock || 0) > 0
    estimatedTotal += lineTotal

    if (!roomMap.has(roomId)) {
      roomMap.set(roomId, {
        roomId,
        label: ROOM_LABELS[roomId] || roomId,
        entries: [],
        estimatedSubtotal: 0,
      })
    }

    const bucket = roomMap.get(roomId)
    bucket.estimatedSubtotal += lineTotal
    bucket.entries.push({
      productId: String(doc._id),
      productSlug: doc.slug,
      name: doc.name,
      selectedColor: String(item.selectedColor || '').trim(),
      selectedMaterial: String(item.selectedMaterial || doc.material || '').trim(),
      quantity: qty,
      unitPrice,
      lineTotal,
      inStock,
      statusNote: inStock ? '' : 'Currently out of stock',
    })
  }

  const order = ['living-room', 'bedroom', 'dining-room', 'workspace']
  const groups = [
    ...order.filter((id) => roomMap.has(id)).map((id) => roomMap.get(id)),
    ...Array.from(roomMap.values()).filter((g) => !order.includes(g.roomId)),
  ]

  const homeLabel = HOME_TYPE_LABELS[payload.homeType] || 'Custom Dream Home'
  const styleLabel =
    STYLE_LABELS[payload.preferences?.interiorStyle] ||
    payload.preferences?.interiorStyle ||
    'Not specified'
  const exploredRoomsLabel =
    Array.isArray(payload.exploredRooms) && payload.exploredRooms.length > 0
      ? payload.exploredRooms.map((id) => ROOM_LABELS[id] || id).join(', ')
      : 'None recorded'

  return {
    homeLabel,
    styleLabel,
    exploredRoomsLabel,
    groups,
    estimatedTotal,
    unavailableItems,
  }
}

export async function generatePersonalizedSummary(
  payload,
  { llmFn = generateConsultationCompletion } = {},
) {
  const verified = await verifySummarySelection(payload)
  const template = buildTemplateSummary({
    homeLabel: verified.homeLabel,
    styleLabel: verified.styleLabel,
    groups: verified.groups,
    estimatedTotal: verified.estimatedTotal,
    preferences: payload.preferences || {},
  })

  const catalogSummary = verified.groups.flatMap((g) =>
    g.entries.map((e) => ({
      slug: e.productSlug,
      name: e.name,
      room: g.label,
      price: e.unitPrice,
      quantity: e.quantity,
      color: e.selectedColor,
      material: e.selectedMaterial,
    })),
  )

  let summaryText = template.summaryText
  let providerUsed = 'template-summary'
  let degraded = false

  if (catalogSummary.length > 0) {
    const prompt =
      `Write a concise 2-3 sentence luxury furniture consultation summary (English, warm tone) for a ${verified.homeLabel} ` +
      `with style "${verified.styleLabel}". Reference ONLY the selected items in CATALOG_JSON. ` +
      `Do NOT invent products, prices, discounts, or claim architectural approval. Return valid JSON matching the schema with "reply" holding the summary.`

    const llmRes = await llmFn({
      sanitizedMessage: prompt,
      context: {
        homeType: payload.homeType || '',
        interiorStyle: payload.preferences?.interiorStyle || null,
        furnitureCategories: payload.preferences?.furnitureCategories || [],
        budgetRange: payload.preferences?.budgetRange || null,
        colorPreferences: payload.preferences?.colorPreferences || [],
        specialRequirements: payload.preferences?.specialRequirements || [],
        currentRoom: null,
      },
      catalogSummary,
    })

    if (llmRes?.ok && llmRes.data?.reply) {
      summaryText = llmRes.data.reply
      providerUsed = llmRes.provider || 'openai'
    } else if (llmRes?.reason === 'timeout' || llmRes?.reason === 'provider_error') {
      degraded = true
    }
  }

  return {
    homeLabel: verified.homeLabel,
    styleLabel: verified.styleLabel,
    exploredRoomsLabel: verified.exploredRoomsLabel,
    summaryText,
    highlights: template.highlights,
    suggestedNextSteps: template.suggestedNextSteps,
    groups: verified.groups,
    verifiedEstimatedTotal: verified.estimatedTotal,
    unavailableItems: verified.unavailableItems,
    providerUsed,
    degraded,
    disclaimer:
      'Estimated total only. Final prices, offers, stock, taxes, and shipping are validated in Cart and Checkout.',
  }
}

export async function generatePersonalizedSummaryPdfBuffer(payload) {
  const verified = await verifySummarySelection(payload)
  const fallback = buildTemplateSummary({
    homeLabel: verified.homeLabel,
    styleLabel: verified.styleLabel,
    groups: verified.groups,
    estimatedTotal: verified.estimatedTotal,
    preferences: payload.preferences || {},
  })

  const safeSummaryText = String(payload.summaryText || fallback.summaryText)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, 900)

  return generateDesignSummaryPdf({
    homeLabel: verified.homeLabel,
    styleLabel: verified.styleLabel,
    exploredRoomsLabel: verified.exploredRoomsLabel,
    summaryText: safeSummaryText,
    groups: verified.groups,
    estimatedTotal: verified.estimatedTotal,
    unavailableItems: verified.unavailableItems,
  })
}
