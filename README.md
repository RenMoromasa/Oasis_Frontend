# OASIS — Orson Aerospace College and Technology Information System

Frontend prototype for the OACTI BSIT capstone. It runs entirely in the browser with no backend: data comes from a mock API (`src/lib/api.ts`) that responds with realistic latency, so loading, caching, and failure behave as they will against the real server.

**Stack:** React 19.2 · TypeScript 5.9 · Tailwind CSS 4 · Vite 7 · lucide-react

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build to dist/
```

**Demo student login:** `jm.reyes@oasis.edu.ph` / `oasis2026` (only `@oasis.edu.ph` accounts are accepted; the login page has a "Prototype: fill demo account" button).

**Staff panels:** the login page has one-click **Administrator**, **Registrar**, and **Accounting** buttons; inside a panel, *Switch Role* jumps between them.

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
├─ context/OASISContext.tsx    Auth, licensure reservations, applications, notifications, toasts (optimistic writes)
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

| Public | Portal (requires login) |
|---|---|
| `#/` · `#/programs[/AMT\|/AVT]` · `#/admissions` · `#/admissions/apply` | `#/portal` · `#/portal/profile` · `#/portal/announcements` · `#/portal/study-load` · `#/portal/schedule` |
| `#/announcements` · `#/events` · `#/faq` · `#/login` | `#/portal/grades` · `#/portal/assessments` · `#/portal/records` · `#/portal/prospectus` · `#/portal/calendar` |
| `#/licensure` · `#/licensure/register` · `#/licensure/status` · `#/apply/*` | `#/portal/enrollment` · `#/portal/balance` · `#/portal/payments` · `#/portal/requirements` · `#/portal/licensure` |

## Prototype-only controls

Buttons marked **"Demo"** / **"Verify (demo)"** stand in for registrar, accounting, and licensure staff actions, since there is no admin side yet:
- Documents → View → *Simulate Registrar Verification*
- Payments → *Verify (demo)* issues an OR number
- Reservation Status → *Verify payment* → *Approve & release permit*

The GCash/bank QR code and the permit barcode only look like the real thing; neither can be scanned.

## Porting to Next.js

The components have no Vite-specific code. To port: copy `src/` into the project, add `'use client'` to `OASISContext.tsx` and the page files, move the `@theme` block from `src/index.css` into your global stylesheet, and replace `lib/router.tsx` with `next/link` + App Router pages.
