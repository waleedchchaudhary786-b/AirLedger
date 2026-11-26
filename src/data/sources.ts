/** Every sourced fact on the site points at one of these. Fetched = the day we read the page. */
export const FETCHED = '2026-11-25'

export type Source = { id: string; outlet: string; date: string; url: string; note?: string }

export const SOURCES: Record<string, Source> = {
  'dawn-smog-calamity': { id: 'dawn-smog-calamity', outlet: 'Dawn', date: '2024-11-01', url: 'https://www.dawn.com/news/1869029/govt-declares-smog-calamity-across-punjab' },
  'tribune-schools-shut': { id: 'tribune-schools-shut', outlet: 'The Express Tribune', date: '2024-11-04', url: 'https://tribune.com.pk/story/2507302/entertainment' },
  'dawn-school-closures': { id: 'dawn-school-closures', outlet: 'Dawn', date: '2024-11-06', url: 'https://www.dawn.com/news/1870510/punjab-govt-orders-school-closures-shift-to-online-education-amid-deathly-smog' },
  'dawn-18-districts': { id: 'dawn-18-districts', outlet: 'Dawn', date: '2024-11-07', url: 'https://www.dawn.com/news/1870626/schools-colleges-closed-across-18-districts-as-smog-reigns-in-punjab' },
  'dawn-green-lockdown': { id: 'dawn-green-lockdown', outlet: 'Dawn Images', date: '2024-11-11', url: 'https://images.dawn.com/news/1192950' },
  'tribune-heavy-vehicles': { id: 'tribune-heavy-vehicles', outlet: 'The Express Tribune', date: '2024-11-11', url: 'https://tribune.com.pk/story/2508743/entertainment' },
  'dawn-emergency': { id: 'dawn-emergency', outlet: 'Dawn', date: '2024-11-16', url: 'https://www.dawn.com/news/1872733/stricter-lockdown-in-big-cities-as-punjab-declares-smog-emergency' },
  'tribune-extended': { id: 'tribune-extended', outlet: 'The Express Tribune', date: '2024-11-16', url: 'https://tribune.com.pk/story/2509978/entertainment' },
  'dawn-checkpoints': { id: 'dawn-checkpoints', outlet: 'Dawn', date: '2024-11-17', url: 'https://www.dawn.com/news/amp/1872853', note: 'Exact publication day not shown on the page we read; November 2024.' },
  'bexley-ulez': { id: 'bexley-ulez', outlet: 'London Borough of Bexley', date: '2023-08-29', url: 'https://www.bexley.gov.uk/ulez-expansion' },
  'tfl-factsheet': { id: 'tfl-factsheet', outlet: 'Transport for London', date: '2023-08-28', url: 'https://tfl.gov.uk/cdn/static/cms/documents/ulez-online-factsheet-jul23-28aug23.pdf' },
  'which-ulez': { id: 'which-ulez', outlet: 'Which?', date: '2023-08-01', url: 'https://www.which.co.uk/news/article/ulez-expansion-is-your-car-is-affected-and-where-will-the-new-zone-stretch-to-aFaYg8R0e11j', note: 'Page date approximate; it describes the August 2023 expansion.' },
  'gbnews-scrappage': { id: 'gbnews-scrappage', outlet: 'GB News', date: '2023-08-29', url: 'https://gbnews.com/lifestyle/ulez-expansion-sadiq-khan-daily-charge-august-2023' },
  'airnow-lahore': { id: 'airnow-lahore', outlet: 'US State Dept · AirNow', date: '2025-02-18', url: 'https://files.airnowtech.org/airnow/EmbassyHistorical/Lahore/', note: 'Hourly PM2.5 from the U.S. Consulate Lahore monitor (AQS 586PK3010003). AirNow data are preliminary: not fully verified or validated.' },
  'nakai-repo': { id: 'nakai-repo', outlet: 'Nakai · lahore-air-quality', date: '2026-11-07', url: 'https://github.com/coolagegoon-hub/lahore-air-quality', note: 'Quality-controlled daily file built from the AirNow archive, commit 77da290. Its README records that the monitor stopped reporting to AirNow in February 2025.' },
  'airnow-guidelines': { id: 'airnow-guidelines', outlet: 'EPA AirNow Data Exchange Guidelines', date: '2021-11-01', url: 'https://docs.airnowapi.org/docs/DataUseGuidelines.pdf' },
  'epa-aqi-2024': { id: 'epa-aqi-2024', outlet: 'U.S. EPA', date: '2024-02-07', url: 'https://www.epa.gov/system/files/documents/2024-02/pm-naaqs-air-quality-index-fact-sheet.pdf', note: '2024 AQI breakpoints for 24-hour PM2.5, in effect from 6 May 2024.' },
  'cfr-aqi': { id: 'cfr-aqi', outlet: '40 CFR Part 58, Appendix G', date: '2024-05-06', url: 'https://www.law.cornell.edu/cfr/text/40/appendix-G_to_part_58' },
  'noaa-aqi-msgs': { id: 'noaa-aqi-msgs', outlet: 'NOAA / EPA AQI guidance', date: '2024-05-06', url: 'https://vlab.noaa.gov/documents/17693964/19049421/AQI+and+PM2.5+Concentrations.pdf', note: 'Health messages for each AQI band.' },
  'who-2021': { id: 'who-2021', outlet: 'WHO 2021 guidelines', date: '2021-09-23', url: 'https://dieselnet.com/news/2021/09who.php', note: 'PM2.5 guideline levels: 5 µg/m³ annual mean, 15 µg/m³ 24-hour mean.' },
  'tfl-signs': { id: 'tfl-signs', outlet: 'Transport for London', date: '2023-08-29', url: 'https://tfl.gov.uk/modes/driving/ultra-low-emission-zone/ulez-road-signs', note: 'Page date approximate; it describes the zone as it runs now.' },
  'imf-externalities': { id: 'imf-externalities', outlet: 'IMF Finance & Development', date: '2017-05-10', url: 'https://www.imf.org/en/Publications/fandd/issues/Series/Back-to-Basics/Externalities' },
  'taxfoundation-regressive': { id: 'taxfoundation-regressive', outlet: 'Tax Foundation', date: '2023-01-01', url: 'https://taxfoundation.org/taxedu/glossary/regressive-tax/', note: 'Glossary page; publication date not shown.' },
  'dawn-closures-2023': { id: 'dawn-closures-2023', outlet: 'Dawn', date: '2023-11-07', url: 'https://www.dawn.com/news/1787323' },
  'dawn-smart-lockdown-2023': { id: 'dawn-smart-lockdown-2023', outlet: 'Dawn', date: '2023-11-18', url: 'https://www.dawn.com/news/1790211' },
  'dawn-lockdown-result-2023': { id: 'dawn-lockdown-result-2023', outlet: 'Dawn', date: '2023-11-19', url: 'https://dawn.com/news/1790522' },
  'dawn-closures-nov24-2023': { id: 'dawn-closures-nov24-2023', outlet: 'Dawn', date: '2023-11-23', url: 'https://www.dawn.com/news/1791802' },
  'dawn-artificial-rain': { id: 'dawn-artificial-rain', outlet: 'Dawn', date: '2023-12-16', url: 'https://www.dawn.com/news/1798419' },
}

export const fmtDate = (iso: string, lang: 'en' | 'ur') =>
  new Intl.DateTimeFormat(lang === 'ur' ? 'ur-PK' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'))
