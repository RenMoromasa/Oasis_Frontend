import { lazy, type ComponentType, type ReactNode } from 'react';
import { PortalPageSkeleton, AcademicRecordsSkeleton, AssessmentsSkeleton, BalanceSkeleton, CalendarSkeleton, DashboardSkeleton, EnrollmentSkeleton, GradesSkeleton, PaymentHistorySkeleton, PortalAnnouncementsSkeleton, ProspectusSkeleton, RequirementsSkeleton, ScheduleSkeleton, StudyLoadSkeleton } from './components/skeletons/PortalSkeletons';
import { StaffPageSkeleton } from './components/skeletons/StaffSkeletons';
import { AnnouncementsSkeleton, EventsSkeleton, FAQSkeleton, ProgramsSkeleton, PublicPageSkeleton, SchoolCalendarSkeleton } from './components/skeletons/PublicSkeletons';
import { portalQueries, publicQueries } from './lib/queries';
import { prefetchQuery, type QueryOptions } from './lib/query';
import type { StaffCollection } from './lib/api';
import { staffQuery } from './hooks/useStaff';
import { HomePage } from './pages/general/HomePage';

/* ─────────────────────────────────────────────────────────────
   Route table. Each route declares:
   - its page (code-split with React.lazy, except the landing page),
   - the skeleton shown while its code or data loads,
   - the queries it needs, so they can all start in parallel the
     moment the route is entered or a link to it is hovered.
   ───────────────────────────────────────────────────────────── */

export interface RouteDef {
  render: () => ReactNode;
  skeleton: ComponentType;
  preload: () => Promise<unknown>;
  queries?: QueryOptions<unknown>[];
}

/** React.lazy for named exports, with a `preload()` handle for prefetching. */
function lazyPage<P extends object>(loader: () => Promise<ComponentType<P>>) {
  const load = () => loader().then((Component) => ({ default: Component }));
  return Object.assign(lazy(load), { preload: load });
}

const AboutPage = lazyPage(() => import('./pages/general/AboutPages').then((m) => m.AboutPage));
const HistoryPage = lazyPage(() => import('./pages/general/AboutPages').then((m) => m.HistoryPage));
const VisionMissionPage = lazyPage(() => import('./pages/general/AboutPages').then((m) => m.VisionMissionPage));
const SchoolCalendarPage = lazyPage(() => import('./pages/general/SchoolCalendarPage').then((m) => m.SchoolCalendarPage));
const ContactPage = lazyPage(() => import('./pages/general/ContactPage').then((m) => m.ContactPage));
const ProgramsPage = lazyPage(() => import('./pages/general/ProgramsPage').then((m) => m.ProgramsPage));
const AdmissionsPage = lazyPage(() => import('./pages/general/AdmissionsPage').then((m) => m.AdmissionsPage));
const AnnouncementsPage = lazyPage(() => import('./pages/general/AnnouncementsPage').then((m) => m.AnnouncementsPage));
const EventsPage = lazyPage(() => import('./pages/general/EventsPage').then((m) => m.EventsPage));
const FAQPage = lazyPage(() => import('./pages/general/FAQPage').then((m) => m.FAQPage));
const LicensureInfoPage = lazyPage(() => import('./pages/licensure/LicensureInfoPage').then((m) => m.LicensureInfoPage));
const ExamReservationPage = lazyPage(() => import('./pages/licensure/ExamReservationPage').then((m) => m.ExamReservationPage));
const ReservationStatusPage = lazyPage(() => import('./pages/licensure/ReservationStatusPage').then((m) => m.ReservationStatusPage));

const DashboardPage = lazyPage(() => import('./pages/portal/DashboardPage').then((m) => m.DashboardPage));
const ProfilePage = lazyPage(() => import('./pages/portal/ProfilePage').then((m) => m.ProfilePage));
const PortalAnnouncementsPage = lazyPage(() => import('./pages/portal/AnnouncementsPage').then((m) => m.PortalAnnouncementsPage));
const StudyLoadPage = lazyPage(() => import('./pages/portal/StudyLoadPage').then((m) => m.StudyLoadPage));
const SchedulePage = lazyPage(() => import('./pages/portal/SchedulePage').then((m) => m.SchedulePage));
const GradesPage = lazyPage(() => import('./pages/portal/GradesPage').then((m) => m.GradesPage));
const AssessmentsPage = lazyPage(() => import('./pages/portal/AssessmentsPage').then((m) => m.AssessmentsPage));
const AcademicRecordsPage = lazyPage(() => import('./pages/portal/AcademicRecordsPage').then((m) => m.AcademicRecordsPage));
const ProspectusPage = lazyPage(() => import('./pages/portal/ProspectusPage').then((m) => m.ProspectusPage));
const CalendarPage = lazyPage(() => import('./pages/portal/CalendarPage').then((m) => m.CalendarPage));
const EnrollmentPage = lazyPage(() => import('./pages/portal/EnrollmentPage').then((m) => m.EnrollmentPage));
const BalancePage = lazyPage(() => import('./pages/portal/BalancePage').then((m) => m.BalancePage));
const PaymentHistoryPage = lazyPage(() => import('./pages/portal/PaymentHistoryPage').then((m) => m.PaymentHistoryPage));
const RequirementsPage = lazyPage(() => import('./pages/portal/RequirementsPage').then((m) => m.RequirementsPage));

