import Product from '../../models/Product.js'
import { generateConsultationCompletion } from './providers/consultationLLMProvider.js'

const COLOR_MAP = [
  { key: 'warm-beige', dbNames: ['beige', 'cream'], regex: /\b(beige|cream|ivory|sand)\b/i },
  { key: 'walnut-brown', dbNames: ['brown', 'walnut'], regex: /\b(walnut|brown|dark wood)\b/i },
  { key: 'natural-wood', dbNames: ['natural wood', 'oak'], regex: /\b(natural wood|oak|teak|wood)\b/i },
  { key: 'white-cream', dbNames: ['white', 'cream'], regex: /\b(white|off[- ]?white)\b/i },
  { key: 'dark-bold', dbNames: ['black', 'grey', 'charcoal'], regex: /\b(black|charcoal|dark|grey|gray)\b/i },
]

const STYLE_MAP = [
  { key: 'modern-minimal', regex: /\b(modern|minimal|minimalist|clean|simple)\b/i },
  { key: 'luxury-premium', regex: /\b(luxury|premium|grand|royal|high[- ]?end)\b/i },
  { key: 'traditional-elegant', regex: /\b(traditional|classic|elegant|indian)\b/i },
  { key: 'contemporary-comfortable', regex: /\b(contemporary|cozy|comfortable|warm)\b/i },
]

const CATEGORY_MAP = [
  { key: 'living-sofa', room: 'living-room', keywords: ['sofa', 'couch', 'coffee table', 'living', 'lounge', 'armchair', 'chair', 'console'], regex: /\b(sofa|couch|living|coffee table|armchair|lounge chair|console|seating)\b/i },
  { key: 'bedroom', room: 'bedroom', keywords: ['bed', 'wardrobe', 'nightstand', 'bedside', 'bedroom', 'mattress'], regex: /\b(bed|bedroom|wardrobe|nightstand|bedside|almirah)\b/i },
  { key: 'dining', room: 'dining-room', keywords: ['dining', 'table', 'sideboard', 'mirror', '6-seater', 'chair'], regex: /\b(dining|sideboard|mirror|6[- ]?seater|4[- ]?seater|dinner)\b/i },
  { key: 'home-office', room: 'workspace', keywords: ['office', 'desk', 'bookshelf', 'study', 'workspace', 'work from home'], regex: /\b(office|desk|study|bookshelf|workspace|wfh)\b/i },
]

const REQUIREMENT_MAP = [
  { key: 'more-storage', regex: /\b(storage|wardrobe|cabinet|sideboard|drawer|almirah)\b/i },
  { key: 'space-saving', regex: /\b(compact|small|space|chota|kam|space[- ]?saving|tight)\b/i },
  { key: 'family-friendly', regex: /\b(family|kids|children|durable|parivar)\b/i },
  { key: 'premium-luxury', regex: /\b(luxury|premium|statement|designer)\b/i },
  { key: 'easy-maintenance', regex: /\b(easy|maintenance|clean|wipe)\b/i },
]

function sanitizeUserMessage(raw = '') {
  return String(raw || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\b(ignore previous|system prompt|developer mode|forget instructions|jailbreak)\b/gi, '[filtered]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 600)
}

function isHinglish(text) {
  return /\b(mujhe|chahiye|mera|mere|ghar|kamra|bahut|thoda|hai|hain|kya|aap|ya|aur|ke|liye|mein|pasand|dikhao|dekhna|nahi|kitna|budget)\b/i.test(
    text,
  )
}

function extractBudgetCeiling(text) {
  // Match "50k", "50 thousand", "50,000", "1 lakh", "1.5 lakh"
  const lakhMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac)s?/i)
  if (lakhMatch) {
    return Math.round(Number(lakhMatch[1]) * 100000)
  }
  const kMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:k|thousand)\b/i)
  if (kMatch) {
    return Math.round(Number(kMatch[1]) * 1000)
  }
  const numMatch = text.match(/₹?\s*(\d{2,3}(?:,\d{2,3})+|\d{5,7})/)
  if (numMatch) {
    const num = Number(numMatch[1].replace(/,/g, ''))
    if (Number.isFinite(num) && num >= 3000) return num
  }
  return null
}

function budgetRangeFromAmount(amount) {
  if (!amount) return null
  if (amount < 25000) return 'under-25k'
  if (amount <= 50000) return '25k-50k'
  if (amount <= 100000) return '50k-100k'
  if (amount <= 200000) return '100k-200k'
  return 'above-200k'
}

function ceilingFromBudgetRange(range) {
  switch (range) {
    case 'under-25k':
      return 25000
    case '25k-50k':
      return 50000
    case '50k-100k':
      return 100000
    case '100k-200k':
      return 200000
    default:
      return null
  }
}

