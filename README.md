# ABSS Dispatch Console

Live demo: https://abss-89120.web.app

Role-based delivery dispatch console built with React, TypeScript, Material UI, Redux Toolkit, Firebase Authentication, and DummyJSON. Admins assign parcels and manage the shipment table. Drivers reorder their stops, inspect parcel items, and mark deliveries done or failed.

## Routes

- `/login`: Firebase Email/Password sign-in with one-click demo fill buttons and role redirect.
- `/admin`: Dispatch Manager console with split drag-and-drop assignment (`@dnd-kit`), sticky-column Master Shipment Table, search, Status/Priority/City filters, inline edits, and cart modal.
- `/workspace`: Delivery Driver view with live KPI cards, drag-to-reorder stop list, expandable parcel manifests, `Deliver` action, and `Fail` dialog saving a reason note.

Logged-out visitors redirect to `/login`. Drivers visiting `/admin` redirect to `/workspace`.

## Stack

React, TypeScript, Vite, Material UI (`@mui/material`, `@mui/icons-material`), Redux Toolkit, React Router, Firebase Auth & Hosting, DummyJSON API, `@dnd-kit`, Vitest.

## Demo Accounts

These match `DEMO_ACCOUNTS` in `src/config/firebase.ts`:

| Role | Email | Password | Route |
| --- | --- | --- | --- |
| Admin (`admin`) | `admin@dispatch.demo` | `Password123!` | `/admin` |
| Driver (`user`) | `driver@dispatch.demo` | `Password123!` | `/workspace` |

## Local Setup

1. Install packages:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your Firebase Web App keys:
   ```bash
   cp .env.example .env
   ```
   PowerShell:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Run the app:
   ```bash
   npm run dev
   ```

## Environment Variables (`.env.example`)

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_FIREBASE_API_KEY` | Yes | Firebase Web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Yes | Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Yes | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Optional | Storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Optional | Messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Optional | Web App ID |

## Firebase Setup & Deploy

1. Set your project ID in `.firebaserc` (current: `abss-89120`).
2. Enable Email/Password Auth (`firebase.json` already enables `auth.providers.emailPassword`):
   ```bash
   firebase deploy --only auth
   ```
3. Add `admin@dispatch.demo` and `driver@dispatch.demo` (password `Password123!`) in Firebase Console under Authentication > Users.
4. Build and deploy to Firebase Hosting (`firebase.json` rewrites `**` to `/index.html` for SPA routes):
   ```bash
   npm run build
   firebase deploy --only hosting
   ```

## Scripts

- `npm run dev`: Start local dev server
- `npm test -- --run`: Run Vitest suite
- `npx tsc --noEmit`: Type-check project
- `npm run build`: Type-check and build `dist/`