/** Padding wrapper for portal pages that predate the Figma PortalPage frame. */
const Padded = ({ children }: { children: ReactNode }) => <div className="mx-auto max-w-[1280px] px-4 py-7 sm:px-6">{children}</div>;

const noop = () => Promise.resolve();
const pub = PublicPageSkeleton;
const portal = PortalPageSkeleton;
const P = portalQueries;
const Q = publicQueries;

export const publicRoutes: Record<string, RouteDef> = {
  '/': { render: () => <HomePage />, skeleton: pub, preload: noop, queries: [Q.announcements, Q.calendar] },
  '/about': { render: () => <AboutPage />, skeleton: pub, preload: AboutPage.preload },
  '/about/history': { render: () => <HistoryPage />, skeleton: pub, preload: HistoryPage.preload },
  '/about/vision-mission': { render: () => <VisionMissionPage />, skeleton: pub, preload: VisionMissionPage.preload },
  '/about/calendar': { render: () => <SchoolCalendarPage />, skeleton: SchoolCalendarSkeleton, preload: SchoolCalendarPage.preload, queries: [Q.calendar] },
  '/contact': { render: () => <ContactPage />, skeleton: pub, preload: ContactPage.preload },
  '/programs': { render: () => <ProgramsPage />, skeleton: ProgramsSkeleton, preload: ProgramsPage.preload, queries: [Q.programs] },
  '/programs/AMT': { render: () => <ProgramsPage key="AMT" />, skeleton: ProgramsSkeleton, preload: ProgramsPage.preload, queries: [Q.programs] },
  '/programs/AVT': { render: () => <ProgramsPage key="AVT" />, skeleton: ProgramsSkeleton, preload: ProgramsPage.preload, queries: [Q.programs] },
  '/admissions': { render: () => <AdmissionsPage />, skeleton: pub, preload: AdmissionsPage.preload },
  '/announcements': { render: () => <AnnouncementsPage />, skeleton: AnnouncementsSkeleton, preload: AnnouncementsPage.preload, queries: [Q.announcements] },
  '/events': { render: () => <EventsPage />, skeleton: EventsSkeleton, preload: EventsPage.preload, queries: [Q.calendar] },
  '/faq': { render: () => <FAQPage />, skeleton: FAQSkeleton, preload: FAQPage.preload, queries: [Q.faqs] },
  '/licensure': { render: () => <LicensureInfoPage />, skeleton: pub, preload: LicensureInfoPage.preload },
  '/licensure/register': { render: () => <ExamReservationPage />, skeleton: pub, preload: ExamReservationPage.preload },
  '/licensure/status': { render: () => <ReservationStatusPage />, skeleton: pub, preload: ReservationStatusPage.preload },
};

