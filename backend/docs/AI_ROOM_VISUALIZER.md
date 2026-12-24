# AUREVA AI Room Visualizer

Technical architecture, API reference, security controls, and operations guide for the **AUREVA – Furniture & Living** AI Room Studio.

---

## 1. Architecture Overview

The AI Room Visualizer lets authenticated customers upload a photo of their room, mark furniture placement areas, pick real AUREVA catalog items/variants, save designs to MongoDB, and generate photorealistic room previews through a provider-agnostic AI service (mock mode by default, OpenAI GPT Image `images.edit` when configured).

```text
Frontend (React + Vite)
  /ai-room-visualizer (ProtectedRoute)
    ├── Step 1: Room Upload & Preferences (RoomImageUploader / RoomDescriptionInput)
    ├── Step 2: Placement Selection (RoomAreaSelector: rectangle & polygon [0..100])
    ├── Step 3: Furniture Selection (live Product catalog + variant/color/area assignment)
    ├── Step 4: Preview, Compare & Versions (VisualizationResult / BeforeAfterComparison)
    └── My Saved Designs (paginated history, Cloudinary thumbnail transforms)
        │
        ▼ (HttpOnly JWT cookie, Axios via visualizerService.js)
Backend (Node.js + Express + MongoDB + Cloudinary + OpenAI)
  /api/visualizations/*
    ├── authMiddleware (requireAuth)
    ├── rateLimiter (roomImageUploadRateLimiter, visualizationGenerateRateLimiter)
    ├── uploadMiddleware (Multer memory storage + magic-byte validation)
    ├── visualizationService.js / roomImageService.js
    └── visualizationGenerationService.js
          ├── aiProviderFactory.js (mock | openai)
          ├── referenceImageBuilder.js (MongoDB Product source of truth)
          ├── placementMaskBuilder.js (normalized coordinates)
          ├── visualizationPromptBuilder.js (structured prompt, no PII/prices)
          ├── secureImageDownloader.js (SSRF-safe Cloudinary-only HTTPS fetch)
          └── openAIProvider.js (official openai SDK images.edit)
```

---

## 2. Frontend Workflow

1. **Authentication Gate:** `/ai-room-visualizer` uses `<ProtectedRoute />` and existing HttpOnly cookie auth.
2. **Draft Creation & Auto-Resume:** Uploading an image or saving preferences creates a MongoDB draft and sets `?design=<ID>` so page reloads reopen the exact saved design.
3. **4-Step Studio:**
   - **Step 1:** Upload JPG/PNG/WebP (≤ 5 MB), choose room type, interior style, color harmony, and optional instructions.
   - **Step 2:** Draw rectangle or polygon placement areas stored as normalized `[0..100]` percentages.
   - **Step 3:** Select active AUREVA products, variants, colors, materials, quantities, and assign placement areas.
   - **Step 4:** Review selections, generate a real preview (or view honest mock-mode notice), compare Before/After, download generated image, favourite/delete versions, or add available pieces to cart.
4. **Performance:** `MyDesignsSection` and `DesignVersionCard` apply `toCloudinaryThumbnailUrl()` (`w_640`/`w_560, c_limit, q_auto, f_auto`) and `loading="lazy"`.

---

## 3. MongoDB Model (`RoomVisualization`)

File: `backend/src/models/RoomVisualization.js`

