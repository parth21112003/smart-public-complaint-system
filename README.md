# PS-CRM — Citizen Complaint Portal

**Public Service Complaint Management System — Citizen Interface**

A production-quality, modular React frontend for submitting and tracking civic complaints.

---

## Project Structure

```
ps-crm/
├── index.html                        # HTML entry point
├── vite.config.js                    # Vite + path aliases
├── package.json
│
└── src/
    ├── main.jsx                      # React DOM mount
    ├── App.jsx                       # Root component + view router
    │
    ├── config/
    │   └── api.js                    # ← EDIT THIS to connect your backend
    │
    ├── constants/
    │   └── index.js                  # Categories, status colours, status order
    │
    ├── utils/
    │   ├── validators.js             # Pure validation functions (unit-testable)
    │   └── helpers.js                # formatDate, formatFileSize, copyToClipboard
    │
    ├── services/
    │   └── api.js                    # All fetch() calls — submitComplaint, trackComplaint
    │
    ├── hooks/
    │   ├── useComplaintForm.js       # Form state, validation, submission logic
    │   └── useTrackComplaint.js      # Track search state + API call
    │
    ├── styles/
    │   └── global.css                # Design tokens, resets, typography, buttons, forms
    │
    ├── components/
    │   ├── layout/
    │   │   ├── Navbar.jsx / .css     # Sticky top navigation
    │   │   └── Footer.jsx / .css     # Page footer
    │   │
    │   ├── ui/
    │   │   ├── FileUpload.jsx / .css # Drag-and-drop photo/video upload
    │   │   └── LocationPicker.jsx / .css  # Manual address OR GPS toggle
    │   │
    │   ├── complaint/
    │   │   └── ComplaintForm.jsx / .css   # Submission form (pure UI)
    │   │
    │   └── tracking/
    │       └── StatusTimeline.jsx / .css  # Resolution progress bar
    │
    └── pages/
        ├── Home.jsx / .css           # Landing page with CTAs
        ├── SubmitComplaint.jsx       # Form page wrapper
        ├── SuccessPage.jsx / .css    # Post-submission confirmation
        └── TrackComplaint.jsx / .css # Complaint lookup by ID
```

---

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:3000)
npm run dev

# Production build
npm run build
```

---

## Connecting to Your Backend

All API configuration lives in **one file**:

```
src/config/api.js
```

Change these two values:

```js
BASE_API_URL: "https://your-backend.example.com",   // ← your server URL
USE_MOCK_API: false,                                  // ← disable mock responses
```

That's it. No other changes needed.

---

## API Contract

### Submit Complaint
```
POST /api/complaints
Content-Type: multipart/form-data

Fields:
  name         string   (required)
  phone        string   (required unless anonymous=true)
  location     string   (required)
  lat          number   (optional, when GPS used)
  lng          number   (optional, when GPS used)
  category     string   (required)
  description  string   (required)
  anonymous    boolean
  photo        File     (optional, jpg/jpeg/png, ≤5 MB)
  video        File     (optional, mp4, ≤20 MB)

Response:
  { status, complaint_id, message }
```

### Track Complaint
```
GET /api/complaints/:complaint_id

Response:
  { complaint_id, status, department, assigned_officer, last_update, created_at }
```

---

## Key Design Decisions

| Concern | Decision | Why |
|---|---|---|
| Routing | View-state (no library) | Zero dependencies; swap to React Router v6 in Phase 2 |
| API layer | Centralised `services/api.js` | Single place to mock / swap endpoints |
| Logic vs UI | Custom hooks separate from JSX | Components stay testable and readable |
| Validation | Pure functions in `utils/validators.js` | Easily unit-tested without React |
| Styling | CSS files co-located with components | Scoped, portable, no build-time dependencies |
| Config | Single `config/api.js` | Backend team only touches one file |

---

## Validation Rules

| Field | Rule |
|---|---|
| Name | Minimum 3 characters |
| Phone | Exactly 10 digits (skipped if anonymous) |
| Location | Non-empty |
| Category | Must be selected |
| Description | Minimum 10 characters |
| Photo | JPG/JPEG/PNG, max 5 MB |
| Video | MP4, max 20 MB |

---

## Phase 2 Upgrade Path

- Replace view-state router → **React Router v6**
- Add authentication → wrap pages in `<PrivateRoute>`
- Add state management → **Zustand** or **React Query** for caching
- Add i18n → **react-i18next** (Tamil, Hindi support)
- Add map picker → **Leaflet** or **Google Maps** in `LocationPicker`
- Add voice input → Web Speech API in a new `VoiceInput` component
