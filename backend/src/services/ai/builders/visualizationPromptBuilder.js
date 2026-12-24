const ROOM_TYPE_LABELS = {
  'living-room': 'living room',
  bedroom: 'bedroom',
  'dining-room': 'dining room',
  workspace: 'home workspace',
  other: 'interior room',
}

/**
 * Dynamically builds a clean, structured prompt for photorealistic furniture
 * visualization. Never includes PII, user emails, phone numbers, or prices.
 */
export function buildVisualizationPrompt({
  roomType,
  interiorStyle = '',
  colorPreference = '',
  placementInstructions = '',
  furnitureReferences = [],
  placementAreas = [],
}) {
  const roomLabel = ROOM_TYPE_LABELS[roomType] || 'interior room'
  const areaById = new Map(placementAreas.map((a) => [a.areaId, a]))

  const furnitureLines = furnitureReferences.map((item, idx) => {
    const details = [item.selectedColor, item.selectedMaterial]
      .filter(Boolean)
      .join(', ')
    const area = item.assignedPlacementAreaId
      ? areaById.get(item.assignedPlacementAreaId)
      : null
    const hasRectBounds =
      area?.selectionType === 'rectangle' &&
      area.coordinates &&
      Number.isFinite(Number(area.coordinates.x)) &&
      Number.isFinite(Number(area.coordinates.y)) &&
      Number.isFinite(Number(area.coordinates.width)) &&
      Number.isFinite(Number(area.coordinates.height)) &&
      Number(area.coordinates.width) > 0 &&
      Number(area.coordinates.height) > 0
    const areaClause = area
      ? ` in the marked "${area.areaName}" (${area.selectionType}${hasRectBounds ? ` around ${Math.round(Number(area.coordinates.x))}%-${Math.round(Number(area.coordinates.x) + Number(area.coordinates.width))}% horizontally and ${Math.round(Number(area.coordinates.y))}%-${Math.round(Number(area.coordinates.y) + Number(area.coordinates.height))}% vertically` : ''}) area${area.placementInstructions ? ` (${area.placementInstructions})` : ''}`
      : ' positioned naturally within the room layout'
    const visualNote =
      !item.referenceImageUrl && item.visualDescription
        ? ` Design details: ${String(item.visualDescription).slice(0, 140)}.`
        : ''
    const refNote = item.referenceImageUrl
      ? ' Maintain its overall silhouette, proportions, material finish, and color tone from its supplied reference image.'
      : ' Render it with realistic luxury minimal craftsmanship matching the listed material and color.'
    return `${idx + 1}. Place the AUREVA ${item.name}${details ? ` in ${details}` : ''}${item.quantity > 1 ? ` (quantity: ${item.quantity})` : ''}${areaClause}.${visualNote}${refNote}`
  })

  const styleLine = interiorStyle
    ? `Target interior design style: ${interiorStyle}.`
    : ''
  const colorLine = colorPreference
    ? `Preferred color harmony: ${colorPreference}.`
    : ''
  const userNote = placementInstructions.trim()
    ? `Additional placement guidance: ${placementInstructions.trim()}`
    : ''

  const prompt = [
    `Edit the provided ${roomLabel} photograph (first input image) to add only the selected AUREVA furniture pieces referenced in the subsequent product images.`,
    ...furnitureLines,
    styleLine,
    colorLine,
    userNote,
    'Preserve the existing room structure and architecture: walls, wall positions, windows, doors, ceiling, flooring, existing untouched furniture, natural lighting direction, and camera perspective.',
    'Ensure realistic floor contact, soft ambient contact shadows matching existing light sources, accurate perspective, and harmonious real-world scale.',
  ]
    .filter(Boolean)
    .join('\n')

  return {
    prompt,
    metadata: {
      roomType: roomLabel,
      interiorStyle: interiorStyle || '',
      colorPreference: colorPreference || '',
      furnitureCount: furnitureReferences.length,
      placementAreaCount: placementAreas.length,
    },
  }
}