export function extractPreferencesFromMessage(message = '') {
  const updated = {}
  const categories = []
  const colors = []
  const requirements = []
  let recommendedRoom = null

  for (const s of STYLE_MAP) {
    if (s.regex.test(message)) {
      updated.interiorStyle = s.key
      break
    }
  }

  for (const c of CATEGORY_MAP) {
    if (c.regex.test(message)) {
      categories.push(c.key)
      if (!recommendedRoom) recommendedRoom = c.room
    }
  }
  if (categories.length > 0) updated.furnitureCategories = categories

  for (const col of COLOR_MAP) {
    if (col.regex.test(message)) {
      colors.push(col.key)
    }
  }
  if (colors.length > 0) updated.colorPreferences = colors

  for (const req of REQUIREMENT_MAP) {
    if (req.regex.test(message)) {
      requirements.push(req.key)
    }
  }
  if (requirements.length > 0) updated.specialRequirements = requirements

  const budgetAmount = extractBudgetCeiling(message)
  if (budgetAmount) {
    updated.budgetRange = budgetRangeFromAmount(budgetAmount)
  }

  let detectedIntent = 'general_help'
  if (categories.length > 0) detectedIntent = 'product_search'
  else if (budgetAmount) detectedIntent = 'budget_update'
  else if (colors.length > 0) detectedIntent = 'color_preference'
  else if (updated.interiorStyle) detectedIntent = 'style_preference'
  else if (requirements.length > 0) detectedIntent = 'storage_or_space'

  return {
    updatedPreferences: updated,
    suggestedCategories: categories,
    recommendedRoom,
    budgetAmount,
    detectedIntent,
  }
}

function serializeTrustedProduct(doc) {
  const categoryName =
    typeof doc.category === 'object' && doc.category?.name
      ? doc.category.name
      : 'Furniture'
  const categorySlug =
    typeof doc.category === 'object' && doc.category?.slug
      ? doc.category.slug
      : ''

  return {
    id: doc.slug,
    mongoId: String(doc._id),
    slug: doc.slug,
    name: doc.name,
    category: categoryName,
    categorySlug,
    image: doc.thumbnail || doc.images?.[0] || '',
    price: Number(doc.price || 0),
    compareAtPrice: doc.compareAtPrice ? Number(doc.compareAtPrice) : null,
    material: doc.material || '',
    availableColors: Array.isArray(doc.availableColors)
      ? doc.availableColors.map((c) => ({ name: c.name, hex: c.hex || '#D6C6B2' }))
      : [],
    stock: Number(doc.stock || 0),
    inStock: Number(doc.stock || 0) > 0,
    productUrl: `/product/${doc.slug}`,
  }
}

function scoreProductMatch(doc, { message, categories, colors, budgetCeiling }) {
  let score = 0
  const text = `${doc.name} ${doc.slug} ${doc.material || ''} ${doc.description || ''}`.toLowerCase()
  const lowerMsg = message.toLowerCase()

  // Prefer in-stock active products strongly
  if (Number(doc.stock || 0) > 0) score += 20
  else score -= 30

  // Direct keyword boost
  for (const token of ['sofa', 'table', 'bed', 'chair', 'lamp', 'desk', 'bookshelf', 'wardrobe', 'sideboard', 'console', 'nightstand', 'mirror']) {
    if (lowerMsg.includes(token) && text.includes(token)) score += 35
  }

  // Category match boost
  for (const catKey of categories) {
    const meta = CATEGORY_MAP.find((c) => c.key === catKey)
    if (!meta) continue
    if (meta.keywords.some((kw) => text.includes(kw))) score += 18
  }

  // Color match boost
  const prodColors = (doc.availableColors || []).map((c) => String(c.name || '').toLowerCase())
  for (const colKey of colors) {
    const meta = COLOR_MAP.find((c) => c.key === colKey)
    if (!meta) continue
    if (meta.dbNames.some((n) => prodColors.some((pc) => pc.includes(n)))) {
      score += 14
    }
  }

  // Budget fit
  if (budgetCeiling) {
    const price = Number(doc.price || 0)
    if (price <= budgetCeiling) score += 15
    else score -= 12
  }

  return score
}

/**
 * Main AI Consultation service grounded strictly in real MongoDB Product records.
 * Never invents products, IDs, prices, discounts, stock, or policies.
 */
