# Little Toddlers Nursery — Website + School ERP

Website and school management system for **Little Toddlers Nursery**, near the Church, Cunchelim, Mapusa, Goa.

- **Public website** (`/`): a playful nursery-themed landing page with the programs (Playgroup, Nursery, LKG, UKG, Daycare), why parents choose the school, a day's timeline, gallery, news & events, an **admission enquiry form** that saves straight into the ERP, map and WhatsApp button.
- **Staff ERP** (`/app`): same UI system as MITK Campus ERP. It has a glass sidebar and topbar, gradient stat cards, Sora/Manrope fonts and light/dark mode.

## Modules (Phase 1)

| Module | What it does |
|---|---|
| Dashboard | Children enrolled, present today, open enquiries, fees collected/outstanding, attendance trend, children by class, follow-ups, notice board |
| Enquiries | Website + walk-in + phone leads, status pipeline, follow-up dates, call / WhatsApp buttons, **one-click Admit** → student record, Excel export |
| Students | Full child profile (parents, authorised pickup, allergies, medical notes, blood group), class filters, profile drawer with attendance and dues, Excel export |
| Attendance | Mark a class in seconds (P / A / Late / Leave, “all present”), WhatsApp absent children's parents, monthly report + Excel register |
| Fees & receipts | Generate monthly invoices for every child in one click, one-off invoices, UPI / cash collection, **A5 PDF receipts**, dues list with WhatsApp reminders, Excel export |
| Notices & WhatsApp | Post notices (holiday, event, fees, health), show them on the website, send to parents via WhatsApp (group share, copy, or per-parent) |
| Team & settings | Staff accounts and roles, invite teachers, school details, **load / remove sample data** |

## Roles

| Role | Access |
|---|---|
| `admin`: Principal / Owner | Everything |
| `teacher` | Enquiries, students, attendance, notices (no fees, no team) |
| `user` | Signed up but not approved yet. Sees a “waiting for approval” screen |

Access is enforced by Base44 row-level security on every entity, not only in the UI.

## Stack

React 18 + Vite + Tailwind + shadcn/ui + framer-motion + recharts. Data, auth and hosting run on **Base44** (app `6b18e25ed56f5a4efa864c47`).
The app calls the Base44 API through same-origin `/api/*` requests:

- **Vercel:** `vercel.json` rewrites `/api/*` to the Base44 app.
- **Base44 hosting:** serves `/api` natively.
- **Local dev:** `vite.config.js` proxies `/api`.

Entities: `Enquiry`, `Student`, `FeeInvoice`, `Payment`, `Attendance`, `Notice` (+ built-in `User` with roles `admin` / `teacher` / `user`).

## Deploy

**Vercel**, once: on vercel.com, choose *Add New → Project*, import `omp72103/little-toddlers-nursery` and keep the defaults (Vite, `npm run build`, `dist`). After that, every push to `main` deploys automatically. `vercel.json` already proxies `/api` to Base44, so you don't need any environment variables.

**Base44 hosting**: build the site and publish it to the Base44 app with the Base44 CLI:

```bash
npm install && npm run build
npx base44 link        # pick "Little Toddlers Nursery" (6b18e25ed56f5a4efa864c47)
npx base44 site deploy # uploads ./dist to https://little-toddlers-nursery-fa864c47.base44.app
```

**First login**: open `/login` and create an account with the Base44 owner email (or sign in if it already exists). Then open *Team & settings*, give teachers the **Teacher** role and, if you want, click **Load sample data**.

## Run locally

```bash
npm install
npm run dev
```

## Customise

School name, phone, WhatsApp number, UPI ID, address, hours and default fees live in `src/lib/config.js`. The current values are **placeholders**.
