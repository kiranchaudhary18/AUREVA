/**
 * Zero-dependency standards-compliant PDF 1.4 generator for AUREVA
 * Design & Product Selection Summaries (Step 16).
 * Uses WinAnsi-safe ASCII encoding (built-in Helvetica / Times-Roman fonts)
 * and renders crisp multi-page A4 layout with AUREVA charcoal/walnut accents.
 */

const PAGE_W = 595.28 // A4 width in pt
const PAGE_H = 841.89 // A4 height in pt
const MARGIN_X = 48
const CONTENT_W = PAGE_W - MARGIN_X * 2
const BOTTOM_Y = 58

function escapePdfText(raw = '') {
  return String(raw || '')
    .replace(/₹/g, 'Rs. ')
    .replace(/[•·]/g, '-')
    .replace(/[—–]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
}

function wrapText(text = '', maxChars = 84) {
  const words = escapePdfText(text).split(/\s+/).filter(Boolean)
  const lines = []
  let current = ''
  for (const w of words) {
    if (!current) {
      current = w
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ` ${w}`
    } else {
      lines.push(current)
      current = w
    }
  }
  if (current) lines.push(current)
  return lines.length > 0 ? lines : ['']
}

function formatPdfCurrency(amount = 0) {
  const num = Math.round(Number(amount) || 0)
  return `Rs. ${num.toLocaleString('en-IN')}`
}

function buildPdfFromStreams(pageStreams) {
  const objects = []
  const addObj = (body) => {
    objects.push(body)
    return objects.length
  }

  const catalogId = addObj('') // placeholder 1
  const pagesId = addObj('') // placeholder 2
  const fontRegId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')
  const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>')
  const fontSerifId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman >>')

  const pageIds = []
  for (const streamContent of pageStreams) {
    const streamBytes = Buffer.byteLength(streamContent, 'utf8')
    const contentId = addObj(
      `<< /Length ${streamBytes} >>\nstream\n${streamContent}\nendstream`,
    )
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(2)}] ` +
        `/Resources << /Font << /F1 ${fontRegId} 0 R /F2 ${fontBoldId} 0 R /F3 ${fontSerifId} 0 R >> >> ` +
        `/Contents ${contentId} 0 R >>`,
    )
    pageIds.push(pageId)
  }

  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`

  let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'
  const offsets = [0]

  for (let i = 0; i < objects.length; i++) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'))
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf8')
  pdf += `xref\n0 ${objects.length + 1}\n`
  pdf += '0000000000 65535 f \n'
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
  }

  pdf +=
    `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\n` +
    `startxref\n${xrefOffset}\n%%EOF\n`

  return Buffer.from(pdf, 'utf8')
}

