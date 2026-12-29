# ABSS Dispatch Console

A role-based logistics dispatch console built with React, TypeScript, Material UI, Redux Toolkit, and Firebase Authentication. Dispatchers assign and monitor shipments from a split dispatch board and master registry table, while drivers manage their assigned delivery route, reorder stops via drag-and-drop, inspect parcel manifests, and record delivery outcomes.

## Architecture & Routes

The application uses a strict 3-route architecture enforced by `RouteGuard`:

| Route | Access | Purpose |
| --- | --- | --- |
| `/login` | Public | Email/password sign-in via Firebase Authentication with automatic role-based redirect. |
| `/workspace` | Driver (`user`) | Driver Workspace featuring route KPI cards, a drag-and-drop sortable stop list (`@dnd-kit`), expandable parcel manifests, delivery status actions, and a failure note dialog. |
| `/admin` | Admin (`admin`) | Admin Dispatch Console featuring a split Dispatch Board (Unassigned Shipments Pool & Active Driver Queue with drag-and-drop/quick-assign) and a Master Shipment Table with search, Status/Priority/City filters, inline Priority/Status editing, and manifest inspection. |

Any unmatched route (`*`) redirects unauthenticated users to `/login` and authenticated users to their role's home route (`/admin` or `/workspace`).

## Tech Stack

- **Framework & Language:** React, TypeScript, Vite
- **UI Components:** Material UI (`@mui/material`, `@mui/icons-material`)
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`, `react-redux`)
- **Routing:** React Router (`react-router-dom`)
- **Authentication:** Firebase Authentication (`firebase`)
- **Shipment Data Seeding:** DummyJSON REST API
- **Drag and Drop:** `@dnd-kit` (`@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`)
- **Testing:** Vitest, Testing Library

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a local environment file from the template:
   ```bash
   cp .env.example .env
   ```
   On Windows PowerShell:
   ```powershell
   Copy-Item .env.example .env
   ```

3. Fill in the Firebase configuration values in `.env` (see [Environment Variables](#environment-variables) and [Firebase Authentication Setup](#firebase-authentication-setup) below).

4. Start the development server:
   ```bash
   npm run dev
   ```

## Environment Variables

Configure these keys in `.env` (matching `.env.example`):

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_FIREBASE_API_KEY` | Yes | Firebase Web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Yes | Firebase Auth domain (e.g. `<project-id>.firebaseapp.com`) |
| `VITE_FIREBASE_PROJECT_ID` | Yes | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Optional | Firebase Storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Optional | Firebase Cloud Messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Optional | Firebase Web App ID |

## Firebase Authentication Setup

1. Open the [Firebase Console](https://console.firebase.google.com/) and create or select a project.
2. Register a **Web App** under **Project Settings -> General -> Your apps** and copy the SDK config values into `.env`.
3. In the left sidebar, open **Build -> Authentication -> Get started**.
4. Go to the **Sign-in method** tab, select **Email/Password**, enable it, and click **Save**.
5. Go to the **Users** tab and click **Add user** to create the two demo accounts listed below.

## Demo Test Accounts

These credentials match `DEMO_ACCOUNTS` in `src/config/firebase.ts`:

| Role | Email | Password | Default Route |
| --- | --- | --- | --- |
| Admin (`admin`) | `admin@dispatch.demo` | `Password123!` | `/admin` |
| Driver (`user`) | `driver@dispatch.demo` | `Password123!` | `/workspace` |

Role resolution is handled by `getRoleForEmail` in `src/config/firebase.ts`: `admin@dispatch.demo` maps to `admin`, and all other emails map to `user`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm test -- --run` | Run the Vitest test suite once |
| `npx tsc --noEmit` | Run TypeScript type checking without emitting files |
| `npm run build` | Type-check and build the production bundle in `dist/` |

## Deployment

Because the app uses client-side routing (`/login`, `/workspace`, `/admin`), configure your host with an SPA rewrite rule so direct navigation and page refreshes resolve to `/index.html`.

Set all `VITE_FIREBASE_*` environment variables in your hosting provider's dashboard before building.

### Vercel

1. Import the repository in Vercel (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
2. Add a `vercel.json` in the project root:
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```

### Netlify

1. Connect the repository in Netlify (`Build command: npm run build`, `Publish directory: dist`).
2. Add `public/_redirects`:
   ```text
   /* /index.html 200
   ```
   Or add a `netlify.toml` in the project root:
   ```toml
   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```

### Firebase Hosting

1. Run `npm run build`.
2. Configure `firebase.json` with a catch-all rewrite to `/index.html`:
   ```json
   {
     "hosting": {
       "public": "dist",
       "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
       "rewrites": [
         { "source": "**", "destination": "/index.html" }
       ]
     }
   }
   ```
3. Deploy with `firebase deploy --only hosting`.
