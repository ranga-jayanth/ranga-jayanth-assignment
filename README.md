# Neon Global Trade — Corporate Export & Import Homepage

A responsive single-page corporate site for **Neon**, an international export and import
business. Built for the Full-Stack Developer Internship project assignment: one homepage with
all 17 mandatory sections, working navigation, buttons and validated forms.

- **Frontend:** React 19 + Vite 8, hand-written CSS (no UI framework), `lucide-react` icons,
  `gsap` (ScrollTrigger) for the two scroll-driven frame stories
- **Backend:** Node.js enquiry API with zero dependencies (standard library only)

## Quick start

Requires Node.js 20 or newer.

```bash
npm install

# Option A — development with hot reload (two terminals)
npm run server            # API on http://localhost:3101
npm run dev               # site on http://localhost:3100 (proxies /api to 3101)

# Option B — production build served by the Node server (site + API on one port)
npm start                 # http://localhost:3101
```

| Script            | What it does                                        |
| ----------------- | --------------------------------------------------- |
| `npm run dev`     | Vite dev server with hot reload, port 3100          |
| `npm run build`   | Production build into `dist/`                       |
| `npm run preview` | Preview the production build (static only, no API)  |
| `npm run server`  | Node server: serves `dist/` and the enquiry API     |
| `npm start`       | Build, then run the Node server                     |

The dev server uses a fixed port (`strictPort`), so it fails with a clear message if 3100 is
already in use. Set the `PORT` environment variable to move the Node server off 3101.

## Project structure

```
├── index.html                 Vite entry (meta tags, fonts)
├── package.json
├── vite.config.js             Dev port 3100, /api proxy to 3101
├── public/
│   ├── favicon.svg
│   ├── frames/                240 WebP frames — Procurement Network scroll story
│   └── frames-warehouse/      240 WebP frames — Warehousing scroll story
├── server/
│   └── index.js               Enquiry API + static server (no dependencies)
├── source-video/
│   └── procurement.mp4        Source clip the public/frames set was cut from (not served)
└── src/
    ├── main.jsx
    ├── App.jsx                Page composition — the 17 sections in order
    ├── assets/
    │   ├── img/               Photography (two sizes of each image)
    │   └── video/             Four hero background clips (port, ship, plane, trucks)
    ├── components/
    │   ├── Header.jsx … Footer.jsx   One component per section (see table below)
    │   ├── HeroMedia.jsx      Hero background film, one scene per service
    │   ├── QuotePanel.jsx     Shipment & trade enquiry panel in the hero
    │   ├── Ticker.jsx         Band of service names under the hero
    │   ├── ScrollStory.jsx    Shared scroll-driven frame story (used by two sections)
    │   └── ui.jsx             Shared UI: section heading, logo, form validators,
    │                          country combobox, reveal and motion hooks, API helper
    ├── lib/
    │   └── enquiry.jsx        Context that links call-to-action buttons to the enquiry form
    └── styles/
        ├── global.css         Design tokens, components, layouts, motion
        └── themes.css         Per-section entrance animations
```

All page copy lives directly in the section components; there are no separate content or data
files.

## The 17 homepage sections

| #  | Section                                      | Component                                     | Layout                                   |
| -- | -------------------------------------------- | --------------------------------------------- | ---------------------------------------- |
| 1  | Corporate Header & Navigation                | `Header.jsx`                                  | Sticky header, scroll-spy, mobile menu   |
| 2  | Global Trade Hero                            | `Hero.jsx`, `HeroMedia.jsx`, `QuotePanel.jsx` | Background film + enquiry panel          |
| 3  | Our Comprehensive Services                   | `Services.jsx`                                | Sticky showcase: list + image            |
| 4  | Explore Our Global Product Portfolio         | `Products.jsx`                                | Pinned horizontal card rail              |
| 5  | Procurement Solutions                        | `Procurement.jsx`                             | Intro + numbered cards                   |
| 6  | Why Choose Our Procurement Network?          | `ProcurementNetwork.jsx`                      | Full-section scroll story, glass card    |
| 7  | Documentation & Compliance                   | `Documentation.jsx`                           | Stacking sticky cards                    |
| 8  | Customs & Trade Compliance                   | `Customs.jsx`                                 | Card grid                                |
| 9  | Quality Assurance                            | `Quality.jsx`                                 | Dark card grid                           |
| 10 | End-to-End Logistics Supply Chain Operations | `SupplyChain.jsx`                             | Stage-by-stage route                     |
| 11 | How Neon Global Trade Works                  | `Process.jsx`                                 | Scroll-linked timeline                   |
| 12 | Warehousing & Distribution                   | `Warehousing.jsx`                             | Split scroll story: frames + cards       |
| 13 | Global Buyers & Suppliers                    | `Network.jsx`                                 | Animated globe + cards                   |
| 14 | Why Businesses Choose Neon                   | `WhyNeon.jsx`                                 | Intro, counters, cards                   |
| 15 | Trusted by Businesses Worldwide              | `Trusted.jsx`                                 | Review policy + feedback form            |
| 16 | Global Business Enquiry & Call to Action     | `Contact.jsx`                                 | Action cards + enquiry form              |
| 17 | Corporate Footer                             | `Footer.jsx`                                  | Multi-column footer                      |

