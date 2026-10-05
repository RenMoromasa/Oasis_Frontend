import { announcements, caapWindows, calendarEvents, faqs, programs } from '../data/mockData';
import {
  academicRecords,
  currentGrades,
  enrollment,
  feeGroups,
  gradingScale,
  initialRequirements,
  paymentOptions,
  portalAnnouncements,
  portalEvents,
  portalPayments,
  portalSubjects,
  prospectus,
  type Requirement,
} from '../data/portalData';
import { initialApplicants, initialStudentRecords, type Applicant, type StudentRecord, initialAuditLog, initialFees, initialSettings, initialStaffPayments, initialStudentAccounts, type AuditEntry, type FeeItem, type StaffPayment, type StudentAccount, type SystemSettings, initialAcademicYears, initialAdminPrograms, initialInquiries, initialPermissions, initialSubjects, type AcademicYear, type AdminProgram, type Subject, initialStaffAccounts, initialStaffAnnouncements, type Inquiry, type Permission, type StaffAccount, type StaffAnnouncement } from '../data/staffData';

/**
 * Mock OASIS API. Everything is async with realistic latency so the UI behaves
 * like it will against the real backend: skeletons on first load, cached
 * revisits, and optimistic writes that can fail and roll back.
 *
 * Swap the bodies of these functions for `fetch()` calls when the backend lands;
 * the signatures are the contract the pages depend on.
 *
 * Testing failures:
 *  - DevTools → Network → "Offline" makes every request fail.
 *  - `sessionStorage.setItem('oasis:simulate-failure', '1')` makes only writes fail
 *    (to watch optimistic updates roll back). Remove the key to stop.
 *  - `sessionStorage.setItem('oasis:latency-ms', '3000')` slows every request down
 *    (to inspect skeletons).
 */

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status = 503) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type Kind = 'read' | 'write';

const LATENCY: Record<Kind, [number, number]> = { read: [280, 650], write: [380, 800] };

const debugFlag = (key: string) => {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
};

const writesShouldFail = () => debugFlag('oasis:simulate-failure') === '1';

/** Resolves with a copy of the payload (like a JSON response) after simulated network latency. */
function request<T>(kind: Kind, produce: () => T): Promise<T> {
  const [min, max] = LATENCY[kind];
  const forced = Number(debugFlag('oasis:latency-ms')); // slow-network demo, e.g. '3000'
  const ms = forced > 0 ? forced : min + Math.random() * (max - min);
  return new Promise<T>((resolve, reject) => {
    window.setTimeout(() => {
      if (!navigator.onLine) return reject(new ApiError('You appear to be offline. Check your connection and try again.'));
      if (kind === 'write' && writesShouldFail()) return reject(new ApiError('The server could not save your change. Please try again.'));
      try {
        resolve(structuredClone(produce()));
      } catch (e) {
        reject(e instanceof Error ? e : new ApiError(String(e), 500));
      }
    }, ms);
  });
}

/* ───────── server-side state for records the student can change ───────── */

const db = {
  requirements: structuredClone(initialRequirements),
  unreadAnnouncementIds: portalAnnouncements.filter((a) => a.isNew).map((a) => a.id),
};

/* Staff panels: every editable list lives here, keyed by collection name. */
export interface StaffDB {
  inquiries: Inquiry[];
  announcements: StaffAnnouncement[];
  staff: StaffAccount[];
  permissions: Permission[];
  programs: AdminProgram[];
  subjects: Subject[];
  academicYears: AcademicYear[];
  fees: FeeItem[];
  settings: SystemSettings[];
  payments: StaffPayment[];
  studentAccounts: StudentAccount[];
  auditLog: AuditEntry[];
  applicants: Applicant[];
  students: StudentRecord[];
}
export type StaffCollection = keyof StaffDB;
export type StaffItem<K extends StaffCollection> = StaffDB[K][number];

const staffDb: StaffDB = {
  inquiries: structuredClone(initialInquiries),
  announcements: structuredClone(initialStaffAnnouncements),
  staff: structuredClone(initialStaffAccounts),
  permissions: structuredClone(initialPermissions),
  programs: structuredClone(initialAdminPrograms),
  subjects: structuredClone(initialSubjects),
  academicYears: structuredClone(initialAcademicYears),
  fees: structuredClone(initialFees),
  settings: structuredClone(initialSettings),
  payments: structuredClone(initialStaffPayments),
  studentAccounts: structuredClone(initialStudentAccounts),
  auditLog: structuredClone(initialAuditLog),
  applicants: structuredClone(initialApplicants),
  students: structuredClone(initialStudentRecords),
};

const longDate = () => new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

export const api = {
  /* public website */
  getAnnouncements: () => request('read', () => announcements),
  getCalendar: () => request('read', () => ({ events: calendarEvents, caapWindows })),
  getFaqs: () => request('read', () => faqs),
  getPrograms: () => request('read', () => ({ programs, feeGroups })),

  /* student portal (read) */
  getSubjects: () => request('read', () => portalSubjects),
  getGrades: () => request('read', () => ({ currentGrades, gradingScale })),
  getAcademicHistory: () => request('read', () => ({ records: academicRecords, prospectus })),
  getPortalEvents: () => request('read', () => portalEvents),
  getEnrollment: () => request('read', () => enrollment),
  getFees: () => request('read', () => ({ feeGroups, paymentOptions, payments: portalPayments })),
  getPortalAnnouncements: () => request('read', () => ({ items: portalAnnouncements, unreadIds: db.unreadAnnouncementIds })),
  getRequirements: () => request('read', () => db.requirements),

  /* student portal (write) */
  markAnnouncementRead: (id: string) =>
    request('write', () => {
      db.unreadAnnouncementIds = db.unreadAnnouncementIds.filter((x) => x !== id);
      return { id };
    }),

  submitRequirement: (id: string, fileName: string) =>
    request('write', () => {
      const current = db.requirements.find((r) => r.id === id);
      if (!current) throw new ApiError('Requirement not found.', 404);
      const updated: Requirement = { ...current, status: 'Submitted', submittedOn: longDate(), note: `${fileName} — awaiting Registrar verification` };
      db.requirements = db.requirements.map((r) => (r.id === id ? updated : r));
      return updated;
    }),

  /* staff panels (generic collections) */
  listStaff: <K extends StaffCollection>(k: K) => request('read', () => staffDb[k]),
  saveStaff: <K extends StaffCollection>(k: K, list: StaffDB[K]) =>
    request('write', () => {
      staffDb[k] = structuredClone(list);
      return staffDb[k];
    }),

  /** Generic acknowledgement for writes whose result is already known client-side. */
  save: <T>(payload: T) => request('write', () => payload),
};

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Please try again.');
