# AUREVA Production Deployment Guide (Render + Vercel)

Exact deployment steps for launching **AUREVA – Furniture & Living** including **AI Room Studio** (`/ai-room-visualizer`).

---

## 1. Prerequisites

- Push `D:\AUREVA` to a private GitHub repository (`git init`, verify `.env` files are ignored via `.gitignore`, commit & push).
- Existing **MongoDB Atlas** cluster (production database) — existing users, products, and orders stay untouched.
- Existing **Cloudinary** account — folders used automatically:
  - `aureva/room-visualizations/original`
  - `aureva/room-visualizations/generated`
  - `aureva/products` *(never modified by visualization cleanup)*
- Active **OpenAI API** account with billing/credits (separate from ChatGPT subscriptions) and an active GPT Image model ID from the OpenAI Dashboard.

> Keep Razorpay in Test Mode (`rzp_test_...`) until you explicitly decide to cut over payments to Live Mode.

---

## 2. Backend Deployment (Render / Node.js Hosting)

A ready-to-use Blueprint is provided at `backend/render.yaml`.

- **Root Directory:** `backend`
- **Build Command:** `npm ci --omit=dev`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health/ready` *(verifies live MongoDB connectivity)*

Configure these environment variables in your hosting dashboard (never commit them):

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=<your-mongodb-atlas-uri>
JWT_SECRET=<strong-random-secret-min-32-chars>
JWT_EXPIRES_IN=7d
AUTH_COOKIE_NAME=aureva_token
FRONTEND_URL=https://YOUR-FRONTEND-DOMAIN
CLIENT_URL=https://YOUR-FRONTEND-DOMAIN

CLOUDINARY_CLOUD_NAME=<your-cloud-name>
CLOUDINARY_API_KEY=<your-cloudinary-key>
CLOUDINARY_API_SECRET=<your-cloudinary-secret>

SMTP_HOST=<smtp-host>
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=<smtp-user>
SMTP_PASS=<smtp-app-password>
EMAIL_FROM=<sender-address>
CONTACT_NOTIFICATION_EMAIL=<admin-inbox>

RAZORPAY_KEY_ID=<keep-test-key-until-approved>
RAZORPAY_KEY_SECRET=<keep-test-secret-until-approved>
RAZORPAY_WEBHOOK_SECRET=<optional-webhook-secret>

# Start conservative to control spend:
AI_PROVIDER=mock
# Switch to openai ONLY after setting key & active model below:
# AI_PROVIDER=openai
OPENAI_API_KEY=<your-openai-api-key>
OPENAI_IMAGE_MODEL=<active-gpt-image-model>
OPENAI_IMAGE_QUALITY=medium
OPENAI_OUTPUT_FORMAT=png
OPENAI_IMAGE_SIZE=auto
AI_MAX_REFERENCE_IMAGES=15
AI_REQUEST_TIMEOUT_MS=120000
AI_MAX_GENERATIONS_PER_DAY=5
```

> **Security Note:** Do not set `FRONTEND_URL=*`. Production Express enables `trust proxy` (`1`) and `HttpOnly; Secure; SameSite=None` cookies automatically when `NODE_ENV=production`.

---

## 3. Frontend Deployment (Vercel / Netlify)

SPA rewrite and security header configs are already included:
- `Frontend/vercel.json` (Vercel)
- `Frontend/public/_redirects` (Netlify / Cloudflare Pages)

Settings:
- **Root Directory:** `Frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:**
  ```env
  VITE_API_BASE_URL=https://YOUR-BACKEND-DOMAIN/api
  ```

Do **not** add any backend secrets (`OPENAI_API_KEY`, `CLOUDINARY_API_SECRET`, `JWT_SECRET`, `MONGODB_URI`, etc.) to Frontend env vars.

---

## 4. MongoDB Atlas Production Checklist

1. Restrict Network Access IP allowlist to your backend hosting provider's outbound IPs (or VPC peering).
2. Confirm database indexes exist (created automatically on first use via Mongoose `createIndexes()`; verified locally for `RoomVisualization`).
3. Do not run `syncIndexes` or drop collections on live data.

---

## 5. Production Smoke Test Checklist (After Live URLs Are Up)

1. `GET https://YOUR-BACKEND-DOMAIN/api/health/ready` returns `200` with `database: "connected"`.
2. Open `https://YOUR-FRONTEND-DOMAIN/` — homepage, shop, product detail, cart, wishlist, login/signup load with zero console errors.
3. Directly open & refresh `https://YOUR-FRONTEND-DOMAIN/ai-room-visualizer` (verify SPA rewrite works).
4. Log in with a test account → upload a real room photo → mark placement areas → select active AUREVA products → save design.
5. Refresh the page → reopen the saved design via `?design=<ID>` / My Saved Designs.
6. Confirm `AI_PROVIDER=openai` generates a real preview saved in Cloudinary (`aureva/room-visualizations/generated/`) and MongoDB (`generatedVersions[]`).
7. Download the generated image, run a second generation, toggle favourite, delete one version.
8. Log out, log in as a second test account, and confirm cross-user access to the first design URL returns `404` / unavailable.

---

## 6. Monitoring Signals

Structured JSON logs are emitted to stdout/stderr (no API keys, tokens, emails, or image contents):
- `scope: "ai_room_visualizer"` → `generation_completed`, `generation_failed`, `generation_daily_cap_reached`
- `scope: "room_image_upload"` → `upload_succeeded`, `upload_rolled_back`
- `event: "server_error"` → sanitized 5xx errors in production
