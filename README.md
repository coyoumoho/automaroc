# AutoMaroc — Multi-Tenant Car Rental Platform 🇲🇦

A complete, production-ready, multi-tenant car rental web platform for Morocco.
Public marketplace + per-agency storefronts + unified auth + Super Admin
dashboard + 14-day trial gating — all persisted in localStorage/IndexedDB-ready
storage through a clean service layer, so a real backend (Supabase, Firebase,
MySQL…) can be plugged in later without touching the UI.

![AutoMaroc](public/images/hero.jpg)

## ✨ Features

**Public showcase (Arabic RTL default · French · English · Light/Dark)**
- Photographic hero (Casablanca sunset, Hassan II Mosque) with the angled navy
  checklist panel + red stripe, exactly as the reference design
- White search bar straddling the hero edge (car type / pickup date / return
  date / city)
- Full fleet browser: pickup & drop-off locations, dates, category,
  transmission, price range, sorting
- Vehicle cards → detail modal → booking inquiry flow with price estimate,
  booking reference and WhatsApp quick-confirm
- Trust strip, “Why choose AutoMaroc” card with CSS dashboard mockup, agency
  CTA banner, FAQ, Contact section (email + direct WhatsApp button) and navy
  footer

**Unified authentication (single login portal)**
- Super Admin: `touilebabdelmounim74@gmail.com` / `12345` (changeable from the
  dashboard, persisted)
- Agencies register through the same portal and land on their own dashboard
- Seeded agencies for evaluation: `contact@atlascars.ma`, 
  `reservations@casaprestige.ma`, `info@sahararent.ma` — password `agency123`

**14-day trial & expiration gate**
- Every new agency gets a 14-day trial tracked from registration
- On expiry, the agency dashboard **and** storefront lock behind a clean
  renewal screen with the Super Admin's email + WhatsApp (pre-filled renewal
  message via `https://wa.me/212621862014`)

**Super Admin master dashboard**
- Approve / suspend / activate agencies, extend trials (+14/+30/+90 or
  unlimited), delete tenants (with their data)
- Fleet counts, bookings, trial countdowns and contact details across all
  tenants
- Platform settings: name, contact email, support WhatsApp, and Super Admin
  email/password change
- One-click storefront preview for any agency

**Agency self-service dashboard**
- Brand & profile: name, description, logo & hero upload (local, compressed
  Base64) or URL, contact email, WhatsApp (auto-updates every `wa.me` link),
  phone, address, city, currency (MAD default, EUR/USD)
- Fleet CRUD with image upload / URL / ready-made category placeholders,
  availability toggle
- Bookings management with filters, status workflow, customer WhatsApp
  contact and **A4-printable / PDF-friendly booking summaries**
- Appearance: default storefront theme (light/dark) and custom accent color

## 🧱 Tech stack

| Layer     | Choice                                        |
| --------- | --------------------------------------------- |
| Framework | React 18 + TypeScript (strict) + Vite 5       |
| Styling   | Tailwind CSS 3 (dark mode via `class`)        |
| Routing   | react-router-dom `HashRouter` (static-host safe) |
| Icons     | lucide-react                                  |
| Data      | localStorage through a swappable adapter (`src/services/storage.ts`) |

Static export (`vite build`) with relative base (`./`) + hash routing means the
app runs on GitHub Pages, Hostinger, Netlify drop, or any static host with
**zero server configuration**.

## 📁 Project structure

