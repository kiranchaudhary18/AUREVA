import { useCallback, useMemo, useState } from 'react'

/**
 * Generates a stable deduplication key per (product, variant/color/material)
 * so the same variant cannot be added twice while different variants can coexist.
 */
export function buildFurnitureSelectionKey({
  productId,
  selectedVariantId = null,
  selectedColor = '',
  selectedMaterial = '',
}) {
  return [
    String(productId || '').trim(),
    String(selectedVariantId || '').trim(),
    String(selectedColor || '').trim().toLowerCase(),
    String(selectedMaterial || '').trim().toLowerCase(),
  ].join('::')
}

/**
 * Manages selected AUREVA furniture for the AI Room Visualizer.
 * Security rule: NEVER stores trusted product prices inside selection state.
 */
export function useFurnitureSelection() {
  const [selectedItems, setSelectedItems] = useState([])

  const addSelection = useCallback(
    ({
      product,
      selectedVariantId = null,
      selectedColor = '',
      selectedMaterial = '',
      placementAreaId = null,
      quantity = 1,
    }) => {
      if (!product || product.inStock === false) {
        return { ok: false, reason: 'out_of_stock' }
      }

      const productId = String(product.mongoId || product.id || '').trim()
      const productSlug = String(product.slug || product.id || '').trim()
      if (!productId) {
        return { ok: false, reason: 'invalid_product' }
      }

      const defaultColor =
        selectedColor || product.colorOptions?.[0]?.name || ''
      const defaultMaterial =
        selectedMaterial || product.material || ''
      const referenceImageUrl = product.image || product.images?.[0] || ''

      const selectionKey = buildFurnitureSelectionKey({
        productId,
        selectedVariantId,
        selectedColor: defaultColor,
        selectedMaterial: defaultMaterial,
      })

      let added = false
      setSelectedItems((prev) => {
        if (prev.some((item) => item.selectionKey === selectionKey)) {
          return prev
        }
        added = true
        return [
          ...prev,
          {
            selectionKey,
            productId,
            productSlug,
            selectedVariantId: selectedVariantId || null,
            selectedColor: defaultColor,
            selectedMaterial: defaultMaterial,
            placementAreaId: placementAreaId || null,
            quantity: Math.max(1, Number(quantity) || 1),
            referenceImageUrl,
            // Display-only UI labels (NOT sent as trusted backend fields)
            name: product.name,
            category: product.category || 'Furniture',
            inStock: product.inStock !== false,
            _productRef: product,
          },
        ]
      })

      return added
        ? { ok: true, selectionKey }
        : { ok: false, reason: 'duplicate', selectionKey }
    },
    [],
  )

  const removeSelection = useCallback((selectionKey) => {
    setSelectedItems((prev) =>
      prev.filter((item) => item.selectionKey !== selectionKey),
    )
  }, [])

  const assignPlacementArea = useCallback((selectionKey, placementAreaId) => {
    setSelectedItems((prev) =>
      prev.map((item) =>
        item.selectionKey === selectionKey
          ? { ...item, placementAreaId: placementAreaId || null }
          : item,
      ),
    )
  }, [])

  const updateQuantity = useCallback((selectionKey, quantity) => {
    const nextQty = Math.max(1, Math.min(20, Number(quantity) || 1))
    setSelectedItems((prev) =>
      prev.map((item) =>
        item.selectionKey === selectionKey
          ? { ...item, quantity: nextQty }
          : item,
      ),
    )
  }, [])

  const clearSelections = useCallback(() => {
    setSelectedItems([])
  }, [])

  const pruneRemovedPlacementAreas = useCallback((validAreaIds) => {
    const validSet = new Set(validAreaIds)
    setSelectedItems((prev) =>
      prev.map((item) =>
        item.placementAreaId && !validSet.has(item.placementAreaId)
          ? { ...item, placementAreaId: null }
          : item,
      ),
    )
  }, [])

  const isProductSelected = useCallback(
    (product) => {
      const pid = String(product?.mongoId || product?.id || '').trim()
      return selectedItems.some(
        (item) => item.productId === pid || item.productSlug === product?.slug,
      )
    },
    [selectedItems],
  )

  const isVariantSelected = useCallback(
    ({ product, selectedVariantId = null, selectedColor = '', selectedMaterial = '' }) => {
      const pid = String(product?.mongoId || product?.id || '').trim()
      const key = buildFurnitureSelectionKey({
        productId: pid,
        selectedVariantId,
        selectedColor: selectedColor || product?.colorOptions?.[0]?.name || '',
        selectedMaterial: selectedMaterial || product?.material || '',
      })
      return selectedItems.some((item) => item.selectionKey === key)
    },
    [selectedItems],
  )

  const hydrateFromBackend = useCallback((backendFurniture = []) => {
    if (!Array.isArray(backendFurniture)) {
      setSelectedItems([])
      return
    }
    const hydrated = backendFurniture.map((entry) => {
      const prod = entry.product || {}
      const productId = String(entry.productId || prod.id || '').trim()
      const selectedVariantId = entry.selectedVariantId || null
      const selectedColor = entry.selectedColor || ''
      const selectedMaterial = entry.selectedMaterial || prod.material || ''
      const selectionKey = buildFurnitureSelectionKey({
        productId,
        selectedVariantId,
        selectedColor,
        selectedMaterial,
      })

      return {
        selectionKey,
        productId,
        productSlug: entry.productSlug || prod.slug || '',
        selectedVariantId,
        selectedColor,
        selectedMaterial,
        placementAreaId: entry.assignedPlacementAreaId || null,
        quantity: Math.max(1, Number(entry.quantity || 1)),
        referenceImageUrl: prod.thumbnail || '',
        name: prod.name || 'Product unavailable',
        category: prod.material || 'Furniture',
        inStock: prod.inStock !== false && prod.isActive !== false,
        isUnavailable: prod.isActive === false || prod.inStock === false,
        _productRef:
          prod.isActive !== false
            ? {
                id: prod.slug || productId,
                mongoId: productId,
                slug: prod.slug || '',
                name: prod.name,
                image: prod.thumbnail || '',
                price: Number(prod.price || 0),
                inStock: prod.inStock !== false,
                material: prod.material || '',
                _fromApi: true,
              }
            : null,
      }
    })
    setSelectedItems(hydrated)
  }, [])

  const toBackendSelections = useMemo(
    () =>
      selectedItems.map((item) => ({
        productId: item.productId,
        productSlug: item.productSlug,
        selectedVariantId: item.selectedVariantId || null,
        selectedColor: item.selectedColor || '',
        selectedMaterial: item.selectedMaterial || '',
        placementAreaId: item.placementAreaId || null,
        quantity: item.quantity || 1,
        referenceImageUrl: item.referenceImageUrl || '',
      })),
    [selectedItems],
  )

  const toApiFurniturePayload = useMemo(
    () =>
      selectedItems.map((item) => ({
        productId: item.productId,
        selectedVariantId: item.selectedVariantId || null,
        selectedColor: item.selectedColor || '',
        selectedMaterial: item.selectedMaterial || '',
        assignedPlacementAreaId: item.placementAreaId || null,
        quantity: Math.max(1, Number(item.quantity) || 1),
      })),
    [selectedItems],
  )

  return {
    selectedItems,
    totalCount: selectedItems.length,
    addSelection,
    removeSelection,
    assignPlacementArea,
    updateQuantity,
    clearSelections,
    pruneRemovedPlacementAreas,
    hydrateFromBackend,
    isProductSelected,
    isVariantSelected,
    toBackendSelections,
    toApiFurniturePayload,
  }
}
