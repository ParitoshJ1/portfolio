# Paritosh Jain — Deep-Field Portfolio & 3D Cosmos Observatory

A fast, recruiter-ready personal portfolio (`/`) paired with a lazy-loaded, photorealistic multi-scale 3D astronomy observatory (`/cosmos`), built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **React Three Fiber / Three.js**.

---

## Highlights

### 1. Engineering Portfolio (`/`)
- **Photorealistic Deep-Field Aesthetic:** Obsidian-void backdrop (`#020308`), magnitude-distributed blackbody pinpoint stars, subtle Milky Way dust lane, matte obsidian glass panels, and restrained celestial-gold (`#D4A373`) telemetry accents.
- **Interactive 3D Orbital Attitude Gyroscope:** Lightweight cursor-reactive Three.js instrument centerpiece paired with an editorial profile frame.
- **Filterable Projects & Slide-Over Technical Briefs:** Animated category tabs (`All` · `Aerospace & Drones` · `Fluid Mechanics` · `ML & Astronomy`), category-matched schematic SVG fallbacks, and slide-over **Technical Brief** drawers with full engineering specifications for hardware/lab builds (including the 80 cm Free-Flight Glider, 4-Stage Water Filtration Fouling Monitor, and S500/Pixhawk Autonomous UAV).
- **Live GitHub & Coding Bento (`ML & Code`):** Server-cached (`revalidate: 3600`) public repository feed from [`@ParitoshJ1`](https://github.com/ParitoshJ1) with automatic fallback, [`@PowerHouse_pj`](https://leetcode.com/u/PowerHouse_pj/) LeetCode stats, and an editable `100 Days of ML` progress tracker.
- **Single-File Content Management:** All personal details, links, projects, technical briefs, and counters are centralized in `src/data/portfolio.ts`.

### 2. Multi-Scale 3D Cosmos Observatory (`/cosmos`)
*Strictly isolated and lazy-loaded (`next/dynamic` with `ssr: false`) so `/` stays ultra-fast.*
- **4-Tier Logarithmic Cosmic Zoom:**
  1. **Orbital (`~10⁴ km`):** Procedural GLSL Earth (day/night terminator, blue Rayleigh atmosphere rim, night-side city lights), Moon, and live propagating ISS (`408 km · 7.66 km/s`) & polar LEO tracks.
  2. **Solar System (`0.3 – 35 AU`):** Limb-darkened Sun + all 8 planets on Keplerian elliptical orbits (including Saturn's multi-band rings), Time-Warp controls (`Pause` → `1 Year/s`), and click-to-lock Mission Telemetry Drawer.
  3. **Local Stars (`1 – 500 ly`):** Real Hipparcos/Gaia nearby stars plotted in 3D Cartesian coordinates with true B–V spectral colors and a **`Constellation Lines` toggle** (Orion, Ursa Major, Cassiopeia) that visibly warps in 3D when orbiting away from Sol.
  4. **Milky Way (`100,000 ly`):** Barred 4-arm logarithmic spiral galaxy with dark dust-lane contrast and an interactive `Sol System — Orion Spur (~26,670 ly from Sgr A*)` marker.
- **Interactive Exoplanet Transit Photometry Lab:** Split-screen 3D limb-darkened host star + live SVG light-curve plotter (`Normalized Flux vs. Orbital Phase`) with real-time $\Delta F$, transit duration $T_{14}$, impact parameter $b$, SNR, `Show Binned / ML Signal Fit` overlay, sliders, and presets (*Hot Jupiter*, *Kepler-186f*, *Earth Analog*).
- **Graphics Quality Toggle (`Lite` | `Balanced` | `Ultra`):** Persisted in `localStorage` with automatic mobile/desktop detection and `ACESFilmicToneMapping`.
- **Live NASA Feeds, Deep-Space Gallery & Cosmic Archive:** Server-side `/api/nasa` route fetching **NASA APOD** and **Near-Earth Asteroids (`NeoWs`)** with curated fallbacks, a verified JWST/Hubble/EHT photography gallery, and a 4-category **Cosmic Archive** (*Black Holes & General Relativity*, *Exoplanet Detection & Astro-ML*, *Dark Matter & Cosmology*, *Spacecraft & Orbital Mechanics*).

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling & Motion:** Tailwind CSS v4 + Framer Motion + Lucide Icons
- **3D & Shaders:** Three.js + React Three Fiber (`@react-three/fiber`, `@react-three/drei`) + custom GLSL shaders
- **Data & APIs:** GitHub REST API (server-cached), NASA APOD & NeoWs API (`/api/nasa`)

---

## Project Structure

```text
├── public/
│   └── images/                  # Drop profile.jpg & project screenshots here
├── src/
│   ├── app/
│   │   ├── api/nasa/route.ts    # Server-side cached NASA APOD + NeoWs endpoint
│   │   ├── cosmos/              # Dedicated /cosmos route & scoped typography
│   │   ├── globals.css          # Deep-Field Observatory theme tokens
│   │   ├── layout.tsx           # Root layout & Google Fonts
│   │   └── page.tsx             # Main portfolio (/) with live GitHub fetch
│   ├── components/
│   │   ├── cosmos/              # Lazy-loaded 3D Zoom tiers, Transit Lab, NASA & Archive
│   │   └── ...                  # Navbar, Hero, Projects, TechnicalBriefDrawer, Bento, Footer
│   ├── data/
│   │   ├── portfolio.ts         # Single-file config for /
│   │   ├── cosmos.ts            # Deep-space gallery & 4-category Cosmic Archive
│   │   └── cosmosCatalog.ts     # 8-planet Keplerian data, Hipparcos stars & transit physics
│   └── lib/
│       └── github.ts            # Server-side GitHub repo fetcher with fallback
└── HOW_TO_UPDATE.md             # 10-step guide to updating links, photos & stats
```

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Add a NASA API key for higher rate limits on /cosmos
#    Defaults cleanly to NASA's DEMO_KEY if omitted
echo "NASA_API_KEY=your_key_here" > .env.local

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the main portfolio and [http://localhost:3000/cosmos](http://localhost:3000/cosmos) for the 3D observatory.

```bash
# Production build easy verification
npm run build
```

---

## Updating Content

See [`HOW_TO_UPDATE.md`](./HOW_TO_UPDATE.md) for quick instructions on editing links, dropping in `public/resume.pdf` or `public/images/profile.jpg`, updating `100 Days of ML` / LeetCode counters, and adding new projects or Cosmic Archive notes.
