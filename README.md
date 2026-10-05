# OASIS — Orson Aerospace College and Technology Information System

Frontend prototype for the OACTI BSIT capstone. It runs entirely in the browser with no backend: data comes from a mock API (`src/lib/api.ts`) that responds with realistic latency, so loading, caching, and failure behave as they will against the real server.

**Stack:** React 19.2 · TypeScript 5.9 · Tailwind CSS 4 · Vite 7 · lucide-react

## Getting started

### 1. Requirements

- **Node.js 20.19 or newer** (check with `node -v`). Download the LTS version from https://nodejs.org if needed.
- **Git** (check with `git --version`).
- A modern browser (Chrome, Edge, Firefox, or Safari).

### 2. Get the code

```bash
git clone https://github.com/RenMoromasa/Oasis_Frontend.git
cd Oasis_Frontend
```

> Tip: keep the project **outside** OneDrive/Dropbox/Google Drive folders. Cloud sync can corrupt the hidden `.git` folder.

### 3. Install dependencies

```bash
npm ci
```

`npm ci` installs the exact versions from `package-lock.json`. Use `npm install` only when adding or updating packages.

### 4. Run the app

```bash
npm run dev
```

Open **http://localhost:5173**. The page reloads automatically when you save a file. Stop the server with **Ctrl + C**.

### 5. Other commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server (http://localhost:5173) |
| `npm run build` | Type-check, then build the production site into `dist/` |
| `npm run preview` | Serve the built `dist/` folder locally to test the production build |
| `npm run typecheck` | Type-check only |

`dist/` is a static site: upload it to any static host (Netlify, Vercel, GitHub Pages, or a plain web server). No server rewrites are needed because routing uses `#/` URLs.

### Troubleshooting

| Problem | Fix |
|---|---|
| `npm ci` fails or shows engine warnings | Update Node.js to 20.19+ and run `npm ci` again. |
| Port 5173 is already in use | Close the other dev server, or run `npm run dev -- --port 5174`. |
| Blank page or stale UI after pulling changes | Stop the server, run `npm ci`, then `npm run dev`; hard-refresh the browser (Ctrl + Shift + R). |
| Signed out after a refresh | Expected: this prototype keeps all data in memory and resets on reload. |

## Demo accounts

| Who | How to sign in |
|---|---|
| Student | Go to `#/login`, click **"Prototype: fill demo account"** (`jm.reyes@oasis.edu.ph` / `oasis2026`), then **Sign In**. Only `@oasis.edu.ph` accounts are accepted. |
| Administrator / Registrar / Accounting | On `#/login`, click **Administrator**, **Registrar**, or **Accounting** under *Staff panels*. Inside a panel, **Switch Role** (bottom of the sidebar) jumps between roles. |

## Demo walkthrough

A 5-minute path that shows how the modules connect:

1. **Apply as a new student.** Open `#/apply` → pick a program → *Course Selection* → **Proceed to Apply**. Fill the 7 steps with any test data (upload any small image for each document and the receipt) and submit. Note the `APP-2026-…` reference number.
2. **Track the application.** Click **Track My Application**; the status shows *Pending*.
3. **Approve it as the Registrar.** Go to `#/login` → **Registrar** → *Applicants*. Open the new applicant, tick *Docs Verified* and *Payment Verified*, then **Approve**. A student record is created (see *Student Records*).
4. **Check the tracker again.** `#/apply/track` with the same reference now shows *Approved* and the new student number.
5. **Confirm a payment as Accounting.** **Switch Role → Accounting** → *Payment Processing* → confirm a *Pending* payment (✓). An official receipt is issued and the student’s balance drops in *Fee Assessment*; print it from *Official Receipts*.
6. **Change a fee as the Administrator.** **Switch Role → Administrator** → *Fee Configuration* → edit a fee. Every assessment, and the fee statement applicants see, updates immediately.
7. **Use the student portal.** Sign in as the student; try *Requirements* (upload a document), *Announcements* (marks as read), and *Profile → Edit*.
8. **Reserve a licensure exam.** `#/licensure/register` → choose an exam → enter details → pay (any reference + image) → print the exam slip; track it at `#/licensure/status`.

