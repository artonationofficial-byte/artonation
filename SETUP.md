# Setup / Required Dependencies (Windows)

This project is a **Vite + React** website.

## Prerequisites (must install)

- **Node.js 20.x (LTS)** (includes **npm**)
  - The project declares `node: 20.x` in `package.json`.
  - Download the Windows **x64 `.msi`** from [Node.js downloads](https://nodejs.org/en/download).
  - During install, keep **“Add to PATH”** enabled (default).
  - After installing: **close all PowerShell/CMD windows and reopen** so PATH refreshes.

### Verify Node + npm

Run:

```powershell
node -v
npm -v
```

You should see something like `v20.x.x` and an npm version.

## App dependencies (installed via npm)

From this folder (where `package.json` is):

```powershell
npm install
```

## Environment variables (required for integrations)

Vite only exposes variables to the browser if they are prefixed with `VITE_`. **Do not** hard-code secrets in the codebase.

- Create a file named `.env.local` in the project root and add (replace values in angle brackets):

```env
# Google Gemini (existing chatbot)
VITE_GEMINI_API_KEY=<your_gemini_key>

# Firebase
VITE_FIREBASE_API_KEY=<your_firebase_api_key>
VITE_FIREBASE_AUTH_DOMAIN=<your_project_id>.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=<your_project_id>
VITE_FIREBASE_STORAGE_BUCKET=<your_project_id>.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=<your_sender_id>
VITE_FIREBASE_APP_ID=<your_app_id>

# Tawk.to live chat
VITE_TAWK_PROPERTY_ID=<your_tawk_property_id>
VITE_TAWK_WIDGET_ID=<your_tawk_widget_id>

# EmailJS (referral notifications)
VITE_EMAILJS_SERVICE_ID=<your_emailjs_service_id>
VITE_EMAILJS_TEMPLATE_ID_REFERRAL=<your_emailjs_template_id>
VITE_EMAILJS_PUBLIC_KEY=<your_emailjs_public_key>
```

> Keep `.env.local` out of version control. Vercel should be configured with the same keys using its **Environment Variables** settings.

## Run the website (dev server)

```powershell
npm run dev
```

- Vite is configured to run on **port 3000**, so open: `http://localhost:3000/`

## Firebase & Firestore configuration

1. Create a Firebase project and enable:
   - **Authentication → Email/Password**
   - **Firestore Database** (production mode)
2. Apply the Firestore rules from `SECURITY_CHECKLIST.md`.
3. Create collections:
   - `employees`: seed documents for team members and an official referral code:
     - `name`, `email`, `referralCode`, `type` (`'official' | 'employee'`).
   - `clients`: leave empty; entries will be written by the app.
   - `logs`: leave empty; entries will be appended by the app.

4. Set the Firebase keys from the Firebase console into `.env.local` using the `VITE_FIREBASE_*` variables described above.

## Troubleshooting

- **`'npm' is not recognized`**
  - Node isn’t installed, or PATH didn’t refresh.
  - Fix: reinstall Node 20 LTS and ensure “Add to PATH” is checked; then reopen PowerShell.
- **Port 3000 already in use**
  - Stop the other process using port 3000, then rerun `npm run dev`.

