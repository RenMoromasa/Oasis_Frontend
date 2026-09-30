import { useEffect, type ReactNode } from 'react';
import { Compass } from 'lucide-react';
import { PublicLayout } from './components/layouts/PublicLayout';
import { StudentPortalLayout } from './components/layouts/StudentPortalLayout';
import { Button } from './components/ui/Button';
import { ToastViewport } from './components/ui/ToastViewport';
import { OASISProvider, useOASIS } from './context/OASISContext';
import { navigate, useLocation } from './lib/router';
import { AboutPage, HistoryPage, VisionMissionPage } from './pages/general/AboutPages';
import { AdmissionsPage } from './pages/general/AdmissionsPage';
import { AnnouncementsPage } from './pages/general/AnnouncementsPage';
import { ApplyPage } from './pages/general/ApplyPage';
import { ContactPage } from './pages/general/ContactPage';
import { SchoolCalendarPage } from './pages/general/SchoolCalendarPage';
import { EventsPage } from './pages/general/EventsPage';
import { FAQPage } from './pages/general/FAQPage';
import { HomePage } from './pages/general/HomePage';
import { LoginPage } from './pages/general/LoginPage';
import { ProgramsPage } from './pages/general/ProgramsPage';
import { LicensureInfoPage } from './pages/licensure/LicensureInfoPage';
import { RegistrationWizard } from './pages/licensure/RegistrationWizard';
import { ReservationStatusPage } from './pages/licensure/ReservationStatusPage';
import { AcademicRecordsPage } from './pages/portal/AcademicRecordsPage';
import { PortalAnnouncementsPage } from './pages/portal/AnnouncementsPage';
import { AssessmentsPage } from './pages/portal/AssessmentsPage';
import { BalancePage } from './pages/portal/BalancePage';
import { CalendarPage } from './pages/portal/CalendarPage';
import { DashboardPage } from './pages/portal/DashboardPage';
import { EnrollmentPage } from './pages/portal/EnrollmentPage';
import { GradesPage } from './pages/portal/GradesPage';
import { PaymentHistoryPage } from './pages/portal/PaymentHistoryPage';
import { ProfilePage } from './pages/portal/ProfilePage';
import { ProspectusPage } from './pages/portal/ProspectusPage';
import { RequirementsPage } from './pages/portal/RequirementsPage';
import { SchedulePage } from './pages/portal/SchedulePage';
import { StudyLoadPage } from './pages/portal/StudyLoadPage';

/** Padding wrapper for portal pages that predate the Figma PortalPage frame. */
const Padded = ({ children }: { children: ReactNode }) => <div className="mx-auto max-w-[1280px] px-4 py-7 sm:px-6">{children}</div>;

const publicRoutes: Record<string, () => ReactNode> = {
  '/': () => <HomePage />,
  '/about': () => <AboutPage />,
  '/about/history': () => <HistoryPage />,
  '/about/vision-mission': () => <VisionMissionPage />,
  '/about/calendar': () => <SchoolCalendarPage />,
  '/contact': () => <ContactPage />,
  '/programs': () => <ProgramsPage />,
  '/programs/AMT': () => <ProgramsPage key="AMT" />,
  '/programs/AVT': () => <ProgramsPage key="AVT" />,
  '/admissions': () => <AdmissionsPage />,
  '/admissions/apply': () => <ApplyPage />,
  '/announcements': () => <AnnouncementsPage />,
  '/events': () => <EventsPage />,
  '/faq': () => <FAQPage />,
  '/licensure': () => <LicensureInfoPage />,
  '/licensure/register': () => <RegistrationWizard />,
  '/licensure/status': () => <ReservationStatusPage />,
};

const portalRoutes: Record<string, () => ReactNode> = {
  '/portal': () => <DashboardPage />,
  '/portal/profile': () => <Padded><ProfilePage /></Padded>,
  '/portal/announcements': () => <PortalAnnouncementsPage />,
  '/portal/study-load': () => <StudyLoadPage />,
  '/portal/schedule': () => <SchedulePage />,
  '/portal/grades': () => <GradesPage />,
  '/portal/assessments': () => <AssessmentsPage />,
  '/portal/records': () => <AcademicRecordsPage />,
  '/portal/prospectus': () => <ProspectusPage />,
  '/portal/calendar': () => <CalendarPage />,
  '/portal/enrollment': () => <EnrollmentPage />,
  '/portal/balance': () => <BalancePage />,
  '/portal/payments': () => <PaymentHistoryPage />,
  '/portal/requirements': () => <RequirementsPage />,
  '/portal/licensure': () => <Padded><ReservationStatusPage inPortal /></Padded>,
  // Legacy path kept working after the Figma redesign renamed it
  '/portal/documents': () => <Redirect to="/portal/requirements" />,
};

function Redirect({ to }: { to: string }) {
  useEffect(() => navigate(to), [to]);
  return null;
}

function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-6 py-24 text-center">
      <div className="grid size-16 place-items-center rounded-2xl bg-navy-900 text-gold-300"><Compass className="size-8" /></div>
      <h1 className="mt-6 text-3xl font-extrabold text-navy-950">Off the flight path</h1>
      <p className="mt-2 text-slate-500">The page you’re looking for doesn’t exist or has moved.</p>
      <Button className="mt-6" onClick={() => navigate('/')}>Return home</Button>
    </div>
  );
}

function Router() {
  const { path } = useLocation();
  const { isAuthenticated } = useOASIS();

  if (path === '/login') return isAuthenticated ? <Redirect to="/portal" /> : <LoginPage />;

  if (path.startsWith('/portal')) {
    if (!isAuthenticated) return <Redirect to="/login" />;
    const page = portalRoutes[path];
    return <StudentPortalLayout>{page ? page() : <NotFound />}</StudentPortalLayout>;
  }

  const page = publicRoutes[path];
  return <PublicLayout>{page ? page() : <NotFound />}</PublicLayout>;
}

export default function App() {
  return (
    <OASISProvider>
      <Router />
      <ToastViewport />
    </OASISProvider>
  );
}
