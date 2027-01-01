# Khula Aasman · کھلا آسمان

Punjab's air, day by day. A bilingual (English and Urdu) interactive site about PM2.5 in all 36 districts of Punjab, the causes, the policies people tried, and what a reader can do. The name means "open sky". It began as Lahore Air Ledger, which is why the repository is still called `AirLedger`.

An **open-sky day** is a day with PM2.5 at or below 15 µg/m³, the WHO 24-hour guideline. The number lives in `src/brand.ts`.

## Pages

- **Home**: a kite for every month (the higher the kite, the cleaner the month), the count of open-sky days, a poster to save, the live estimate and the time machine.
- **Punjab**: the district map by day or month, the race, comparisons, and the open-sky ranking.
- **My air**: pick a district and dates, see the harm in cigarettes (Berkeley Earth's 22 µg/m³ rule), a year of brush strokes, and share it.
- **The record**: Lahore's long U.S. Consulate record, with the day finder, draw-your-guess, year comparison, CSV download and policy timeline.
- **Causes**: what makes smog, why winter traps it, the cost, and a true-or-false quiz.
- **Protect**: advice by person and air quality, masks, a cleaner room and who to call.
- **ULEZ**: how London's zone works and "Design a Lahore ULEZ".
- **Classroom**: a lesson plan, sorting task, printable worksheet and a bilingual glossary.
- **About**: methods, gaps, accessibility, roadmap and every source.

## Look

A painted sky that passes from morning to evening as you read down a page, white cards shaped like river stones, Young Serif and Hanken Grotesk, Gulzar for Urdu. `src/paint.ts` paints the sky and the roofs once on canvas, and they are only moved or faded after that.

The mark is a window opened onto a clear sky, with shutters shaped like lungs (`src/components/Logo.tsx`). Kites belong to Home's sky and the kite game only. There they are data, on one fixed logarithmic scale (`heightOf`), so any two districts or years can be compared. Never move a kite to make room for text.

`public/og.jpg` and the icons come from `scripts/brand_assets.py`, which photographs the built site.

## Motion

Everything that moves is air, or something the air carries. Please keep it that way: no brush sweeps, stamps, tilted notes, count-ups or word-by-word reveals, which belong to other projects. All of it stops with the calm button or the system's reduced-motion setting, and pauses off screen.

## Ghutroo the pigeon

He goes from heading to heading as you read and answers questions about the air. Everything he says comes from the site's own data, in the browser. Nothing is sent or stored except how he is dressed. All of it is in `src/me/`.

- `Bird.ts` draws him. He looks solid but is flat: pictures painted once in Blender (`art/`), bent and blended on a plain 2D canvas for the exact angle he is at.
- `Life.ts` moves him, on every frame the screen shows (60, 90, 120 or more), and sleeps when he is still. Never set a pose straight to a new value, or it shows as a jump. A slow device gets a softer picture, never fewer frames.
- `perches.ts` finds places to stand where he covers nothing.
- `answers.ts` understands questions in English, Urdu and Roman Urdu. `Chat.tsx` is the talk and `Me.tsx` is everything you can do with him.

## Data

Air quality is daily mean PM2.5 (µg/m³) from the U.S. Department of State monitor at the U.S. Consulate in Lahore (AQS 586PK3010003), published through EPA AirNow. It runs from 22 May 2019 to 18 February 2025, when the monitor stopped reporting to AirNow.

- AirNow data are **preliminary**. They are not fully verified or validated, and the site says so wherever they appear.
- The daily file comes from Sardar Zayaan Akhtar Nakai's quality-checked rebuild, [coolagegoon-hub/lahore-air-quality](https://github.com/coolagegoon-hub/lahore-air-quality) (CC BY 4.0), at commit `77da290`.
- A day counts only if at least 18 of its 24 hours are valid. A month is shown only if it has at least 15 such days. Every other month is drawn as a gap. Nothing is filled in or estimated.
- Bands use EPA's 2024 AQI breakpoints for 24-hour PM2.5.

To rebuild `src/data/lahore-pm25.json`:

```bash
git clone --depth 1 https://github.com/coolagegoon-hub/lahore-air-quality /tmp/laq
python3 scripts/build_aq.py /tmp/laq "$(git -C /tmp/laq rev-parse HEAD)" "$(date -u +%F)"
```

Every other fact on the site (policy events, London rules, health messages, definitions) is in `src/data/sources.ts` with its link and date, and is shown as a source chip next to the claim.

## Development

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check and build to dist/
```

Built with Vite, React, TypeScript, Tailwind CSS and Framer Motion. It has no API keys or secrets.

### Keeping it fast

Test with the processor slowed down (Chrome DevTools, Performance, CPU 4x or 6x). A fast computer hides every problem below.

- **One clock.** Draw with `onFrame(el, fn)` from `src/ticker.ts`, never with your own `requestAnimationFrame` loop. It sleeps when nothing is on screen, gives way to scrolling, and sets `data-lite` on slow devices.
- **Nothing runs off screen.** CSS animations that loop must sit inside one of the `STAGES` in `ticker.ts`, so they pause when out of view.
- **Paint in the background.** The sky, roofs and texture go through `paintOn` in `src/painter.ts`, which uses a worker and falls back to the page.
- **Do not read layout while scrolling**, and do not write scroll state to `:root`.
- Animate `transform` and `opacity` only. No `backdrop-filter`, no animated blur.
- Many small items that appear together use one `Seen` group, not one watcher each.
- Home builds its first screen first and the rest in slices. Other pages load on demand.

`public/sw.js` keeps a copy for offline use. Pages come from the network first, so a new version always shows.

### Features worth knowing

- `src/pages/Fly.tsx`: the kite game. The course is the district's real daily PM2.5 on the fixed `heightOf` scale. Do not smooth or ease it to make it kinder.
- `src/sound.ts`: a year as music, on the same scale.
- Home's sky thickens with the month being touched (`veil` in `clarity.tsx`).

## Deploying

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`. Turn it on once in **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Punjab data (added 23 December 2026)

`src/data/punjab.json` holds daily PM2.5 for Punjab's 36 districts, 1 January 2025 to 3 December 2026 (25,272 district days, 43% measured, the rest PAQI estimates and marked as such).

- Values: Pakistan Air Quality Initiative (PAQI), CC BY 4.0, read through `github.com/zulfkicar/smog-replay`, commit `060bc4f`.
- Shapes: WFP 2022 district boundaries from `github.com/AhmadAmmar/shared-geodata`, simplified.
- Rebuild: `python3 scripts/build_punjab.py <smog-replay> <shared-geodata> <commit> <date>` (needs `shapely` 2.1 or newer).
- The script stops before the first day that uses PAQI's forecast map. A forecast is not a record.

**Never join the two Lahore records.** On all 47 shared complete days in January and February 2025 the U.S. Consulate monitor read higher than PAQI's Lahore average, about 1.5 times on average. A joined line would show a clean-up that did not happen. `TwoRecords.tsx` explains this to readers.

**Next provinces.** Add the names to `INFO` in the script, set `province`, and switch the page to the new file. The map, race, panel and compare tools read everything from the JSON.

## Live estimate

`src/components/Live.tsx` asks Open-Meteo (Copernicus CAMS, about 45 km) from the reader's browser. No key. It is always labelled as a model estimate and shows a calm message when it cannot load. Free for non-commercial use.

## Smoke screen

`src/components/SmokeScreen.tsx`. Runs once per visit, lifts by itself in about three seconds, and can be wiped. `openSmoke({ mode: 'hold', value })` shows a district's number as thickness. The shader is removed when the smoke is gone. No WebGL: soft CSS puffs. Reduced motion: no intro, still tint only.

## The paper theatre (December 2026)

- `src/components/Stage.tsx`: the opening scene of every page, seven paper layers. `Sheet.tsx`: every section below it. `Wings.tsx`: changing page. `PaperSky.tsx`: the city on Home and in the footer. `world.ts` and `cutPaper.ts`: the colours and drawings of each page. Styles are in `src/theatre.css`.
- `src/pages/Today.tsx` is the all-in-one page. `Desk.tsx` (advice), `DayDial.tsx` (next 24 hours, live model) and `DayTools.tsx` (month planner, purifier size, complaint, fridge card). The advice text is in `src/data/advice.ts` with its sources.
- `src/components/Library.tsx`: every source as a book on a shelf, on the About page.
- With the hold-your-breath button or reduced motion on, all of this stands still.
- `Jhandi.tsx` is the desktop menu: a string of paper flags with a small physics loop that sleeps when nothing moves. On phones the same flags hang in the opened menu (`FlagMenu` in `Chrome.tsx`). `Haveli.tsx` draws the page cards on Home as jharokha windows with doors. `Flush.tsx` is the flock at a page change, and the moon in the footer. `chads.ts` drops punched paper from pressed buttons.
- `src/pages/Body.tsx` (what smog does, and an asthma attack step by step) and `src/pages/Fixes.tsx` (Beijing, Kraków, London, Article 9A and the fines). `Family.tsx` holds the family list and the AQI to PM2.5 turner on Your day.
