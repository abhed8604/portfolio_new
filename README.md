# Abhed Srivastava — Data & ML Portfolio

A nautical cartographer portfolio built with **Vite**, **TypeScript (`strict`)**, **Tailwind CSS v4**, and a zero-dependency **WebGL2 dot-matrix ocean engine** featuring five synchronized climate chapters, inline SVG architecture visualizations, **Ship's Log** (`#/log/<slug>`) case studies, and a **Resend** serverless contact API.

## Architecture & Chapters

| Index | Route / Section | Theme & Island | Mood & Highlights |
| :--- | :--- | :--- | :--- |
| **0** | `#overview` | **CH. 01 · Dawn Coast** | Emerald summer cove, sunlit caravel, News Coo gulls |
| **1** | `#projects` | **CH. 02 · Wano Harbor** | Crimson-gold sunset, hot-pink sakura bough, pagoda & Toro Nagashi lanterns |
| **2** | `#experience` | **CH. 03 · Water 7** | Aqua midday citadels, cascading viaducts, gliding Puffing Tom |
| **3** | `#toolkit` | **CH. 04 · Drum Peaks** | Alpine winter sapphire, snow-capped Drum Rockies, frosted pink pine & snow crystals |
| **4** | `#contact` | **CH. 05 · Calm Belt** | Moonlit indigo arches, aurora curtains, bioluminescent ship wake |
| **Log** | `#/log/<slug>` | **Chart Room** | Calmed midnight-navy chart grid for deep technical case studies (`medallion-warehouse`, `churn-analytics`, `inventory-optimization`) |

## Key Stack Highlights

- **Frontend:** Vite + TypeScript (`strict`, `noUnusedLocals`) + Tailwind CSS v4 (`@tailwindcss/vite`)
- **Graphics Engine:** Raw WebGL2 (`RGBA16F` HDR with `RGBA8` fallback), 1:1 grid-locked FBO (`MAX_CELLS = 68000`, DPR capped at `2`), 2-level separable Gaussian bloom, chroma-preserving tone mapping, shader-level `uUiScrim` & `uChartRoom`, BFS flood-fill sprite keying (`src/graphics/textures.ts`), and zero `backdrop-filter` rules
- **Scroll & Navigation:** Native `window.scrollY` with viewport-centered safe-zone scrolling (`src/scroll/chapters.ts`) synchronized 1:1 with `CHAPTERS` (`src/graphics/climates.ts`), top nav, mobile drawer, and detached two-pill HUD (`src/ui/dock.ts`)
- **Backend:** Vercel Serverless Function (`api/contact.ts`) powered by [Resend](https://resend.com) with input validation, HTML escaping, honeypot field, and per-IP rate limiting

## Local Development & Build

```sh
npm install
npm run dev       # Start local Vite dev server (frontend only)
npx tsc --noEmit  # Typecheck src/ and api/contact.ts together
npm run build     # Produce production bundle in dist/
npm run preview   # Preview built bundle locally
```

## Contact Backend Setup (Resend + Vercel)

The Contact form submits `POST /api/contact` handled by [api/contact.ts](api/contact.ts). If running purely statically without serverless routes, failed dispatches surface an inline **Open in Mail App** fallback prefilled with the draft.

1. **Copy env template and add your Resend key:**
   ```sh
   cp .env.example .env
   # Set RESEND_API_KEY, CONTACT_TO_EMAIL, and CONTACT_FROM_EMAIL
   ```
2. **Test the full stack locally (frontend + `/api/contact`):**
   ```sh
   npx vercel dev
   ```
3. **Configure environment variables in Vercel Dashboard** (Project Settings → Environment Variables) before deploying:
   - `RESEND_API_KEY`: Your Resend API key (`re_...`)
   - `CONTACT_TO_EMAIL`: Recipient inbox (`abhed8604@gmail.com`)
   - `CONTACT_FROM_EMAIL`: Verified sender identity (or `Portfolio Contact <onboarding@resend.dev>` for testing)
   - Deploy with `npx vercel --prod`.