- **Ownership & Metadata:** `user` (`ObjectId` → `User`), `title`, `roomType`, `interiorStyle`, `colorPreference`, `placementInstructions`, `status` (`draft | ready | queued | processing | completed | failed`).
- **Original Image:** `originalImageUrl`, `originalImagePublicId`, `imageWidth`, `imageHeight`, `imageFormat`, `imageSize` (Cloudinary references only; never binaries).
- **Placement Areas:** `areaId`, `areaName`, `furnitureType`, `selectionType` (`rectangle | polygon`), normalized `coordinates` (`x, y, width, height` or `points[]`), `placementInstructions`.
- **Selected Furniture:** `product` (`ObjectId` → `Product`), `productSlugSnapshot`, `selectedVariantId`, `selectedColor`, `selectedMaterial`, `assignedPlacementAreaId`, `quantity`.
- **Generated Versions:** `versionId`, `generatedImageUrl`, `generatedImagePublicId`, `provider`, `model`, `providerRequestId`, `status`, `promptMetadata`, `processingMetadata`, `usageMetadata`, `selectedProducts`, `isFavourite`, `createdAt`.
- **Reliability:** `activeGenerationStartedAt` (stale-lock recovery), `lastError` (`code`, `message`, `occurredAt`).
- **Indexes:** `{ user: 1, createdAt: -1 }`, `{ user: 1, status: 1, createdAt: -1 }`, `{ originalImagePublicId: 1 }`, `{ 'generatedVersions.generatedImagePublicId': 1 }`.

---

## 4. API Endpoints

All routes are mounted under `/api/visualizations` and strictly require authentication (`requireAuth`). Ownership (`user: req.authUserId`) is enforced on every query.

