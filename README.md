# Bombay Bug — Website & Site Studio

This repository contains the **Bombay Bug** public website and **Site Studio** (the built-in CMS dashboard for managing projects, images, text, links, fonts, analytics, and contact enquiries).

---

## Project Structure

```text
├── bombay-bug-react/      # Public React + Vite website
│   └── src/
│       ├── components/    # Hero 3D ribbon, Work showcase, Navbar, Footer, Contact drawer
│       ├── pages/         # Home, About, Work, WorkProject, ServicePage, Contact, Privacy, 404
│       ├── studio/        # Live settings sync, content catalog, media catalog, fonts
│       └── styles/        # Page-specific & polish stylesheets (incl. not-found.css, work-project.css)
├── dashboard/             # Site Studio CMS dashboard (/dashboard/)
│   ├── Overview.jsx       # Traffic chart, top pages, and recent enquiries
│   ├── Inbox.jsx          # Contact brief submissions & delivery status
│   ├── Projects.jsx       # Create, edit, publish, and manage Work case studies
│   ├── Appearance.jsx     # Image replacement & font management
│   └── Content.jsx        # Page-by-page Text & Links editor
├── server/                # Node.js HTTP + SQLite backend (site.js, studio.js, start.js)
├── tests/                 # Playwright end-to-end test suite (dashboard, site, server)
├── scripts/               # Release packaging & verification scripts
├── index.html             # Public website entry
└── vite.config.js         # Multi-entry Vite config (site + dashboard)
```

---

## Quick Start (Run Locally)

**Requirement:** [Node.js 22.13 or newer](https://nodejs.org/)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Build the website and dashboard:**
   ```bash
   npm run build
   ```

3. **Set your dashboard password and start the server:**
   ```bash
   STUDIO_PASSWORD=123456 npm start
   ```
   *(If omitted, the default local Studio password is `777777`.)*

4. **Open in your browser:**
   - **Public Website:** `http://localhost:4173/`
   - **Site Studio Dashboard:** `http://localhost:4173/dashboard/`

---

## Using Site Studio (`/dashboard/`)

- **Overview:** View consented page views, distinct visits, top pages (including `/work/<slug>` case studies), and enquiries (7-day or 30-day IST reports).
- **Inbox:** Read contact form submissions. Enquiries are always saved in Studio's SQLite database and optionally forwarded via Web3Forms.
- **Projects:** Add, edit, publish/unpublish, and manage Work case studies with cover media, process steps, outcomes, galleries, and testimonials.
- **Images:** Search or filter by page, click **Replace image**, upload PNG/JPEG/WebP/GIF/AVIF, and click **Publish**. Use **Restore original** anytime to revert.
- **Text & Links:** Filter by page or search any headline, paragraph, button, or link across Home, About, Work, Services, Contact, Privacy, and Shared navigation/footer, click **Edit**, and **Publish**.
- **Fonts:** Preview typography variables, pick a replacement font family or upload a `.woff2` file, and **Publish**.

---

## Website Pages & Features

- **Home (`/`):** Interactive 3D hero ribbon, 3D wordmark, algorithm showcase, curved 3D selected work showcase, pinned *What We Do* deck, *Gen-Z Way* gallery, and *Our Approach*.
- **Work (`/work` & `/work/:slug`):** Filterable portfolio by Industry & Service with smooth open/close animations, plus full case study pages with pinned outcomes.
- **Services (`/branding`, `/tech`, `/automation`, `/marketing`), About (`/about`), Contact (`/contact-us`), Privacy (`/privacy-terms`):** Full responsive pages with GSAP scroll choreography.
- **Custom 404 (`*`):** On-brand dark-forest 404 page showing the missed route, illustration, rolling *Back to home* CTA, quick navigation chips, and direct *Let's Talk* contact trigger.

---

## Local Development Mode

For active development with hot-reload:
```bash
npm run dev
```
- **Website:** `http://localhost:5173/`
- **Dashboard:** `http://localhost:5173/dashboard/`

---

## Hosting Online (Production Setup)

Host on any platform supporting **Node.js 22.13+** (Railway, Render, Fly.io, DigitalOcean, or a VPS).

- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`

| Variable | Required | Description |
| :--- | :--- | :--- |
| `STUDIO_PASSWORD` | **Yes** | 6-digit numeric password to sign in to `/dashboard/`. |
| `HOST` | **Yes** (most hosts) | Set to `0.0.0.0` so the server accepts external traffic. |
| `PORT` | Auto / Optional | Server port (defaults to `4173`). |
| `STUDIO_DATA_DIR` | **Recommended** | Path to a persistent volume (e.g., `/data/studio`). Defaults to `.studio-data/`. |
| `WEB3FORMS_ACCESS_KEY` | Optional | Web3Forms key for email forwarding of contact enquiries. |

---

## Verify & Export

Run the production build and Playwright end-to-end tests:
```bash
npx playwright install chromium
npm test
```

Package clean client-ready ZIPs (`Bombay-Bug-Website.zip` and `Bombay-Bug-Dashboard.zip` in `release/`):
```bash
npm run package:release
```
