import { portalQueries, publicQueries } from '../lib/queries';
import { useQuery, useSuspenseQuery } from '../lib/query';

/*
 * Data hooks for pages. Suspense hooks return data directly; while the first
 * request is in flight the route's skeleton is shown, and afterwards the cached
 * copy is returned synchronously (instant back/forward and tab switches).
 */

export const useSubjects = () => useSuspenseQuery(portalQueries.subjects);
export const useGrades = () => useSuspenseQuery(portalQueries.grades);
export const useAcademicHistory = () => useSuspenseQuery(portalQueries.history);
export const usePortalEvents = () => useSuspenseQuery(portalQueries.events);
export const useEnrollment = () => useSuspenseQuery(portalQueries.enrollment);
export const useFees = () => useSuspenseQuery(portalQueries.fees);
export const usePortalAnnouncements = () => useSuspenseQuery(portalQueries.announcements);
export const useRequirements = () => useSuspenseQuery(portalQueries.requirements);

/** Unread announcement count for the sidebar badge — never suspends the layout. */
export const useUnreadAnnouncementCount = () => useQuery(portalQueries.announcements).data?.unreadIds.length ?? 0;

/** Assessment totals derived from the fee breakdown and confirmed payments. */
export function useAssessmentSummary() {
  const { feeGroups, payments } = useFees();
  const total = feeGroups.flatMap((g) => g.items).reduce((s, i) => s + i.amount, 0);
  const paid = payments.filter((p) => p.status === 'Confirmed').reduce((s, p) => s + p.amount, 0);
  const balance = Math.max(total - paid, 0);
  return { total, paid, balance, pct: Math.round((paid / total) * 100) };
}

export const usePublicAnnouncements = () => useSuspenseQuery(publicQueries.announcements);
export const useCalendar = () => useSuspenseQuery(publicQueries.calendar);
export const useFaqs = () => useSuspenseQuery(publicQueries.faqs);
export const usePrograms = () => useSuspenseQuery(publicQueries.programs);
