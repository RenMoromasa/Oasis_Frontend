import { api } from './api';
import { queryOptions } from './query';

/**
 * Every cached resource in one place: key + fetcher + cache timing.
 * Keys are hierarchical so `invalidateQueries(['portal'])` clears the whole portal.
 */

const MINUTE = 60_000;

export const publicQueries = {
  announcements: queryOptions({ queryKey: ['public', 'announcements'], queryFn: api.getAnnouncements, staleTime: 2 * MINUTE }),
  calendar: queryOptions({ queryKey: ['public', 'calendar'], queryFn: api.getCalendar, staleTime: 5 * MINUTE }),
  faqs: queryOptions({ queryKey: ['public', 'faqs'], queryFn: api.getFaqs, staleTime: 5 * MINUTE }),
  programs: queryOptions({ queryKey: ['public', 'programs'], queryFn: api.getPrograms, staleTime: 5 * MINUTE }),
};

export const portalQueries = {
  subjects: queryOptions({ queryKey: ['portal', 'subjects'], queryFn: api.getSubjects, staleTime: 5 * MINUTE }),
  grades: queryOptions({ queryKey: ['portal', 'grades'], queryFn: api.getGrades, staleTime: 3 * MINUTE }),
  history: queryOptions({ queryKey: ['portal', 'history'], queryFn: api.getAcademicHistory, staleTime: 5 * MINUTE }),
  events: queryOptions({ queryKey: ['portal', 'events'], queryFn: api.getPortalEvents, staleTime: 5 * MINUTE }),
  enrollment: queryOptions({ queryKey: ['portal', 'enrollment'], queryFn: api.getEnrollment, staleTime: 5 * MINUTE }),
  fees: queryOptions({ queryKey: ['portal', 'fees'], queryFn: api.getFees, staleTime: 2 * MINUTE }),
  announcements: queryOptions({ queryKey: ['portal', 'announcements'], queryFn: api.getPortalAnnouncements, staleTime: 2 * MINUTE }),
  requirements: queryOptions({ queryKey: ['portal', 'requirements'], queryFn: api.getRequirements, staleTime: 2 * MINUTE }),
};