export const portalRoutes: Record<string, RouteDef> = {
  '/portal': { render: () => <DashboardPage />, skeleton: DashboardSkeleton, preload: DashboardPage.preload, queries: [P.subjects, P.grades, P.events, P.announcements, P.fees] },
  '/portal/profile': { render: () => <ProfilePage />, skeleton: portal, preload: ProfilePage.preload },
  '/portal/announcements': { render: () => <PortalAnnouncementsPage />, skeleton: PortalAnnouncementsSkeleton, preload: PortalAnnouncementsPage.preload, queries: [P.announcements] },
  '/portal/study-load': { render: () => <StudyLoadPage />, skeleton: StudyLoadSkeleton, preload: StudyLoadPage.preload, queries: [P.subjects] },
  '/portal/schedule': { render: () => <SchedulePage />, skeleton: ScheduleSkeleton, preload: SchedulePage.preload, queries: [P.subjects] },
  '/portal/grades': { render: () => <GradesPage />, skeleton: GradesSkeleton, preload: GradesPage.preload, queries: [P.subjects, P.grades] },
  '/portal/assessments': { render: () => <AssessmentsPage />, skeleton: AssessmentsSkeleton, preload: AssessmentsPage.preload, queries: [P.events, P.subjects] },
  '/portal/records': { render: () => <AcademicRecordsPage />, skeleton: AcademicRecordsSkeleton, preload: AcademicRecordsPage.preload, queries: [P.history] },
  '/portal/prospectus': { render: () => <ProspectusPage />, skeleton: ProspectusSkeleton, preload: ProspectusPage.preload, queries: [P.history] },
  '/portal/calendar': { render: () => <CalendarPage />, skeleton: CalendarSkeleton, preload: CalendarPage.preload, queries: [P.events] },
  '/portal/enrollment': { render: () => <EnrollmentPage />, skeleton: EnrollmentSkeleton, preload: EnrollmentPage.preload, queries: [P.enrollment, P.subjects] },
  '/portal/balance': { render: () => <BalancePage />, skeleton: BalanceSkeleton, preload: BalancePage.preload, queries: [P.fees] },
  '/portal/payments': { render: () => <PaymentHistoryPage />, skeleton: PaymentHistorySkeleton, preload: PaymentHistoryPage.preload, queries: [P.fees] },
  '/portal/requirements': { render: () => <RequirementsPage />, skeleton: RequirementsSkeleton, preload: RequirementsPage.preload, queries: [P.requirements] },
  '/portal/licensure': { render: () => <Padded><ReservationStatusPage inPortal /></Padded>, skeleton: portal, preload: ReservationStatusPage.preload },
};

/* ───────── Staff panels ───────── */

const AdminDashboard = lazyPage(() => import('./pages/staff/admin/AdminDashboard').then((m) => m.AdminDashboard));
const InquiriesPage = lazyPage(() => import('./pages/staff/shared/InquiriesPage').then((m) => m.InquiriesPage));
const StaffAccountsPage = lazyPage(() => import('./pages/staff/admin/StaffAccountsPage').then((m) => m.StaffAccountsPage));
const AcademicPage = lazyPage(() => import('./pages/staff/admin/AcademicPage').then((m) => m.AcademicPage));
const FeeConfigPage = lazyPage(() => import('./pages/staff/admin/FeeConfigPage').then((m) => m.FeeConfigPage));
const SystemConfigPage = lazyPage(() => import('./pages/staff/admin/SystemConfigPage').then((m) => m.SystemConfigPage));
const ReportsPage = lazyPage(() => import('./pages/staff/admin/ReportsPage').then((m) => m.ReportsPage));
const SecurityPage = lazyPage(() => import('./pages/staff/admin/SecurityPage').then((m) => m.SecurityPage));
const AccountingDashboard = lazyPage(() => import('./pages/staff/accounting/AccountingPages').then((m) => m.AccountingDashboard));
const FeeAssessmentPage = lazyPage(() => import('./pages/staff/accounting/AccountingPages').then((m) => m.FeeAssessmentPage));
const PaymentProcessingPage = lazyPage(() => import('./pages/staff/accounting/AccountingPages').then((m) => m.PaymentProcessingPage));
const PaymentHistoryStaffPage = lazyPage(() => import('./pages/staff/accounting/AccountingPages').then((m) => m.PaymentHistoryStaffPage));
const OfficialReceiptsPage = lazyPage(() => import('./pages/staff/accounting/AccountingPages').then((m) => m.OfficialReceiptsPage));
const RegistrarDashboard = lazyPage(() => import('./pages/staff/registrar/RegistrarPages').then((m) => m.RegistrarDashboard));
const ApplicantsPage = lazyPage(() => import('./pages/staff/registrar/RegistrarPages').then((m) => m.ApplicantsPage));
const StudentRecordsPage = lazyPage(() => import('./pages/staff/registrar/RegistrarPages').then((m) => m.StudentRecordsPage));
const EnrollmentProcessingPage = lazyPage(() => import('./pages/staff/registrar/RegistrarPages').then((m) => m.EnrollmentProcessingPage));
const RequirementTrackingPage = lazyPage(() => import('./pages/staff/registrar/RegistrarPages').then((m) => m.RequirementTrackingPage));
const AdmissionProcessPage = lazyPage(() => import('./pages/apply/ApplyPages').then((m) => m.AdmissionProcessPage));
const ProgramEnrollPage = lazyPage(() => import('./pages/apply/ApplyPages').then((m) => m.ProgramEnrollPage));
const ApplicationReceivedPage = lazyPage(() => import('./pages/apply/ApplyPages').then((m) => m.ApplicationReceivedPage));
const TrackApplicationPage = lazyPage(() => import('./pages/apply/ApplyPages').then((m) => m.TrackApplicationPage));
const ApplicationForm = lazyPage(() => import('./pages/apply/ApplicationForm').then((m) => m.ApplicationForm));
const AnnouncementsManager = lazyPage(() => import('./pages/staff/shared/AnnouncementsManager').then((m) => m.AnnouncementsManager));

