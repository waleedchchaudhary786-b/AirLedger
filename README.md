# Lahore Air Ledger · لاہور ایئر لیجر

A bilingual (English and Urdu) interactive site that puts Lahore's air quality next to the policies the city used, such as school closures, smog lockdowns and traffic rules. It also explains, for a 15-year-old reader, what a London-style Ultra Low Emission Zone (ULEZ) could do in Lahore.

## Pages

- **Home**: the last full day on record, a day finder, the six AQI bands, and a scroll-drawn chart of every month.
- **The record**: an explorable monthly chart, a season clock, one dot for every day, year comparison and a sourced policy timeline.
- **ULEZ**: how a ULEZ works, London's rules with sources, a price-signal calculator, "Design a Lahore ULEZ" and a quiz.
- **Classroom**: a timer, three discussion questions, a fact-or-opinion sort and a printable worksheet.
- **About**: methods, gap handling, accessibility, roadmap and every source.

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

## Deploying

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`. Turn it on once in **Settings → Pages → Build and deployment → Source: GitHub Actions**.