| Method | Path | Rate Limit | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/visualizations` | Global API | Paginated compact listing (`page`, `limit`, `status`, `search`, `sort`) |
| `POST` | `/api/visualizations` | Global API | Create draft design |
| `GET` | `/api/visualizations/:id` | Global API | Get full design with populated products & prompt metadata |
| `PATCH` | `/api/visualizations/:id` | Global API | Update title, room type, style, color, instructions |
| `DELETE` | `/api/visualizations/:id` | Global API | Delete design & safely clean up owned Cloudinary assets |
| `POST` | `/api/visualizations/:id/upload-room-image` | 20 / 15 min | Upload/replace original room image (`multipart/form-data`, field `image`) |
| `PATCH` | `/api/visualizations/:id/room-image` | Global API | Save validated trusted Cloudinary room image metadata |
| `DELETE` | `/api/visualizations/:id/room-image` | Global API | Remove original room image (keeps generated versions) |
| `PATCH` | `/api/visualizations/:id/placements` | Global API | Replace normalized `[0..100]` placement areas |
| `PATCH` | `/api/visualizations/:id/furniture` | Global API | Validate & save active product/variant selections |
| `POST` | `/api/visualizations/:id/generate` | 10 / 15 min | Run AI visualization generation pipeline |
| `PATCH` | `/api/visualizations/:id/versions/:versionId/favourite` | Global API | Toggle version favourite flag |
| `DELETE` | `/api/visualizations/:id/versions/:versionId` | Global API | Delete version & safely clean up owned Cloudinary asset |

---

## 5. Cloudinary Folder Structure

- Original room uploads: `aureva/room-visualizations/original`
- Generated AI previews: `aureva/room-visualizations/generated`
- Product catalog images: `aureva/products` *(never deleted by visualization cleanup)*

Cleanup (`deleteOwnedRoomVisualizationAsset`) enforces:
1. Public ID must match `aureva/room-visualizations/(original|generated)/*` (or legacy `aureva/visualizations/*`) with no traversal.
2. Public ID must not be referenced by any other `RoomVisualization` document.

---

## 6. OpenAI Configuration & Generation Lifecycle

Set `AI_PROVIDER=openai` only when valid API credentials and an active GPT Image model are configured.

1. Validate visualization ID, ownership, instruction length (≤ 1000), and original image metadata.
2. Build authoritative product references from MongoDB (reject inactive/missing products).
3. Build placement coordinates and structured prompt (zero PII, zero emails, zero prices).
4. If `AI_PROVIDER=mock`: return honest `available: false, isMock: true` response without mutating DB or creating fake versions.
5. Enforce 24-hour per-user generation cap via MongoDB `$unwind` + `$count` aggregation over `generatedVersions.createdAt`.
6. Acquire atomic processing lock via `RoomVisualization.findOneAndUpdate` (blocks concurrent duplicate paid calls; recovers stale locks past `max(5 min, requestTimeoutMs + 60s)`).
7. Download original room image + reference images via SSRF-safe `secureImageDownloader.js` (strict HTTPS `res.cloudinary.com/<cloudName>/image/upload/...`, `redirect: 'error'`, 15 s timeout, ≤ 5 MB, magic bytes).
8. Call `client.images.edit({ model, image: [...], prompt, n: 1, size, quality, output_format })` with `maxRetries: 0`.
9. Decode `b64_json`, verify image magic bytes, upload to `aureva/room-visualizations/generated`.
10. Persist new completed version in MongoDB and clear `activeGenerationStartedAt`.
11. On failure: pop unpersisted version entry, destroy any orphan Cloudinary upload, preserve prior completed versions and original room photo, save normalized safe `lastError`.

---

## 7. Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=
JWT_SECRET=
JWT_EXPIRES_IN=7d
AUTH_COOKIE_NAME=aureva_token
FRONTEND_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

AI_PROVIDER=mock
OPENAI_API_KEY=
OPENAI_IMAGE_MODEL=
OPENAI_IMAGE_QUALITY=medium
OPENAI_OUTPUT_FORMAT=png
OPENAI_IMAGE_SIZE=auto
AI_MAX_REFERENCE_IMAGES=15
AI_REQUEST_TIMEOUT_MS=120000
AI_MAX_GENERATIONS_PER_DAY=10
```

### Frontend (`Frontend/.env`)
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Never place `OPENAI_API_KEY`, `CLOUDINARY_API_SECRET`, `JWT_SECRET`, or database credentials in `Frontend/.env`.

---

## 8. Security Rules & Error Handling

- **Auth & Isolation:** HttpOnly cookies (`secure: true`, `sameSite: 'none'` in production; `sameSite: 'lax'` in dev), strict ownership checks return `404` on cross-user access.
- **Upload Validation:** JPEG/PNG/WebP only, ≤ 5 MB, MIME + magic-byte signature verification, fixed Cloudinary folder mapping, mutations blocked (`409`) while processing.
- **SSRF Protection:** Both `PATCH /:id/room-image` and generation downloads require HTTPS URLs strictly under `res.cloudinary.com/<CLOUDINARY_CLOUD_NAME>/image/upload/`.
- **Error Mapping:** Safe user-facing messages for `400`, `401`, `402` (quota exhausted), `404`, `409` (already processing), `429` (rate limit / daily cap), `502` (provider/storage), `504` (timeout). No stack traces or API keys leaked.

---

## 9. Local Setup & Testing

```powershell
# Backend
cd D:\AUREVA\backend
npm install
npm run dev      # starts API server on :5000
npm test         # runs Vitest suite (uses mocked OpenAI/Cloudinary — no paid calls)

# Frontend
cd D:\AUREVA\Frontend
npm install
npm run dev      # starts Vite on :5173
npm run build    # verifies production bundle
```

---

## 10. Known AI Limitations

- OpenAI GPT Image edits accept up to **16 total input images** (1 room photo + up to 15 product references). Requests above the limit fail explicitly with `400`.
- Placement zones are currently conveyed via normalized coordinate descriptions in the prompt; server-side PNG alpha-mask rasterization from polygon/rectangle coordinates is supported in `openAIProvider` (`maskBuffer`) but not yet rendered in the pipeline.
- Generated previews are visual inspirations only — exact physical dimensions, fit, textures, wood grain, colors, and shadows may vary from actual furniture.
- Specific `gpt-image-1.5` snapshot paths were deprecated on December 1, 2026; always verify and set an active GPT Image model in `OPENAI_IMAGE_MODEL`.
- Real OpenAI API billing/credits are required separately from any ChatGPT subscription.
