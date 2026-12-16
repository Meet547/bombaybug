# Bombay Bug — Website & Site Studio

This repository contains the **Bombay Bug** public website and **Site Studio** (the built-in dashboard for editing images, text, links, fonts, and viewing analytics & enquiries).

---

## Quick Start (Run Locally in 3 Steps)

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
   *(Replace `123456` with any 6-digit numeric password of your choice.)*

4. **Open in your browser:**
   - **Public Website:** `http://localhost:4173/`
   - **Site Studio Dashboard:** `http://localhost:4173/dashboard/`

---

## Hosting Online (Production Setup)

Host this on any platform that supports **Node.js 22.13+** (such as **Railway**, **Render**, **Fly.io**, **DigitalOcean**, or a **VPS**).

### 1. Build & Start Commands
- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`

### 2. Environment Variables
Set these in your hosting provider's dashboard:

| Variable | Required | Description |
| :--- | :--- | :--- |
| `STUDIO_PASSWORD` | **Yes** | 6-digit numeric password to sign in to `/dashboard/`. |
| `HOST` | **Yes** (most hosts) | Set to `0.0.0.0` so the server accepts external traffic. |
| `PORT` | Auto / Optional | Most hosts set `PORT` automatically (defaults to `4173`). |
| `STUDIO_DATA_DIR` | **Recommended** | Path to a persistent disk/volume (e.g., `/data/studio`). Defaults to `.studio-data/`. |
| `WEB3FORMS_ACCESS_KEY` | Optional | Your Web3Forms key if you want contact form enquiries forwarded to your email. |

> **Important:** Always mount `STUDIO_DATA_DIR` to a **persistent volume/disk** on your host. This stores the SQLite database containing your uploaded images, published text/link/font edits, analytics, and enquiries so nothing is lost when you redeploy.

> **HTTPS & Proxy:** Serve both the website and `/dashboard/` on the same HTTPS domain, and ensure your reverse proxy preserves the `Host` header.

---

## Using Site Studio (`/dashboard/`)

- **Overview:** View page views, visits, top pages, and enquiries (7-day or 30-day reports in IST).
- **Inbox:** Read contact form submissions. Enquiries are always saved in Studio, and optionally forwarded via Web3Forms.
- **Images:** Search or filter by page, click **Replace image**, upload a file, and click **Publish**. Use **Restore original** anytime to revert.
- **Text & Links:** Filter by page or search for any headline, paragraph, button, or link, click **Edit**, and **Publish**.
- **Fonts:** Preview typography variables, pick a replacement font or upload a `.woff2` file, and **Publish**.

---

## Local Development Mode

For active development with hot-reload:
```bash
npm run dev
```
- Website: `http://localhost:5173/`
- Dashboard: `http://localhost:5173/dashboard/` (password-free on localhost when `STUDIO_PASSWORD` is not set)

---

## Verify Everything Works

To run the full end-to-end browser test suite (public pages, animations, contact form, and Site Studio dashboard):
```bash
npx playwright install chromium
npm test
```

---

## Export as Client-Ready ZIPs

To package the built site and dashboard into clean, zero-dependency ZIP files (with no local data or `.env` files):
```bash
npm run package:release
```
This outputs `Bombay-Bug-Website.zip` and `Bombay-Bug-Dashboard.zip` in `release/`.