The Student Portal follows the **OASIS-Wireframes** Figma file: design tokens live in `src/index.css` (`primary`, `accent`, `muted-foreground`, `link`, `surface`, Fraunces `font-display`), shared portal pieces in `src/components/portal/PortalUI.tsx`, and the portal dataset in `src/data/portalData.ts`.

State resets on page reload by design.

## Loading, caching & optimistic updates

No extra dependencies. Everything is built on React 19 (`Suspense`, `use`, `lazy`).

| Piece | Where | What it does |
|---|---|---|
| Query cache | `src/lib/query.ts` | TanStack-style `useSuspenseQuery` / `useQuery` / `useMutation`. Data stays fresh for 2–5 min (`staleTime`) and unused entries are dropped after 10 min (`gcTime`). There is no refetch on window focus; stale data is shown instantly and revalidated in the background. In-flight requests are de-duplicated. |
| Query definitions | `src/lib/queries.ts` | One place for every key, fetcher and cache time (`['portal', 'grades']`, `['public', 'faqs']`, …). |
| Mock API | `src/lib/api.ts` | Async functions with 280–800 ms latency. Replace their bodies with `fetch()` calls when the backend exists. |
| Routes | `src/routes.tsx` | Each route has a code-split page, a matching skeleton, and the queries it needs. The queries start in parallel when the route opens or a link to it is hovered or focused. Page code is preloaded when the browser is idle. |
| Skeletons | `src/components/ui/Skeleton.tsx`, `src/components/skeletons/*` | Shimmer primitives plus one skeleton per data page. Each skeleton uses the real page frame and row heights, so content arrives without layout shift. |
| Optimistic writes | `src/hooks/usePortalMutations.ts`, `OASISContext.tsx` | Requirement uploads, read receipts, notifications, profile edits, applications and licensure reservations update the UI immediately. On failure they roll back to the saved snapshot and show an error toast. |
| Tooltips | `src/components/ui/Tooltip.tsx`, `IconButton.tsx` | Accessible tooltips on every icon-only control. They appear after a 175 ms hover delay, immediately on keyboard focus, and close on leave, click or Esc. |
| Error boundary | `src/components/ui/ErrorBoundary.tsx` | A failed page load shows a retry card instead of a blank screen. |

**Testing these behaviours** (in the browser console):

```js
sessionStorage.setItem('oasis:latency-ms', '3000')      // slow network: inspect skeletons
sessionStorage.setItem('oasis:simulate-failure', '1')   // writes fail: watch optimistic rollback
sessionStorage.clear()                                    // back to normal
```

DevTools → Network → **Offline** makes every request fail, which shows the error boundary and its retry.

## Structure

```
src/
├─ types/oasis.ts              Domain interfaces (Student, Course, Announcement, Document, Payment, LicensureRegistration…)
├─ data/mockData.ts            Mock data: curriculum, schedule, grades, fees, CAAP slots, FAQ, chatbot intents
├─ context/OASISContext.tsx    Student & staff sessions, licensure reservations, notifications, toasts (optimistic writes)
├─ lib/                        router.tsx (hash router + link prefetch), query.ts (cache), queries.ts, api.ts (mock API),
│                              format.ts (currency, dates, grade computation)
├─ hooks/                      useData.ts (page data hooks), usePortalMutations.ts (optimistic mutations)
├─ data/staffData.ts           Staff-panel records: applicants, students, payments, fees, staff/RBAC, audit log…
├─ hooks/useStaff.ts           Staff list hooks with optimistic edits
├─ routes.tsx                  Route table: lazy pages, skeletons, queries to prefetch
├─ components/
│  ├─ ui/                      Button, Badge/StatusBadge, Card, Modal, Dropdown/SelectDropdown, Table, Tabs,
│  │                           FormField, FileDropzone, Pagination, MetricCard, ToastViewport, Brand,
│  │                           Skeleton, Tooltip, IconButton, ErrorBoundary
│  ├─ skeletons/               PortalSkeletons, PublicSkeletons (one per data page)
│  ├─ layouts/                 PublicLayout, StudentPortalLayout, StaffLayout, ApplyLayout
│  ├─ staff/                   StaffUI (stat cards, panels, filters, bar/line/donut charts, toggle)
│  ├─ general/                 ChatbotWidget (AERO helpdesk), CalendarMonth
│  ├─ payments/                ProofOfPaymentFields, QRPreview
│  └─ licensure/               ExamPermit, Barcode
└─ pages/
   ├─ general/                 Home, Programs (curriculum viewer), Admissions, Announcements, Events, FAQ, Login
   ├─ portal/                  Dashboard, Profile, Announcements, Study Load, Schedule, Grades, Assessments, Records,
   │                           Prospectus, Calendar, Enrollment, Balance, Payment History, Requirements
   ├─ apply/                   Applicant flow (process, program tabs, application form, tracker)
   ├─ staff/                   admin/, registrar/, accounting/, shared/ (inquiries, announcements)
   └─ licensure/               LicensureInfo, ExamReservation (4 steps + slip), ReservationStatus (+ printable permit)
```

