# PS-CRM Integration Guide

> **Member 2 (API Gateway) + Member 3 (Complaint Processing Service)**

---

## System Architecture

```
┌─────────────────────┐       POST /api/complaints        ┌────────────────────────┐
│   Member 1 Frontend │ ───────────────────────────────►  │   API Gateway          │
│   React / Vite      │                                    │   Node.js + Express    │
│   Port: 5173        │ ◄───────────────────────────────  │   Port: 4000           │
└─────────────────────┘       { success, complaint_id }   └──────────┬─────────────┘
                                                                      │
                                                    POST /process-complaint
                                                                      │
                                                                      ▼
                                                          ┌───────────────────────┐
                                                          │  Complaint Processing │
                                                          │  Service              │
                                                          │  Node.js + Express    │
                                                          │  Port: 5000           │
                                                          └──────────┬────────────┘
                                                                     │
                                                           AI Analysis via OpenRouter
                                                                     │
                                                                     ▼
                                                          ┌───────────────────────┐
                                                          │  OpenRouter API       │
                                                          │  (gpt-4o-mini /       │
                                                          │   gemini-pro-vision)  │
                                                          └───────────────────────┘
```

---

## Ports

| Service                      | Port  |
|------------------------------|-------|
| Member 1 Frontend (Vite)     | 5173  |
| API Gateway                  | 4000  |
| Complaint Processing Service | 5000  |

---

## Step 1 — How Member 1 Frontend Connects to the API Gateway

Member 1's frontend uses `src/config/api.js` and `src/services/api.js` to send complaints.

**To connect to the real backend:**

1. Open `src/config/api.js` in the frontend project.
2. Change these two lines:

```js
// Before (mock mode)
BASE_API_URL: "https://api.ps-crm.gov.in",
USE_MOCK_API: true,

// After (real backend)
BASE_API_URL: "http://localhost:4000",
USE_MOCK_API: false,
```

The frontend will now POST to: `http://localhost:4000/api/complaints`

**Request format (FormData / multipart):**

| Field         | Type   | Required | Notes                             |
|---------------|--------|----------|-----------------------------------|
| `name`        | string | ✅       | Citizen's full name               |
| `phone`       | string | ✅       | 7–15 digit phone number           |
| `location`    | string | ✅       | Area or address                   |
| `description` | string | ✅       | Min 10 characters                 |
| `category`    | string | ⬜       | One of the 5 categories or blank  |
| `photo`       | file   | ⬜       | JPEG/PNG max 5 MB                 |

---

## Step 2 — How the API Gateway Processes the Request

**Pipeline (in order):**

1. **Rate Limiter** — 100 requests per 15 minutes per IP. Returns `429` if exceeded.
2. **Optional Auth** — If `JWT_SECRET` is set, verifies Bearer token. Requests without a token are still allowed.
3. **Multer Upload** — Parses `multipart/form-data`, saves photo to `/tmp/uploads/`.
4. **Validation** — Checks required fields. Returns `422` with field errors if invalid.
5. **Controller** → calls `forward.service.js`
6. **Forward Service** — Converts photo to base64, POSTs JSON to `http://localhost:5000/process-complaint`.

---

## Step 3 — How the Complaint Processing Service Works

**Endpoint:** `POST /process-complaint`

**Pipeline:**

1. Generate unique `complaint_id` (format: `CMP-XXXXXX`)
2. Call `openrouter.client.js` with description + optional base64 image
3. AI returns `{ category, department, priority }` as JSON
4. If AI fails (timeout / no API key) → fall back to keyword-based rules
5. Assemble final structured complaint
6. Store in memory (replace with DB in production)
7. Return full complaint object

**Fallback logic** (when AI is unavailable):
- Category: keyword scan of description
- Department: mapped from category
- Priority: urgency keyword scan

---

## Step 4 — Expected API Responses

### Success Response (from API Gateway → to Frontend)

