# System Design Workshop — Interactive 3D & Progressive Learning App (V0 to V3)

A Netflix-inspired, Three.js-powered interactive workshop platform for teaching System Design progressively from **V0** to **V3** using a URL Shortener case study.

## Features
- **3D Netflix-Style Hero Section:** Interactive Three.js architecture node network, 4-step session flow, and episode roadmap (`V0`–`V3`).
- **Simple Auth (No OTP):** Dedicated **Login**, **Sign Up** (with a Recovery PIN/word), and **Forgot Password** flow backed by Neon Serverless PostgreSQL.
- **Instructor-Controlled Episode & Diagram Unlocks:** Only `Intro` and `V0` start open; the speaker unlocks `V1`, `V2`, `V3` and solution diagrams live from the **Presenter Control Room**, syncing automatically to connected students.
- **General-Wording Topics with Pros & Cons:** Expandable concept cards per version with simple descriptions, pros, cons/trade-offs, and read tracking.
- **Interactive 3D Architecture Diagrams:** Step-by-step packet animations in Three.js with `Cache Hit / Miss` (V2) and `V2 Direct / V3 Async Queue` (V3) toggles.
- **Saved Quizzes:** Per-student quiz submissions and scores saved in Neon Postgres.

## Quick Setup (Local & Vercel)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in:
   - `DATABASE_URL` — Your Neon Serverless PostgreSQL connection string
   - `AUTH_SECRET` — Any long random secret string (32+ chars)
   - `PRESENTER_EMAIL` — Your speaker login email
   - `PRESENTER_PASSWORD` — Your speaker login password
   - `PRESENTER_NAME` — Your display name

   *(Database tables and the initial `workshop_state` row are created automatically on the first request, or you can run `npm run db:push`.)*

3. **Run locally:**
   ```bash
   npm run dev
   ```

4. **Deploy to Vercel:**
   - Push this folder to GitHub.
   - Import the repo in Vercel.
   - Add the same environment variables (`DATABASE_URL`, `AUTH_SECRET`, `PRESENTER_EMAIL`, `PRESENTER_PASSWORD`, `PRESENTER_NAME`) in Vercel Project Settings → Environment Variables.
   - Deploy!
