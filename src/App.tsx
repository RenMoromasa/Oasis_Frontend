import { Suspense, useEffect } from 'react';
import { Compass } from 'lucide-react';
import { PublicLayout } from './components/layouts/PublicLayout';
import { ApplyLayout } from './components/layouts/ApplyLayout';
import { StaffLayout } from './components/layouts/StaffLayout';
import { StudentPortalLayout } from './components/layouts/StudentPortalLayout';
import { Button } from './components/ui/Button';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { ToastViewport } from './components/ui/ToastViewport';
import { OASISProvider, useOASIS } from './context/OASISContext';
import { navigate, setRoutePrefetcher, useLocation } from './lib/router';
import { LoginPage } from './pages/general/LoginPage';
import { applyRoutes, portalRoutes, preloadChunksWhenIdle, publicRoutes, staffRoutes, warmRoute, type RouteDef } from './routes';
import type { StaffRole } from './context/OASISContext';

// Hovering or focusing any <Link> warms that route's code and data.
setRoutePrefetcher(warmRoute);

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

/**
 * Renders a route inside its own error boundary and Suspense boundary.
 * The skeleton shows while the page's code or first data request is in flight;
 * cached data renders synchronously, so revisits skip the skeleton entirely.
 */
function Outlet({ path, route }: { path: string; route: RouteDef | undefined }) {
  if (!route) return <NotFound />;
  return (
    <ErrorBoundary resetKey={path}>
      <Suspense key={path} fallback={<route.skeleton />}>
        {route.render()}
      </Suspense>
    </ErrorBoundary>
  );
}

function Router() {
  const { path } = useLocation();
  const { isAuthenticated, staffRole } = useOASIS();

  // Render-as-you-fetch: kick off every query of the route in parallel before any component suspends.
  warmRoute(path);

  useEffect(() => preloadChunksWhenIdle(publicRoutes), []);
  useEffect(() => {
    if (isAuthenticated) preloadChunksWhenIdle(portalRoutes);
  }, [isAuthenticated]);
  useEffect(() => {
    if (staffRole) preloadChunksWhenIdle(staffRoutes);
  }, [staffRole]);

  if (path === '/login') return isAuthenticated ? <Redirect to="/portal" /> : <LoginPage />;

  if (path === '/admissions/apply') return <Redirect to="/apply" />; // old single-page form → new applicant flow
  if (path === '/apply' || path.startsWith('/apply/')) {
    return (
      <ApplyLayout>
        <Outlet path={path} route={applyRoutes[path] ?? (path.startsWith('/apply/program/') ? applyRoutes['/apply/program/AMT'] : undefined)} />
      </ApplyLayout>
    );
  }

  if (path === '/portal/documents') return <Redirect to="/portal/requirements" />; // legacy path from before the Figma redesign

  const staffPrefix = path.split('/')[1];
  if (staffPrefix === 'admin' || staffPrefix === 'registrar' || staffPrefix === 'accounting') {
    if (!staffRole) return <Redirect to="/login" />;
    return (
      <StaffLayout role={staffPrefix as StaffRole}>
        <Outlet path={path} route={staffRoutes[path]} />
      </StaffLayout>
    );
  }

  if (path.startsWith('/portal')) {
    if (!isAuthenticated) return <Redirect to="/login" />;
    return (
      <StudentPortalLayout>
        <Outlet path={path} route={portalRoutes[path]} />
      </StudentPortalLayout>
    );
  }

  return (
    <PublicLayout>
      <Outlet path={path} route={publicRoutes[path]} />
    </PublicLayout>
  );
}

export default function App() {
  return (
    <OASISProvider>
      <Router />
      <ToastViewport />
    </OASISProvider>
  );
}