```json
{
  "success": true,
  "status": "success",
  "complaint_id": "CMP-102938",
  "message": "Complaint submitted successfully",
  "data": {
    "complaint_id": "CMP-102938",
    "name": "Ravi Kumar",
    "phone": "9876543210",
    "location": "Main Street, Ward 12",
    "description": "Water leaking from main pipe for 2 days",
    "image": null,
    "category": "Water",
    "department": "Water Supply Department",
    "priority": "High",
    "ai_used": true,
    "original_category": "Road",
    "status": "Received",
    "created_at": "2024-01-15T10:30:00.000Z"
  }
}
```

### Validation Error (422)

```json
{
  "success": false,
  "error": "Validation failed",
  "errors": [
    { "field": "phone", "message": "Phone must be a valid number (7–15 digits)." },
    { "field": "description", "message": "Description must be at least 10 characters." }
  ]
}
```

### Rate Limit Error (429)

```json
{
  "success": false,
  "error": "Too many requests. Please wait 15 minutes before trying again."
}
```

### Service Unavailable (502)

```json
{
  "success": false,
  "error": "Complaint processing service unavailable. Please try again."
}
```

---

## Step 5 — AI Behavior

The AI receives:
- The complaint description text
- The user's selected category (or null)
- An optional base64-encoded image

The AI will:
- **Correct a wrong category** (e.g. user selected "Road" but description is about water leak → AI changes to "Water")
- **Predict a missing category** (e.g. no category provided but description mentions garbage → AI selects "Garbage")
- **Assign priority** based on urgency language:
  - `High` — danger, health risk, days-long disruption
  - `Medium` — ongoing inconvenience
  - `Low` — minor cosmetic issue
- **Map to the correct department** automatically

---

## Running Locally

### Prerequisites
- Node.js 18+
- OpenRouter API key (https://openrouter.ai/keys)

### Start API Gateway (Member 2)

```bash
cd PS-CRM/api-gateway
cp .env.example .env
# Edit .env — set API_GATEWAY_PORT=4000
npm install
npm run dev
```

### Start Complaint Processing Service (Member 3)

```bash
cd PS-CRM/complaint-service
cp .env.example .env
# Edit .env — set OPENROUTER_API_KEY=your_key_here
npm install
npm run dev
```

### Open Test Interface

```
open PS-CRM/test-interface/index.html
```
(Or serve it with: `npx serve PS-CRM/test-interface`)

---

## Health Check Endpoints

| URL                                        | Expected Response          |
|--------------------------------------------|----------------------------|
| `GET http://localhost:4000/health`         | `{ success: true, service: "api-gateway" }` |
| `GET http://localhost:5000/health`         | `{ success: true, service: "complaint-service" }` |

---

## Environment Variables Reference

### API Gateway (`.env`)

| Variable                    | Default                   | Description                        |
|-----------------------------|---------------------------|------------------------------------|
| `API_GATEWAY_PORT`          | `4000`                    | Gateway listen port                |
| `COMPLAINT_SERVICE_URL`     | `http://localhost:5000`   | Complaint service base URL         |
| `JWT_SECRET`                | *(empty = auth disabled)* | Secret for JWT verification        |
| `ALLOWED_ORIGINS`           | `http://localhost:3000`   | Comma-separated CORS origins       |
| `RATE_LIMIT_WINDOW_MINUTES` | `15`                      | Rate limit window in minutes       |
| `RATE_LIMIT_MAX_REQUESTS`   | `100`                     | Max requests per window per IP     |

### Complaint Processing Service (`.env`)

| Variable                  | Default                  | Description                        |
|---------------------------|--------------------------|------------------------------------|
| `COMPLAINT_SERVICE_PORT`  | `5000`                   | Service listen port                |
| `OPENROUTER_API_KEY`      | *(required)*             | Your OpenRouter API key            |
| `OPENROUTER_TEXT_MODEL`   | `openai/gpt-4o-mini`     | Model for text-only complaints     |
| `OPENROUTER_VISION_MODEL` | `google/gemini-pro-vision`| Model for complaints with images  |
| `AI_TIMEOUT_MS`           | `20000`                  | AI request timeout in milliseconds |