export function generateDesignSummaryPdf({
  homeLabel = 'Custom Dream Home',
  styleLabel = 'Not specified',
  exploredRoomsLabel = 'None recorded',
  summaryText = '',
  groups = [],
  estimatedTotal = 0,
  unavailableItems = [],
  generatedDate = new Date(),
}) {
  const pageStreams = []
  let cmds = []
  let y = PAGE_H - 48

  const flushPage = () => {
    pageStreams.push(cmds.join('\n'))
    cmds = []
    y = PAGE_H - 52
  }

  const ensureSpace = (needed) => {
    if (y - needed < BOTTOM_Y) {
      flushPage()
      // Subtle top continuation line
      cmds.push('0.643 0.486 0.349 RG 0.8 w')
      cmds.push(`${MARGIN_X} ${PAGE_H - 36} m ${PAGE_W - MARGIN_X} ${PAGE_H - 36} l S`)
      cmds.push('0.408 0.294 0.220 rg')
      cmds.push(`BT /F2 8 Tf ${MARGIN_X} ${PAGE_H - 28} Td (AUREVA - DREAM HOME SUMMARY (CONTINUED)) Tj ET`)
    }
  }

  const drawText = (font, size, x, baselineY, text, color = [0.161, 0.145, 0.122]) => {
    cmds.push(`${color[0]} ${color[1]} ${color[2]} rg`)
    cmds.push(`BT /${font} ${size} Tf ${x.toFixed(2)} ${baselineY.toFixed(2)} Td (${escapePdfText(text)}) Tj ET`)
  }

  // Hero Header Band (Rich Charcoal #29251F)
  cmds.push('0.161 0.145 0.122 rg')
  cmds.push(`${MARGIN_X} ${PAGE_H - 122} ${CONTENT_W} 82 re f`)
  // Walnut Accent Line (#A47C59)
  cmds.push('0.643 0.486 0.349 rg')
  cmds.push(`${MARGIN_X} ${PAGE_H - 125} ${CONTENT_W} 3 re f`)

  drawText('F3', 24, MARGIN_X + 20, PAGE_H - 72, 'AUREVA', [0.957, 0.937, 0.902])
  drawText('F1', 9, MARGIN_X + 20, PAGE_H - 89, 'FURNITURE & LIVING  -  DESIGN & PRODUCT SELECTION SUMMARY', [0.894, 0.835, 0.761])
  drawText('F1', 9, MARGIN_X + 20, PAGE_H - 106, `Generated: ${generatedDate.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}`, [0.894, 0.835, 0.761])

  y = PAGE_H - 150

  // Home Info Box (Soft Warm Cream #F4EFE6)
  cmds.push('0.957 0.937 0.902 rg')
  cmds.push(`${MARGIN_X} ${y - 62} ${CONTENT_W} 68 re f`)
  cmds.push('0.85 0.81 0.76 RG 0.6 w')
  cmds.push(`${MARGIN_X} ${y - 62} ${CONTENT_W} 68 re S`)

  drawText('F2', 8.5, MARGIN_X + 14, y - 14, 'HOME CONFIGURATION & PREFERENCES', [0.643, 0.486, 0.349])
  drawText('F1', 10, MARGIN_X + 14, y - 31, `Home Layout: ${homeLabel}`)
  drawText('F1', 10, MARGIN_X + 250, y - 31, `Style Preference: ${styleLabel}`)
  drawText('F1', 9.5, MARGIN_X + 14, y - 48, `Explored Rooms: ${exploredRoomsLabel}`)

  y -= 86

  // Consultation Summary Narrative
  if (summaryText) {
    ensureSpace(64)
    drawText('F2', 9, MARGIN_X, y, 'DESIGN CONSULTATION SUMMARY', [0.408, 0.294, 0.220])
    y -= 16
    const lines = wrapText(summaryText, 88)
    for (const line of lines) {
      ensureSpace(16)
      drawText('F1', 9.5, MARGIN_X, y, line, [0.22, 0.2, 0.18])
      y -= 13.5
    }
    y -= 10
  }

  // Room-Wise Product Selections
  for (const group of groups) {
    ensureSpace(58)
    // Section header line
    cmds.push('0.894 0.835 0.761 rg')
    cmds.push(`${MARGIN_X} ${y - 18} ${CONTENT_W} 22 re f`)
    drawText('F2', 9.5, MARGIN_X + 10, y - 10, `${String(group.label || group.roomId).toUpperCase()}  (${group.entries.length} ${group.entries.length === 1 ? 'PIECE' : 'PIECES'})`, [0.161, 0.145, 0.122])
    drawText('F2', 9.5, PAGE_W - MARGIN_X - 118, y - 10, `Est. ${formatPdfCurrency(group.estimatedSubtotal)}`, [0.408, 0.294, 0.220])
    y -= 32

    // Column Header
    drawText('F2', 7.5, MARGIN_X + 8, y, 'PRODUCT & VARIANT', [0.45, 0.42, 0.38])
    drawText('F2', 7.5, MARGIN_X + 315, y, 'QTY', [0.45, 0.42, 0.38])
    drawText('F2', 7.5, MARGIN_X + 355, y, 'UNIT PRICE', [0.45, 0.42, 0.38])
    drawText('F2', 7.5, MARGIN_X + 432, y, 'EST. SUBTOTAL', [0.45, 0.42, 0.38])
    y -= 6
    cmds.push('0.85 0.82 0.78 RG 0.5 w')
    cmds.push(`${MARGIN_X} ${y} m ${PAGE_W - MARGIN_X} ${y} l S`)
    y -= 14

    for (const entry of group.entries) {
      ensureSpace(32)
      const detail = [entry.selectedColor, entry.selectedMaterial].filter(Boolean).join(' / ')
      drawText('F2', 9.2, MARGIN_X + 8, y, entry.name)
      drawText('F1', 9, MARGIN_X + 320, y, String(entry.quantity || 1))
      drawText('F1', 9, MARGIN_X + 355, y, entry.unitPrice !== null ? formatPdfCurrency(entry.unitPrice) : 'N/A')
      drawText('F1', 9, MARGIN_X + 432, y, entry.lineTotal !== null ? formatPdfCurrency(entry.lineTotal) : 'Unavailable')
      if (detail || entry.statusNote) {
        y -= 11
        drawText(
          'F1',
          7.8,
          MARGIN_X + 8,
          y,
          [detail, entry.statusNote].filter(Boolean).join('  |  '),
          [0.45, 0.38, 0.32],
        )
      }
      y -= 14
    }
    y -= 10
  }

  // Unavailable Items Note (if any)
  if (unavailableItems.length > 0) {
    ensureSpace(36)
    drawText('F2', 8.5, MARGIN_X, y, 'ITEMS REQUIRING ATTENTION', [0.408, 0.294, 0.220])
    y -= 13
    for (const u of unavailableItems) {
      ensureSpace(14)
      drawText('F1', 8.5, MARGIN_X + 8, y, `- ${u.name || u.productId}: ${u.reason}`, [0.408, 0.294, 0.220])
      y -= 12
    }
    y -= 8
  }

  // Estimated Total Box
  ensureSpace(78)
  cmds.push('0.957 0.937 0.902 rg')
  cmds.push(`${MARGIN_X} ${y - 44} ${CONTENT_W} 46 re f`)
  cmds.push('0.643 0.486 0.349 RG 1 w')
  cmds.push(`${MARGIN_X} ${y - 44} ${CONTENT_W} 46 re S`)
  drawText('F2', 10, MARGIN_X + 16, y - 18, 'ESTIMATED FURNITURE TOTAL', [0.161, 0.145, 0.122])
  drawText('F3', 16, PAGE_W - MARGIN_X - 140, y - 20, formatPdfCurrency(estimatedTotal), [0.408, 0.294, 0.220])
  drawText('F1', 7.8, MARGIN_X + 16, y - 34, 'Excludes shipping, applicable taxes, and promotional coupons validated at checkout.', [0.45, 0.42, 0.38])
  y -= 62

  // Disclaimer Footer
  const disclaimer =
    'DISCLAIMER: This document is a design and product selection summary prepared during your AUREVA virtual home visit. ' +
    'It is NOT a confirmed order, invoice, or final quotation. Final prices, stock availability, offers, taxes, and delivery ' +
    'charges are validated exclusively by the AUREVA backend during Cart and Checkout. Designed for the way you live.'
  for (const line of wrapText(disclaimer, 94)) {
    ensureSpace(12)
    drawText('F1', 7.6, MARGIN_X, y, line, [0.48, 0.44, 0.4])
    y -= 10.5
  }

  flushPage()
  return buildPdfFromStreams(pageStreams)
}
