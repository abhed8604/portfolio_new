# Grand Line Portfolio

A scrollable nautical developer portfolio built with Vite, TypeScript, Tailwind CSS v4, and a custom zero-dependency WebGL2 dot-matrix ocean engine with four climate chapters, dynamic UI accent syncing, and CSS/no-JS fallbacks.

## Tech Stack

- **Build & Tooling:** Vite, TypeScript (`strict`), Tailwind CSS v4 (`@tailwindcss/vite`)
- **Graphics:** Raw WebGL2 + GLSL ES 3.00 (1:1 grid-locked FBOs, `RGBA16F` HDR with `RGBA8` fallback, 2-level separable Gaussian bloom, saturation-preserving ACES composite)
- **Runtime Dependencies:** Zero external runtime UI, animation, or 3D libraries

## Local Development & Build

```sh
npm install
npm run dev      # Start local Vite dev server
npx tsc --noEmit # Run strict TypeScript typecheck
npm run build    # Produce production bundle in dist/
npm run preview  # Preview production build locally
```

## Project Structure

```text
index.html                  # Document shell, SEO/OG metadata, favicon, scrims, <noscript> fallback
public/assets/              # Keyed silhouette PNGs (ship + 4 islands) and 16:10 project covers
src/
  main.ts                   # App bootstrap, startup veil, WebGL fallback, 4 Hz HUD loop
  data/portfolio.ts         # Centralized profile, projects, and experience data
  scroll/chapters.ts        # Section offset tracking, damped scroll, 65% dwell / 35% transitions
  ui/renderPortfolio.ts     # Header, Log Pose rail, telemetry strip, and 4 page sections
  styles/main.css           # Tailwind v4 setup, chapter CSS accent tokens, fallback dot grid
  graphics/
    engine.ts               # Multi-pass WebGL2 renderer and lifecycle handler
    fbo.ts                  # Grid-locked FBO manager and HDR float buffer probe
    textures.ts             # Parallel white-to-alpha silhouette loader and mipmap uploader
    climates.ts             # 4 Grand Line color palettes and interpolation helpers
    tuning.ts               # Grid density, dot geometry, bloom, and scroll damping constants
    shaders/                # GLSL ES 3.00 vertex and fragment shaders
```

## Personalization Checklist

1. **Profile, Projects & Experience:** Edit [src/data/portfolio.ts](src/data/portfolio.ts) and replace every entry marked `// TODO: REPLACE` (`name`, `brandTag`, `status`, `email`, `socials`, project metrics/URLs, and experience dates/locations).
2. **Metadata & No-JS Fallback:** Update the `<title>`, `<meta name="description">`, Open Graph/Twitter tags, and `<noscript>` fallback block in [index.html](index.html) to match your own name and bio.
3. **Resume PDF:** Drop your resume file at `public/resume.pdf` (or update `PROFILE.resumeUrl` in [src/data/portfolio.ts](src/data/portfolio.ts)).
4. **Contact Form Endpoint:** Set `PROFILE.formspreeEndpoint` in [src/data/portfolio.ts](src/data/portfolio.ts) to your Formspree URL to enable direct `POST` submissions. Leaving it empty keeps the `Compose in Email Client` `mailto:` fallback active.
5. **Project Covers:** Replace `public/assets/project-1.webp` through `project-4.webp` (`16:10`, ~`960×600`) with your own project screenshots or artwork.

## Visual Tuning Guide

- **Engine & Grid Constants ([src/graphics/tuning.ts](src/graphics/tuning.ts)):** Adjust `desktopCellSize` / `mobileCellSize` (dot density), `maxCells` (`55000` cell cap), `dotMinRadius` / `dotMaxRadius` / `dotEdgeSoftness`, `gapFloor` / `dotPeak`, `bloomThresholdHDR` / `bloomThresholdLDR` / `bloomIntensity`, `saturationBoost`, and `vignetteStrength`.
- **Chapter Palettes ([src/graphics/climates.ts](src/graphics/climates.ts)):** Customize normalized RGB colors (`skyTop`, `skyMid`, `skyHorizon`, `waterFar`, `waterNear`, `islandShadow`, `islandMid`, `islandHighlight`, `sailTint`, `sunColor`, `particleColor`), `sunPos`, `beamIntensity`, `lanternIntensity`, `starIntensity`, and `cliffLanterns` for `dawn_coast`, `sakura_harbor`, `canal_city`, and `calm_belt`.
- **UI Accent Tokens ([src/styles/main.css](src/styles/main.css)):** Adjust `--accent` and `--accent-warm` per `html[data-chapter="0".."3"]`.

## Deployment

Deploy as a static Vite site on **Vercel**, **Netlify**, or **Cloudflare Pages**:

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **CLI quick deploys:** `npx vercel --prod` · `npx netlify deploy --prod --dir=dist` · `npx wrangler pages deploy dist`
