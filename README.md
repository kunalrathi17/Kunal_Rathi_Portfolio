<div align="center">

```
 ██████╗ ██████╗  ██╗███████╗
██╔════╝ ██╔══██╗███║╚════██║
██║  ███╗██████╔╝╚██║    ██╔╝
██║   ██║██╔══██╗ ██║   ██╔╝ 
╚██████╔╝██║  ██║ ██║   ██║  
 ╚═════╝ ╚═╝  ╚═╝ ╚═╝   ╚═╝  
```

# KR17 — Formula 1 Paddock Portfolio

**Kunal Rathi · Car No. 17 · CSE Undergrad @ IIIT Nagpur**  
*Building · Learning · Evolving*

[![Live Site](https://img.shields.io/badge/GRID%20P1-LIVE%20ON%20VERCEL-c8102e?style=for-the-badge&logo=vercel&logoColor=f4efe6)](https://kunalrathiportfolio.vercel.app/)
[![React 19](https://img.shields.io/badge/React-19.3-121216?style=for-the-badge&logo=react&logoColor=ff474c)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-121216?style=for-the-badge&logo=typescript&logoColor=f4efe6)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-121216?style=for-the-badge&logo=tailwindcss&logoColor=ff474c)](https://tailwindcss.com/)
[![Motion](https://img.shields.io/badge/Motion-15.0-121216?style=for-the-badge&logo=framer&logoColor=f4efe6)](https://motion.dev/)

[**Launch Telemetry → kunalrathiportfolio.vercel.app**](https://kunalrathiportfolio.vercel.app/)

</div>

---

## Pit Wall Overview

**KR17** is a Formula 1–inspired interactive software engineering portfolio built around race-control telemetry, carbon-obsidian surfaces (`#09090b`), racing-crimson accents (`#c8102e` / `#ff474c`), and 120Hz GPU-composited motion.

Instead of a static resume page, the site opens like a **pit-lane garage**: 5 red starting lights ignite in sequence, snap to *Lights Out*, split the garage door with a horizontal light slit, and reveal the pole-position chassis alongside live telemetry modules, a wind-tunnel canvas, a playable **Silverstone GP** circuit, and an interactive project simulator.

---

## Telemetry & Feature Breakdown

| Sector | Module | What's Inside |
| :--- | :--- | :--- |
| **00 · Garage Entrance** | `GarageIntroOverlay` | 5-red-light F1 gantry sequence, kinetic `KUNAL RATHI` → `KR17` monogram, horizontal light-slit reveal, WebP pre-decoding, and instant **Skip Intro** control. |
| **00 · Pole Position** | `HeroPolePosition` | Full-bleed studio F1 car with mouse & scroll depth parallax, crimson telemetry sweeps, and animated count-up stat cards (`06` Race Cars, `01` Pole Position, `2030` Graduation). |
| **01 · Systems** | `Chapter01Systems` | Live HTML5 Canvas wind-tunnel simulation (`WindTunnelCanvas` + `WindFullPageCanvas`), aerodynamic metrics (`96.4%` Wind Speed, `10°` Rear Wing, `97.5%` Streamline Density), and 6 core engineering disciplines. |
| **02 · Driver Dossier** | `Chapter02Dossier` | Driver spec sheet, filterable credential deck (`ALL`, `HACKATHONS`, `CERTS`, `SHIPPED`), and an interactive **Super License CV** modal. |
| **03 · Power Unit** | `Chapter04PowerUnit` | 10-bay modular tech stack grid (`C`, `C++`, `Python`, `JavaScript`, `HTML & CSS`, `React & Tailwind`, `Git & GitHub`, `Vercel`, `Supabase`) with telemetry power bars. |
| **04 · Race Cars** | `Chapter03RaceResults` & `Chapter03ProjectSimulator` | Race classification table paired with an interactive **Project Simulator** deck and live UI preview cards + deep telemetry inspection modals. |
| **05 · Play** | `Chapter05TrackTelemetry` | Playable **5.891 km Silverstone GP** SVG spline circuit with live lap timing, audio feedback, and checkered-flag celebration (`LapCelebration`). |
| **06 · Team Radio** | `Chapter06TeamRadio` & `FooterPitWall` | 65-bar animated radio waveform, one-click copy/launch comm channels (LinkedIn, GitHub, Instagram, WhatsApp, Email, CodeChef), and Pit Wall footer. |
| **Global HUD** | `F1Cursor` · `F1AeroRoamer` · `raceAudio` | Custom F1 nose-tip cursor with wake trail, autonomous roaming aero car, scroll progress bar, and Web Audio / MP3 race sound engine. |

---

## Featured Race Cars (Projects)

| Pos | Project | Status | Stack | Links |
| :---: | :--- | :--- | :--- | :--- |
| **P1** | **CampusVoice** | `Flagship` | Next.js · Gemini AI · pgvector · Supabase · TypeScript | [Live](https://campus-voice-phi.vercel.app) · [Repo](https://github.com/kunalrathi17/Campus-Voice) |
| **P2** | **PulseGrid** | `Production` | React · AI Clustering · Supabase · Geospatial Telemetry | [Live](https://pulsegrid-umber.vercel.app/) · [Repo](https://github.com/kunalrathi17/pulsegrid) |
| **P3** | **LinkVault** | `Ideation` | TypeScript · Local Storage Index · Keyboard-First UI | [Repo](https://github.com/kunalrathi17/LinkVault) |
| **P4** | **F1 Paddock - Portfolio** | `Concept` | React 19 · Motion · Tailwind CSS v4 · SVG Telemetry | [Live](https://kunalrathiportfolio.vercel.app/) · [Repo](https://github.com/kunalrathi17/Kunal_Rathi_Portfolio) |
| **P5** | **E-Summit Website** | `Live` | React · CI/CD · Vercel Edge · Tailwind CSS | [Live](https://esummit.iiitn.in/team) |

---

## Architecture & Project Structure

```text
Kunal_Rathi_Portfolio/
├── index.html                  # Preloads hero WebP + Syne / JetBrains Mono / Instrument Serif / Inter fonts
├── public/
│   ├── assets/                 # WebP chassis sprites, simulator previews, and SVG telemetry icons
│   ├── audio/                  # engine.mp3, start.mp3, wind-tunnel.mp3
│   └── kr17-logo.svg           # KR17 emblem & favicon
├── src/
│   ├── App.tsx                 # Root layout, MotionConfig, intro lifecycle & modal state
│   ├── index.css               # Tailwind v4 @theme tokens, telemetry keyframes & hover rules
│   ├── data/
│   │   └── portfolioData.ts    # Typed stats, tech bays, projects, radio waveform & Silverstone SVG spline
│   ├── utils/
│   │   └── raceAudio.ts        # Race audio controller (ignition, engine, wind-tunnel cues)
│   └── components/
│       ├── GarageIntroOverlay.tsx
│       ├── HeaderRaceControl.tsx
│       ├── HeroPolePosition.tsx
│       ├── Chapter01Systems.tsx
│       ├── Chapter02Dossier.tsx
│       ├── Chapter03ProjectSimulator.tsx
│       ├── Chapter03RaceResults.tsx
│       ├── Chapter04PowerUnit.tsx
│       ├── Chapter05TrackTelemetry.tsx
│       ├── Chapter06TeamRadio.tsx
│       ├── FooterPitWall.tsx
│       ├── F1AeroRoamer.tsx
│       ├── F1Cursor.tsx
│       ├── LapCelebration.tsx
│       ├── MotionPrimitives.tsx
│       ├── SimulatorPreviews.tsx
│       ├── TelemetryModals.tsx
│       ├── WindFullPageCanvas.tsx
│       └── WindTunnelCanvas.tsx
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Local Pit-Lane Setup

```bash
# 1. Clone the repository
git clone https://github.com/kunalrathi17/Kunal_Rathi_Portfolio.git
cd Kunal_Rathi_Portfolio

# 2. Install dependencies
npm install

# 3. Start Vite dev server
npm run dev

# 4. Type-check and build for production
npm run build

# 5. Preview production bundle locally
npm run preview
```

---

## Driver Telemetry & Comms

- **GitHub:** [github.com/kunalrathi17](https://github.com/kunalrathi17)
- **LinkedIn:** [linkedin.com/in/kunalrathi0143](https://www.linkedin.com/in/kunalrathi0143)
- **CodeChef:** [codechef.com/users/lostpointer04](https://www.codechef.com/users/lostpointer04)
- **Email:** [kunalrathi0143@gmail.com](mailto:kunalrathi0143@gmail.com)
- **Location:** Nagpur, India · B.Tech CSE (2026 – 2030)

---

<div align="center">
  <sub>ENGINEERED WITH PRECISION TELEMETRY · CAR NO. 17 · KR17</sub>
</div>
