import mongoose from 'mongoose'

export const VISUALIZATION_ROOM_TYPES = Object.freeze([
  'living-room',
  'bedroom',
  'dining-room',
  'workspace',
  'other',
])

export const VISUALIZATION_STATUSES = Object.freeze([
  'draft',
  'ready',
  'queued',
  'processing',
  'completed',
  'failed',
])

export const SELECTION_TYPES = Object.freeze(['rectangle', 'polygon'])

const normalizedPointSchema = new mongoose.Schema(
  {
    x: { type: Number, required: true, min: 0, max: 100 },
    y: { type: Number, required: true, min: 0, max: 100 },
  },
  { _id: false },
)

const placementAreaSchema = new mongoose.Schema(
  {
    areaId: { type: String, required: true, trim: true, maxlength: 80 },
    areaName: { type: String, required: true, trim: true, maxlength: 80 },
    furnitureType: {
      type: String,
      trim: true,
      default: 'Not decided yet',
      maxlength: 80,
    },
    selectionType: {
      type: String,
      enum: SELECTION_TYPES,
      required: true,
    },
    coordinates: {
      // Rectangle fields (when selectionType === 'rectangle')
      x: { type: Number, min: 0, max: 100 },
      y: { type: Number, min: 0, max: 100 },
      width: { type: Number, min: 0, max: 100 },
      height: { type: Number, min: 0, max: 100 },
      // Polygon fields (when selectionType === 'polygon')
      points: { type: [normalizedPointSchema], default: undefined },
    },
    placementInstructions: {
      type: String,
      trim: true,
      default: '',
      maxlength: 300,
    },
  },
  { _id: false },
)

const selectedFurnitureSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    productSlugSnapshot: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
      maxlength: 180,
    },
    selectedVariantId: {
      type: String,
      trim: true,
      default: null,
    },
    selectedColor: {
      type: String,
      trim: true,
      default: '',
      maxlength: 80,
    },
    selectedMaterial: {
      type: String,
      trim: true,
      default: '',
      maxlength: 100,
    },
    assignedPlacementAreaId: {
      type: String,
      trim: true,
      default: null,
      maxlength: 80,
    },
    quantity: {
      type: Number,
      default: 1,
      min: 1,
      max: 20,
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be a whole number',
      },
    },
  },
  { _id: false },
)

const versionProductRefSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    selectedVariantId: { type: String, trim: true, default: null },
    selectedColor: { type: String, trim: true, default: '' },
    selectedMaterial: { type: String, trim: true, default: '' },
    assignedPlacementAreaId: { type: String, trim: true, default: null },
    quantity: { type: Number, default: 1, min: 1 },
  },
  { _id: false },
)

const generatedVersionSchema = new mongoose.Schema(
  {
    versionId: { type: String, required: true, trim: true, maxlength: 80 },
    generatedImageUrl: { type: String, required: true, trim: true },
    generatedImagePublicId: { type: String, trim: true, default: '' },
    provider: { type: String, required: true, trim: true, maxlength: 40 },
    model: { type: String, trim: true, default: '', maxlength: 80 },
    providerRequestId: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['queued', 'processing', 'completed', 'failed'],
      required: true,
      default: 'completed',
    },
    promptMetadata: {
      prompt: { type: String, trim: true, default: '', maxlength: 2000 },
      interiorStyle: { type: String, trim: true, default: '', maxlength: 80 },
      colorPreference: { type: String, trim: true, default: '', maxlength: 80 },
    },
    processingMetadata: {
      durationMs: { type: Number, min: 0, default: null },
      outputSize: { type: String, trim: true, default: '' },
      outputFormat: { type: String, trim: true, default: '' },
      referenceCount: { type: Number, min: 0, default: 0 },
    },
    usageMetadata: {
      inputTokens: { type: Number, min: 0, default: null },
      outputTokens: { type: Number, min: 0, default: null },
      totalTokens: { type: Number, min: 0, default: null },
    },
    selectedProducts: {
      type: [versionProductRefSchema],
      default: [],
    },
    isFavourite: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
)

const roomVisualizationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner user reference is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Design title is required'],
      trim: true,
      maxlength: [120, 'Design title cannot exceed 120 characters'],
      default: 'Untitled Room Design',
    },
    roomType: {
      type: String,
      enum: VISUALIZATION_ROOM_TYPES,
      required: [true, 'Room type is required'],
      default: 'living-room',
    },
    interiorStyle: {
      type: String,
      trim: true,
      default: '',
      maxlength: [80, 'Interior style cannot exceed 80 characters'],
    },
    colorPreference: {
      type: String,
      trim: true,
      default: '',
      maxlength: [80, 'Color preference cannot exceed 80 characters'],
    },
    placementInstructions: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Placement instructions cannot exceed 1000 characters'],
    },

    // Original room image metadata (Cloudinary references only — never binaries)
    originalImageUrl: { type: String, trim: true, default: '' },
    originalImagePublicId: { type: String, trim: true, default: '' },
    imageWidth: { type: Number, min: 0, default: null },
    imageHeight: { type: Number, min: 0, default: null },
    imageFormat: { type: String, trim: true, lowercase: true, default: '' },
    imageSize: { type: Number, min: 0, default: null },

    // Normalized [0..100] placement areas
    placementAreas: {
      type: [placementAreaSchema],
      default: [],
    },

    // References to actual AUREVA Product documents (no trusted client prices)
    selectedFurniture: {
      type: [selectedFurnitureSchema],
      default: [],
    },

    // Real generated versions only (never populated with fake placeholders)
    generatedVersions: {
      type: [generatedVersionSchema],
      default: [],
    },

    status: {
      type: String,
      enum: VISUALIZATION_STATUSES,
      default: 'draft',
      index: true,
    },

    // Safe non-sensitive error metadata
    lastError: {
      code: { type: String, trim: true, default: '' },
      message: { type: String, trim: true, default: '', maxlength: 300 },
      occurredAt: { type: Date, default: null },
    },

    activeGenerationStartedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v
        return ret
      },
    },
  },
)

// Indexes scoped for fast user history queries, filtering & sorting
roomVisualizationSchema.index({ user: 1, createdAt: -1 })
roomVisualizationSchema.index({ user: 1, status: 1, createdAt: -1 })
roomVisualizationSchema.index({ originalImagePublicId: 1 })
roomVisualizationSchema.index({ 'generatedVersions.generatedImagePublicId': 1 })

const RoomVisualization = mongoose.model(
  'RoomVisualization',
  roomVisualizationSchema,
)

export default RoomVisualization