const staffRoute = (C: ReturnType<typeof lazyPage<object>>, queries?: QueryOptions<unknown>[]): RouteDef => ({ render: () => <C />, skeleton: StaffPageSkeleton, preload: C.preload, queries });
const S = (k: StaffCollection) => staffQuery(k) as QueryOptions<unknown>;

export const staffRoutes: Record<string, RouteDef> = {
  '/admin': staffRoute(AdminDashboard, [S('inquiries')]),
  '/admin/inquiries': staffRoute(InquiriesPage, [S('inquiries')]),
  '/admin/announcements': staffRoute(AnnouncementsManager, [S('announcements')]),
  '/admin/staff': staffRoute(StaffAccountsPage, [S('staff'), S('permissions')]),
  '/admin/academic': staffRoute(AcademicPage, [S('programs'), S('subjects'), S('academicYears')]),
  '/admin/fees': staffRoute(FeeConfigPage, [S('fees')]),
  '/admin/config': staffRoute(SystemConfigPage, [S('settings')]),
  '/admin/reports': staffRoute(ReportsPage, [S('payments'), S('studentAccounts'), S('fees')]),
  '/admin/security': staffRoute(SecurityPage, [S('auditLog')]),
  '/accounting': staffRoute(AccountingDashboard, [S('payments'), S('studentAccounts'), S('fees')]),
  '/accounting/assessment': staffRoute(FeeAssessmentPage, [S('payments'), S('studentAccounts'), S('fees')]),
  '/accounting/processing': staffRoute(PaymentProcessingPage, [S('payments'), S('studentAccounts')]),
  '/accounting/history': staffRoute(PaymentHistoryStaffPage, [S('payments')]),
  '/accounting/receipts': staffRoute(OfficialReceiptsPage, [S('payments'), S('settings')]),
  '/registrar': staffRoute(RegistrarDashboard, [S('applicants'), S('students')]),
  '/registrar/applicants': staffRoute(ApplicantsPage, [S('applicants'), S('students')]),
  '/registrar/records': staffRoute(StudentRecordsPage, [S('students'), S('studentAccounts'), S('fees')]),
  '/registrar/enrollment': staffRoute(EnrollmentProcessingPage, [S('students'), S('studentAccounts'), S('fees')]),
  '/registrar/requirements': staffRoute(RequirementTrackingPage, [S('students')]),
  '/registrar/inquiries': staffRoute(InquiriesPage, [S('inquiries')]),
  '/registrar/announcements': staffRoute(AnnouncementsManager, [S('announcements')]),
};

/* ───────── Applicant flow (own layout) ───────── */

const applyRoute = (C: ReturnType<typeof lazyPage<object>>, queries?: QueryOptions<unknown>[], render?: () => ReactNode): RouteDef => ({ render: render ?? (() => <C />), skeleton: pub, preload: C.preload, queries });

export const applyRoutes: Record<string, RouteDef> = {
  '/apply': applyRoute(AdmissionProcessPage, [Q.programs]),
  '/apply/program/AMT': applyRoute(ProgramEnrollPage, [Q.programs, S('fees')], () => <ProgramEnrollPage key="AMT" />),
  '/apply/program/AVT': applyRoute(ProgramEnrollPage, [Q.programs, S('fees')], () => <ProgramEnrollPage key="AVT" />),
  '/apply/form': applyRoute(ApplicationForm, [Q.programs, S('applicants')]),
  '/apply/received': applyRoute(ApplicationReceivedPage, [Q.programs, S('applicants')]),
  '/apply/track': applyRoute(TrackApplicationPage, [S('applicants')]),
};

/** Starts a route's code chunk and all of its queries in parallel (no-op when cached). */
export function warmRoute(path: string) {
  const def = publicRoutes[path] ?? portalRoutes[path] ?? staffRoutes[path] ?? applyRoutes[path];
  if (!def) return;
  def.preload().catch(() => undefined);
  def.queries?.forEach((q) => prefetchQuery(q));
}

/** Downloads the code for a group of routes when the browser is idle. */
export function preloadChunksWhenIdle(routes: Record<string, RouteDef>) {
  const run = () => Object.values(routes).forEach((r) => r.preload().catch(() => undefined));
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 4000 });
  else globalThis.setTimeout(run, 1500);
}
