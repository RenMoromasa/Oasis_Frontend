# OASIS — Orson Aerospace College and Technology Information System

Frontend prototype for the OACTI BSIT capstone. It runs entirely in the browser: all data is mock data held in React Context, with no backend.

**Stack:** React 19.2 · TypeScript 5.9 · Tailwind CSS 4 · Vite 7 · lucide-react

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build to dist/
```

**Demo student login:** `jm.reyes@oasis.edu.ph` / `oasis2026` (only `@oasis.edu.ph` accounts are accepted; the login page has a "Prototype: fill demo account" button).

The Student Portal follows the **OASIS-Wireframes** Figma file: design tokens live in `src/index.css` (`primary`, `accent`, `muted-foreground`, `link`, `surface`, Fraunces `font-display`), shared portal pieces in `src/components/portal/PortalUI.tsx`, and the portal dataset in `src/data/portalData.ts`.

State resets on page reload by design.

## Structure

```
src/
├─ types/oasis.ts              Domain interfaces (Student, Course, Announcement, Document, Payment, LicensureRegistration…)
├─ data/mockData.ts            Mock data: curriculum, schedule, grades, fees, CAAP slots, FAQ, chatbot intents
├─ context/OASISContext.tsx    Auth, documents, payments, licensure reservations, notifications, toasts
├─ lib/                        router.tsx (hash router), format.ts (currency, dates, grade computation)
├─ components/
│  ├─ ui/                      Button, Badge/StatusBadge, Card, Modal, Dropdown/SelectDropdown, Table, Tabs,
│  │                           FormField, FileDropzone, Pagination, MetricCard, ToastViewport, Brand
│  ├─ layouts/                 PublicLayout, StudentPortalLayout
│  ├─ general/                 ChatbotWidget (AERO helpdesk), CalendarMonth
│  ├─ payments/                ProofOfPaymentFields, QRPreview
│  └─ licensure/               ExamPermit, Barcode
└─ pages/
   ├─ general/                 Home, Programs (curriculum viewer), Admissions + Apply, Announcements, Events, FAQ, Login
   ├─ portal/                  Dashboard, Profile, Study Load, Schedule, Grades, Documents, Payments
   └─ licensure/               LicensureInfo, RegistrationWizard (4 steps), ReservationStatus (+ printable permit)
```

## Routes (hash-based)

| Public | Portal (requires login) |
|---|---|
| `#/` · `#/programs[/AMT\|/AVT]` · `#/admissions` · `#/admissions/apply` | `#/portal` · `#/portal/profile` · `#/portal/announcements` · `#/portal/study-load` · `#/portal/schedule` |
| `#/announcements` · `#/events` · `#/faq` · `#/login` | `#/portal/grades` · `#/portal/assessments` · `#/portal/records` · `#/portal/prospectus` · `#/portal/calendar` |
| `#/licensure` · `#/licensure/register` · `#/licensure/status` | `#/portal/enrollment` · `#/portal/balance` · `#/portal/payments` · `#/portal/requirements` · `#/portal/licensure` |

## Prototype-only controls

Buttons marked **"Demo"** / **"Verify (demo)"** stand in for registrar, accounting, and licensure staff actions, since there is no admin side yet:
- Documents → View → *Simulate Registrar Verification*
- Payments → *Verify (demo)* issues an OR number
- Reservation Status → *Verify payment* → *Approve & release permit*

The GCash/bank QR code and the permit barcode only look like the real thing; neither can be scanned.

## Porting to Next.js

The components have no Vite-specific code. To port: copy `src/` into the project, add `'use client'` to `OASISContext.tsx` and the page files, move the `@theme` block from `src/index.css` into your global stylesheet, and replace `lib/router.tsx` with `next/link` + App Router pages.