```
automaroc/
├── index.html                  # Entry (fonts, RTL by default, SEO meta)
├── package.json
├── vite.config.ts              # base './' → deployable anywhere
├── tsconfig.json / tsconfig.node.json
├── tailwind.config.js          # Brand colors (#E11B2E, navy #1B2437…) + accent CSS var
├── postcss.config.js
├── public/
│   ├── favicon.svg
│   ├── .nojekyll               # For GitHub Pages
│   └── images/                 # Hero, CTA, agency banners + 12 fleet photos
└── src/
    ├── main.tsx / App.tsx      # Router, layouts, role guards
    ├── types.ts                # Domain models
    ├── i18n/                   # ar (default) / fr / en dictionaries + provider
    ├── services/
    │   ├── storage.ts          # PersistenceAdapter + localStorage impl
    │   └── seed.ts             # First-run data (admin, 3 agencies, fleet…)
    ├── store/AppStore.tsx      # App state, auth, trials, toasts, theme
    ├── utils/                  # money/date/phone/whatsapp, image resize, placeholders
    ├── components/              # Navbar, Hero, SearchBar, TrustStrip,
    │   ├── ui/                 #   Logo, Modal, Toasts, ImageUpload, ConfirmDialog
    │   └── dashboard/          #   Shell, TrialGate, StatCard
    └── pages/
        ├── HomePage.tsx        # Showcase sections
        ├── AgencyStorePage.tsx # Tenant storefront (locked/pending states)
        ├── AuthLayout / LoginPage / RegisterPage / NotFoundPage
        ├── admin/AdminDashboard.tsx
        └── agency/             # Dashboard, FleetManager, BookingsManager (print), Settings
```

## 🚀 Run locally

```bash
cd automaroc
npm install
npm run dev        # → http://localhost:5173
```

Build & preview the production bundle:

```bash
npm run build      # tsc --noEmit (zero TS errors) + vite build → dist/
npm run preview    # → http://localhost:4173
```

## 🔐 Accounts

| Role        | Email / password                                | Where                            |
| ----------- | ----------------------------------------------- | -------------------------------- |
| Super Admin | `touilebabdelmounim74@gmail.com` / `12345`       | `#/login` → routed to `/admin`   |
| Agency      | `contact@atlascars.ma` / `agency123`             | `#/login` → routed to `/dashboard` |
| Agency      | `reservations@casaprestige.ma` / `agency123`     | 〃                                |
| Agency      | `info@sahararent.ma` / `agency123`               | 〃                                |

All data lives in your browser's localStorage (keys `automaroc:*`). To reset
the platform to its initial state, clear the site data or run:

```js
Object.keys(localStorage).filter(k => k.startsWith('automaroc:')).forEach(k => localStorage.removeItem(k));
```

## 🌍 Deployment

### GitHub Pages (automatic via Actions)

1. Create a repository and push the project.
2. In the repo → **Settings → Pages → Build and deployment → Source: GitHub
   Actions**.
3. Add `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with: { path: dist }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

Push to `main` — the site goes live at
`https://<username>.github.io/<repo>/`. Nothing else to configure: the build
already uses a relative base and hash routing.

### GitHub Pages (manual)

```bash
npm run build
npx gh-pages -d dist        # requires a "gh-pages" branch setup
```

### Hostinger (or any cPanel host)

```bash
npm run build
```

Then upload **the contents of `dist/`** to `public_html/` via File Manager or
FTP. That's all — no Node.js, no .htaccess rewrites (hash routing), no server.

### Netlify / Vercel

Drag-and-drop the `dist/` folder (Netlify) or import the repo (Vercel) with
build command `npm run build`, output directory `dist`.

## 🔌 Plugging a real backend later

All reads/writes go through `PersistenceAdapter` in
`src/services/storage.ts` (`get` / `set` / `remove`). To move to Supabase or
Firebase, implement the adapter (or the higher-level typed accessors) against
your database and swap `localAdapter` — no component changes required. The
`AppStore` actions (login, registerAgency, extendSubscription, saveVehicle,
createBooking…) map 1:1 to future REST endpoints.

## 🧪 Verified flows

- Public showcase rendering (AR/EN/FR, light/dark, mobile)
- Unified login → role-based routing (admin / agency)
- Agency registration → 14-day trial → dashboard with pending-approval notice
- Trial expiry → locked dashboard + storefront with renewal contacts
- Admin: approve / suspend / extend / unlimited / delete, storefront preview
- Super Admin email + password change (persisted)
- Fleet CRUD with image upload/URL/placeholder, availability toggle
- Booking inquiry end-to-end + agency bookings manager + A4 print summary
- Agency brand settings: WhatsApp change updates all storefront `wa.me` links