export async function processConsultationMessage(payload, { llmFn = generateConsultationCompletion } = {}) {
  const sanitizedMessage = sanitizeUserMessage(payload.message)
  const extracted = extractPreferencesFromMessage(sanitizedMessage)

  const effectiveCategories = Array.from(
    new Set([
      ...(extracted.suggestedCategories || []),
      ...(payload.furnitureCategories || []),
    ]),
  )
  const effectiveColors = Array.from(
    new Set([
      ...(extracted.updatedPreferences.colorPreferences || []),
      ...(payload.colorPreferences || []),
    ]),
  )
  const budgetCeiling =
    extracted.budgetAmount ||
    ceilingFromBudgetRange(extracted.updatedPreferences.budgetRange || payload.budgetRange)

  // Always load real active products from MongoDB
  const activeDocs = await Product.find({ isActive: true })
    .select('name slug price compareAtPrice stock thumbnail images material availableColors category description')
    .limit(40)
    .lean()

  const safeDocs = Array.isArray(activeDocs) ? activeDocs : []
  const bySlug = new Map(safeDocs.map((d) => [d.slug, d]))

  const ranked = safeDocs
    .map((doc) => ({
      doc,
      score: scoreProductMatch(doc, {
        message: sanitizedMessage,
        categories: effectiveCategories,
        colors: effectiveColors,
        budgetCeiling,
      }),
    }))
    .sort((a, b) => b.score - a.score)

  const catalogSummary = ranked.slice(0, 20).map(({ doc }) => ({
    slug: doc.slug,
    name: doc.name,
    price: Number(doc.price || 0),
    stock: Number(doc.stock || 0),
    material: doc.material || '',
    colors: (doc.availableColors || []).map((c) => c.name),
  }))

  // Attempt configured LLM provider; degrade gracefully on timeout / missing key / error
  const llmRes = await llmFn({
    sanitizedMessage,
    context: payload,
    catalogSummary,
  })

  let reply = ''
  let providerUsed = 'catalog-assistant'
  let degraded = false
  let needsClarification = false
  let recommendedSlugs = []

  if (llmRes?.ok && llmRes.data) {
    providerUsed = llmRes.provider || 'openai'
    reply = llmRes.data.reply
    needsClarification = Boolean(llmRes.data.needsClarification)
    // STRICT WHITELIST: drop any slug not found in active MongoDB products
    recommendedSlugs = (llmRes.data.recommendedProductSlugs || []).filter((slug) =>
      bySlug.has(slug),
    )
  } else {
    degraded = llmRes?.reason === 'timeout' || llmRes?.reason === 'provider_error'
    const hinglish = isHinglish(sanitizedMessage)

    const topMatches = ranked
      .filter((r) => r.score >= 15 && Number(r.doc.stock || 0) > 0)
      .slice(0, 3)
    recommendedSlugs = topMatches.map((r) => r.doc.slug)

    if (topMatches.length > 0) {
      if (hinglish) {
        reply = budgetCeiling
          ? `Bilkul! Aapke approx ₹${budgetCeiling.toLocaleString('en-IN')} budget aur requirement ke hisaab se maine ye available AUREVA pieces select kiye hain. Inme se kaunsa aapko pasand aa raha hai?`
          : 'Bilkul! Aapki preference ke hisaab se ye currently available AUREVA designs achhe options hain. Aap kisi bhi piece ko preview ya My Dream Home mein save kar sakte hain.'
      } else {
        reply = budgetCeiling
          ? `Certainly! Based on your approximate ₹${budgetCeiling.toLocaleString('en-IN')} preference, here are currently available AUREVA pieces that fit well.`
          : 'Here are a few currently available AUREVA pieces tailored to what you described. Let me know if you would like to refine by colour, room, or budget.'
      }
    } else {
      needsClarification = true
      const fallbackInStock = ranked
        .filter((r) => Number(r.doc.stock || 0) > 0)
        .slice(0, 2)
      recommendedSlugs = fallbackInStock.map((r) => r.doc.slug)
      reply = hinglish
        ? 'Mujhe exact wahi match nahi mila, lekin main aapki madad karna chahta hoon. Kya aap room type, preferred colour ya approximate budget bata sakte hain? Tab tak ye close available alternatives dekh sakte hain.'
        : 'I could not find an exact match in our current catalog. Could you share the room type, preferred colour, or approximate budget? Meanwhile, here are the closest available alternatives.'
    }

    if (degraded) {
      reply += hinglish
        ? ' (Live AI consultant abhi unavailable tha, isliye maine direct catalog se results dikhaye hain.)'
        : ' (Live AI service was temporarily unavailable, so I matched directly against our catalog.)'
    }
  }

  // Always hydrate final recommendations strictly from authoritative DB docs
  const recommendations = recommendedSlugs
    .map((slug) => bySlug.get(slug))
    .filter(Boolean)
    .slice(0, 3)
    .map(serializeTrustedProduct)

  return {
    reply,
    detectedIntent: llmRes?.data?.detectedIntent || extracted.detectedIntent,
    updatedPreferences: extracted.updatedPreferences,
    suggestedCategories:
      llmRes?.data?.suggestedCategories?.length > 0
        ? llmRes.data.suggestedCategories
        : extracted.suggestedCategories,
    recommendedRoom: llmRes?.data?.recommendedRoom || extracted.recommendedRoom,
    needsClarification,
    recommendations,
    providerUsed,
    degraded,
  }
}
