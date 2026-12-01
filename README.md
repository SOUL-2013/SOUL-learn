# SOUL Learn

**Where Learning Meets Innovation.**  
Built by **SOUL — Soumadip Orbit Universal Labs**

SOUL Learn is a full-stack digital school education ecosystem built for Indian school students across **Classes 1–12** supporting **WBBSE**, **CBSE**, and **ICSE**, alongside dedicated portals for **Teachers**, **Parents/Guardians**, and **Platform Administrators**.

---

## Core Architecture

- **Frontend**: React 19, TypeScript, React Router, Tailwind CSS v4, Lucide Icons, Light & Midnight Navy Dark themes
- **Backend & Database**: Firebase Authentication (Google + Email/Password) & Cloud Firestore with strict role-based security rules (`firestore.rules`)
- **AI Tutor Proxy**: Server-side Gemini API integration (`server/aiTutorService.ts` + Vercel serverless `api/ai/tutor.ts`) supporting English, Bengali, and Hindi explanations
- **Sandboxed Coding Lab**: Isolated `iframe sandbox="allow-scripts"` live HTML/CSS/JavaScript workspace

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables (copy `.env.example` to `.env`):
   ```env
   GEMINI_API_KEY="your_gemini_api_key"
   APP_URL="http://localhost:3000"
   ```

3. Run the development server (Express + Vite on port `3000`):
   ```bash
   npm run dev
   ```

4. Run unit tests & security rules validation:
   ```bash
   npm test
   npx tsx --test firestore.rules.test.ts
   npx eslint firestore.rules
   ```

---

## Firebase Configuration

- **Firestore Rules**: Defined in `firestore.rules` and validated via `eslint.config.mjs` (`@firebase/eslint-plugin-security-rules`) and `firestore.rules.test.ts`.
- **Storage Rules**: Defined in `storage.rules`.
- **Email/Password Sign-In**: Google Sign-In works immediately. To use Email/Password registration and login, ensure the **Email/Password** provider is enabled inside **Firebase Console → Authentication → Sign-in method**.
- **Authorized Domains**: Add your `localhost`, preview domain, and Vercel production domain under **Firebase Console → Authentication → Settings → Authorized domains**.

---

## Deploying to Vercel

This repository includes `vercel.json` and serverless API routes under `/api/`:

- `api/ai/tutor.ts` — Server-side Gemini AI Tutor endpoint (`POST /api/ai/tutor`)
- `api/health.ts` — Health check endpoint (`GET /api/health`)

### Steps
1. Push this repository to GitHub.
2. Import the repository in **Vercel**.
3. Set Build Command to `npm run build` and Output Directory to `dist`.
4. Add `GEMINI_API_KEY` under **Project Settings → Environment Variables**.
5. Deploy and add your `*.vercel.app` domain to Firebase Authentication Authorized Domains.

---

## Troubleshooting

- **AI Tutor returns 503 (`GEMINI_API_KEY is not configured`)**: Set `GEMINI_API_KEY` in AI Studio Secrets or Vercel Environment Variables and redeploy/restart.
- **`auth/operation-not-allowed` on Email Sign-In**: Enable Email/Password in Firebase Console → Authentication → Sign-in method, or sign in with Google.
- **Firestore permission denied**: Verify your email address (if registered with Email/Password) or ensure `firestore.rules` has been deployed.