## Modules

| Module | Entry | What it covers |
|---|---|---|
| Public website | `#/` | Programs, admissions info, announcements, events, calendar, FAQ, contact |
| Applicant flow | `#/apply` | Admission process, program curriculum / fees / course selection with a live SOA, 7-step application form, confirmation, status tracker |
| Student portal | `#/portal` | Dashboard, profile, academics, enrollment, finance, requirements |
| Licensure | `#/licensure/register` | 4-step CAAP exam reservation with printable exam slip; status at `#/licensure/status` |
| Administrator | `#/admin` | Dashboard, inquiries (with AI assistant), announcements, staff accounts & RBAC matrix, academic management, fee configuration, system config, reports, security & audit |
| Registrar | `#/registrar` | Dashboard, applicants (approve → creates the student record), student records, enrollment processing, requirement tracking, inquiries, announcements |
| Accounting | `#/accounting` | Dashboard, fee assessment, payment processing (confirm/reject → issues OR, updates balance), payment history (CSV), official receipts (print) |

The modules share one mock database (`src/lib/api.ts`), so actions carry across: an application submitted at `#/apply` appears in Registrar → Applicants; approving it creates a student record and shows the student number on the applicant’s tracker; confirming a payment in Accounting issues a receipt and lowers that student’s balance everywhere; Admin fee changes update every assessment and the applicant SOA.

## Routes (hash-based)

Staff panels (require a staff sign-in): `#/admin/…` · `#/registrar/…` · `#/accounting/…` (see each panel’s sidebar).

| Public | Portal (requires login) |
|---|---|
| `#/` · `#/programs[/AMT\|/AVT]` · `#/admissions` · `#/apply` · `#/apply/track` | `#/portal` · `#/portal/profile` · `#/portal/announcements` · `#/portal/study-load` · `#/portal/schedule` |
| `#/announcements` · `#/events` · `#/faq` · `#/login` | `#/portal/grades` · `#/portal/assessments` · `#/portal/records` · `#/portal/prospectus` · `#/portal/calendar` |
| `#/licensure` · `#/licensure/register` · `#/licensure/status` · `#/apply/*` | `#/portal/enrollment` · `#/portal/balance` · `#/portal/payments` · `#/portal/requirements` · `#/portal/licensure` |

## Prototype-only controls

- The **Staff panels** buttons on the login page skip real staff authentication.
- On *Reservation Status*, **Verify payment** → **Approve & release permit** stand in for Licensure Unit actions.
- File uploads stay in the browser; nothing is sent anywhere.

The GCash/bank QR code and the permit barcode only look like the real thing; neither can be scanned.

## Porting to Next.js

The components have no Vite-specific code. To port: copy `src/` into the project, add `'use client'` to `OASISContext.tsx` and the page files, move the `@theme` block from `src/index.css` into your global stylesheet, and replace `lib/router.tsx` with `next/link` + App Router pages.
