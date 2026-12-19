# Abafana Belokishi Entertainment

Official website for **Abafana Belokishi Entertainment** — a music label, podcast network, and creative collective rooted in Harding, KwaZulu-Natal, South Africa. "Abafana Belokishi" translates to *"The Boys of the Township,"* and the site exists to give the label's artists, releases, and podcast a home online.

**Live site:** https://abafanabelokishientertainment.co.za/

## About

Abafana Belokishi was built by artists, for artists — spanning Amapiano, Hip-Hop, and long-form podcast conversation. The label represents artists **King Fergo**, **SAB**, **Assign**, and **Structure**.

This repository contains the single-page marketing site: a hero featuring the current album, the label's story, the artist roster, a filterable discography with streaming players, the podcast, and a booking form with a location map.

## Features

- **Hero** — headline plus a card for the featured release, linked to Spotify
- **About** — the label's story, with figures (first release year, number of releases, number of artists) calculated from the data files
- **Artists** — the roster; each name opens a profile with the photo, bio, social links, the artist's newest releases and a player
- **Music** — full discography, newest first, filterable by artist, with a detail dialog per release (cover, notes, a player and more from the same artist) and a "Where to listen" player (label playlist on Spotify, Assign on SoundCloud, The Get Back on YouTube)
- **Podcast** — latest episode and links to YouTube and TikTok
- **Contact** — validated enquiry form that opens a pre-filled email *or* WhatsApp message, direct phone/WhatsApp/email links, and a map of Harding
- **New-release card** — a small corner card for the featured release, shown once per release, and only once the visitor has scrolled past the hero, which already announces it
- **Chat** — an offline FAQ bot in the corner. It matches keywords against the data files in the browser (no AI service, no network calls) and answers about the label, artists, releases, the podcast, bookings and location, with links
- **Mobile menu** — a side drawer with focus trapping, Esc/backdrop to close and page scroll locked while open
- **Light/dark theme** that follows the device setting, can be toggled, and never flashes on load

### Production quality

- **Design system** — all colours, type sizes, spacing, radii and shadows are CSS custom properties in `src/index.css`, defined for both themes
- **Performance** — third-party players (Spotify, SoundCloud, YouTube, Google Maps) only load when a visitor presses play; images are resized WebP; fonts are self-hosted and preloaded; Framer Motion loads only the features in use
- **Accessibility** — skip link, semantic landmarks, visible focus, dialogs with focus trap / Esc / focus return, keyboard-operable tabs, `prefers-reduced-motion` support, WCAG AA contrast in both themes
- **SEO & sharing** — descriptive meta tags, Open Graph/Twitter cards (1200×630 preview image for WhatsApp and socials), JSON-LD organisation data, web app manifest and icons, sitemap, and a branded 404 page

Lighthouse (mobile, production build): Performance 99, Accessibility 100, Best Practices 100, SEO 100.

## Tech Stack

- [React 19](https://react.dev/) + [Vite 8](https://vitejs.dev/)
- [Framer Motion](https://www.framer.com/motion/) (via `LazyMotion`) for animation
- [react-icons](https://react-icons.github.io/react-icons/)
- Self-hosted fonts via [Fontsource](https://fontsource.org/) (Bebas Neue, DM Sans)
- Plain CSS with custom properties (no Tailwind/CSS framework)
- [Vitest](https://vitest.dev/) + [React Testing Library](https://testing-library.com/react) for tests
- [ESLint](https://eslint.org/) for linting
- [sharp](https://sharp.pixelplumbing.com/) (dev only) for generating web images

> **Node compatibility:** use Node **22** (22.22.2 or newer), which is what CI and the deploy workflow run. The test tooling (Vitest 5, jsdom 30) no longer supports Node 20.

## Getting Started

### Prerequisites

- Node.js 22 (22.22.2+)
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Starts the Vite dev server with hot module reload.

### Build

```bash
npm run build
```

Outputs a production build to `dist/`.

### Preview

```bash
npm run preview
```

Serves the production build locally.

### Lint

```bash
npm run lint
```

### Tests

```bash
npm test              # run once
npm run test:watch    # watch mode
npm run test:coverage # with coverage report
```

### Images

```bash
npm run images
```

Regenerates the web-sized WebP files, icons and social preview image in `public/images/web/` from the originals in `assets-source/`. Run it after adding or replacing a photo, logo or cover.

The logo comes from `assets-source/ab-logo-2026-light.jpg` and `ab-logo-2026-dark.jpg`. If you replace that artwork, first run `python3 scripts/extract-logo-mark.py` (it needs Pillow and NumPy) to cut the AB mark out onto a transparent background for the header and footer, then `npm run images`.

## Project Structure

```
src/
  components/    # page sections (Hero, About, Artists, Releases, Podcast, Contact, Footer, ...)
    ui/          # shared building blocks: Modal, Embed (click-to-load player), Reveal, SectionHeader
  data/          # content: releases.js, artists.js, site.js (contact details, socials, nav)
  hooks/         # useTheme (light/dark mode)
  lib/           # helpers: base-path-aware asset URLs, embed URLs, form validation, scrolling
  test/          # test setup and a render helper
  index.css      # design tokens and all styles
  App.jsx        # page composition
  main.jsx       # entry point
public/
  images/web/    # optimised images actually served by the site
  manifest.webmanifest, sitemap.xml
assets-source/   # full-size originals (not deployed)
scripts/
  optimise-images.mjs
```

### Updating content

- **New release:** add it to the top of `RELEASES` in `src/data/releases.js`. Keep descriptions to facts that can be checked (date, tracks, who is on it). The hero card and new-release card show `FEATURED_RELEASE`, set in the same file; change it when there is a new album or single to lead with.
- **Artist details:** edit `src/data/artists.js`. Social links set to `'#'` are hidden until a real URL is added.
- **Contact details and label socials:** edit `src/data/site.js`.
- **Chat answers** update themselves from the data files. To teach the bot a new kind of question, add an intent with keywords to `src/lib/chatbot.js` and a case to `src/lib/chatbot.test.js`.
- **Images in JSX** must go through `asset('images/...')` so they resolve under the GitHub Pages base path.

## Deployment

The site auto-deploys to **GitHub Pages** on every push to `main` via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): it lints, tests, builds with `--base=/`, and publishes `dist/` to the custom domain [abafanabelokishientertainment.co.za](https://abafanabelokishientertainment.co.za/) (set under **Settings → Pages → Custom domain**, with DNS at GoDaddy). A separate [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs lint/test/build on pull requests, and [CodeQL](.github/workflows/codeql.yml) + [Dependabot](.github/dependabot.yml) provide ongoing security scanning.

## Contact

- **Phone / WhatsApp:** 062 530 2863
- **Email:** abafanabelokishipodcasters@gmail.com
- **YouTube:** [@abafanabelokishipodcast](https://www.youtube.com/@abafanabelokishipodcast)

## Security

See [SECURITY.md](SECURITY.md) for how to report a vulnerability.