`Ticker.jsx` is a decorative band between the hero and section 3 and is not one of the 17.

## Design system

Every colour is a CSS custom property at the top of `src/styles/global.css`. The palette is
orange, white and warm charcoal.

| Token            | Value     | Used for                                               |
| ---------------- | --------- | ------------------------------------------------------ |
| `--charcoal`     | `#1F1A17` | Dark sections, header, footer, headings                |
| `--orange`       | `#F97316` | Buttons and labels on charcoal, accent lines           |
| `--orange-dark`  | `#C2410C` | Buttons, links, icons and focus rings on light         |
| `--rust`         | `#9A3412` | Button hover, small text on peach                      |
| `--cream`        | `#FFF9F5` | Page background, headings on charcoal                  |
| `--peach`        | `#FFEDD5` | Tinted sections, icon tiles                            |
| `--peach-deep`   | `#FED7AA` | Card borders, body text on charcoal                    |
| `--body`         | `#6B5E55` | Body and secondary text                                |
| `--control`      | `#8A776B` | Form, chip and outline borders                         |

- **Contrast:** text pairings are chosen for at least 4.5:1, icons and control borders for at
  least 3:1. Orange `#F97316` is never used for text on a light background, and white text is
  never placed on it.
- **Type:** Fraunces (headings), DM Sans (body) and Space Grotesk (labels and numbers); sizes
  use `clamp()`.
- **Shape:** 16px radius on every card, panel and photo; 8px on buttons, inputs and badges.
- **Cards:** one shared `.card` style with a single accent — an orange line across the top.
- **Section labels:** one pill badge style, used above every section heading and in the hero.

## Motion

- **Reveal on scroll:** `[data-reveal]` elements fade and move in once, driven by an
  `IntersectionObserver`; each section's entrance is defined in `src/styles/themes.css`.
- **Hero:** four background clips, one per service, cross-fading as the caption changes every
  three seconds. The clips are skipped on narrow screens and when data saver is on; a still
  photo is shown instead.
- **Services:** the list stays in place while the image changes with the active service.
- **Products:** the section pins and the cards travel sideways as the page scrolls.
- **Scroll stories (sections 6 and 12):** `ScrollStory.jsx` paints 240 still frames on a canvas
  and lets scroll position choose the frame, so scrolling down plays forward and scrolling up
  plays backward. Frames cross-fade between steps, the first 30 load first and the rest follow,
  and nothing is fetched until the section is near. On desktop the section pins for the length
  of the story; on phones the picture sticks while the cards scroll past it.
- **Documentation:** cards stack on top of each other as they reach the top of the screen.
- **Reduced motion:** with `prefers-reduced-motion`, pinning, autoplay and frame scrubbing are
  off and all content is shown statically.

## Forms and validation

Three forms share one set of validators in `src/components/ui.jsx`:

- **Shipment & trade enquiry** (hero) — Export / Import / Logistics selector, transport mode,
  origin and destination country, cargo type, business email.
- **Business enquiry** (section 16) — name, company, email, phone, country, message, consent.
- **Feedback** (section 15) — name, company, relationship with Neon, star rating, feedback.

Fields are checked when they lose focus (once filled) and again on submit: required fields,
name and company format, email format, phone format, known country, and maximum lengths.
Errors appear under the field with an icon. Country fields use a searchable combobox that works
with keyboard and mouse. Every "enquire" button elsewhere on the page pre-selects the matching
enquiry type or product category and scrolls to the main form.

## Backend API

`server/index.js` serves the built site and exposes:

| Method | Endpoint          | Purpose                                   |
| ------ | ----------------- | ----------------------------------------- |
| POST   | `/api/enquiries`  | Hero enquiry panel and main enquiry form  |
| POST   | `/api/feedback`   | Feedback form                             |
| GET    | `/api/health`     | Liveness check                            |

Each request is validated server-side against a field whitelist (type, required, length, email
format), size-limited to 20 KB and rate-limited per IP. Valid submissions receive a reference
number and are appended to `server/data/enquiries.json` or `server/data/feedback.json`
(git-ignored). Invalid requests return `422` with per-field messages, which the forms display.

**Static hosting:** if the site is deployed without the Node server (for example GitHub Pages),
the forms detect that the API is unavailable, keep the submission in the browser's
`localStorage`, and say so in the confirmation message.

## Content notes

- **No fabricated claims.** The page shows no certifications, client names, shipment statistics
  or invented testimonials. Section 15 presents how Neon collects and verifies feedback, with a
  working feedback form, rather than made-up reviews.
- **Counters.** The animated figures in section 14 are counts of items listed on this page
  (services, product categories, supply-chain stages, transport modes), not performance
  statistics.
- **Contact details.** The brief supplies no address, phone number or email for Neon, so none
  were invented. All contact routes lead to the working enquiry form.

## Credits

- Photography from [Unsplash](https://unsplash.com), used under the Unsplash License.
- Hero clips and the stock-count footage in the warehousing frames from
  [Mixkit](https://mixkit.co), used under the Mixkit Stock Video Free License.
- The Procurement Network frames are cut from an AI-generated video (Google Gemini).
- Icons by [Lucide](https://lucide.dev) (ISC License).
- Typefaces: Fraunces, DM Sans and Space Grotesk, via Google Fonts (SIL Open Font License).
