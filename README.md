# A Midnight Letter to Bhumika ❤️

**From the last moments of 2026 to the first beautiful moments of 2027.**

A cinematic, romantic, interactive six-phase New Year experience built with React, Vite, GSAP, Framer Motion, and Lucide React.

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Personalizing Photos (Phase 03)

Place up to six photographs inside `public/photos/` using these exact filenames:

- `memory-1.jpg` — Little conversations
- `memory-2.jpg` — Random smiles
- `memory-3.jpg` — Silly arguments
- `memory-4.jpg` — Beautiful moments
- `memory-5.jpg` — Things we learned
- `memory-6.jpg` — Memories worth keeping

Any missing photo automatically displays an elegant romantic placeholder frame.

## Background Music (Hidden, Zero UI)

- No audio player, icons, or controls appear anywhere in the interface.
- Music does **not** play on initial load; it begins with a smooth 2.8s fade-in when clicking **"Begin Our Little Journey"** and persists uninterrupted across every phase (including replay).
- An original soft felt-piano instrumental (`public/audio/midnight-piano.wav`) is included so the site works out of the box.
- To replace it with your own royalty-free track, add `public/audio/midnight-piano.mp3` — the app prefers the MP3 automatically and falls back gracefully if unavailable.

## Developer Countdown Preview (Phase 05)

By default, Phase 05 counts down in real time to local midnight (`2027-01-01T00:00:00`) and automatically triggers the cinematic `10 → 1` sequence during the final 10 seconds (or immediately once midnight arrives).

To test the 10-second countdown anytime before midnight:

- Open the site with `?preview=true` (e.g. `http://localhost:5173/?preview=true`), **or**
- Click the subtle **"Preview 10s Countdown (Dev)"** button shown in development mode, **or**
- Press `Shift + P` while on Phase 05.
