import type { ProgramCode } from '../types/oasis';
import { institution, programs } from './mockData';

/* ═════════════════════════════════════════════════════════════
   Staff panels (Administrator · Registrar · Accounting)
   Mock records for the OASIS-Wireframes staff frames.
   Today in the staff wireframes: Friday, July 24, 2026.
   ═════════════════════════════════════════════════════════════ */

export const STAFF_TODAY = '2026-07-24';
export const STAFF_TODAY_LABEL = 'Friday, July 24, 2026';
export const CURRENT_TERM = 'AY 2026–2027, 1st Semester';

export const staffUsers = {
  admin: { name: 'Dr. Ramon Orson', fullName: 'Dr. Ramon A. Orson', initials: 'A', title: 'Administrator' },
  registrar: { name: 'Ms. Carmelita Navarro', fullName: 'Ms. Carmelita B. Navarro', initials: 'R', title: 'Registrar' },
  accounting: { name: 'Mr. Alejandro Gomez', fullName: 'Mr. Alejandro V. Gomez', initials: 'AC', title: 'Accounting' },
} as const;

/* ───────── Inquiries ───────── */

export type InquiryChannel = 'online' | 'student';
export type InquiryStatus = 'Open' | 'Responded' | 'Pending' | 'Closed';

export interface Inquiry {
  id: string;
  channel: InquiryChannel;
  subject: string;
  from: string;
  email: string;
  date: string;
  status: InquiryStatus;
  message: string;
  response?: string;
}

export const initialInquiries: Inquiry[] = [
  { id: 'iq-01', channel: 'online', subject: 'AMT Program Requirements', from: 'Maria Clara S. Reyes', email: 'mcreyes@gmail.com', date: '2026-07-24', status: 'Open', message: 'Good day! What are the admission requirements for the Aircraft Maintenance Technology program, and is there an entrance exam?' },
  { id: 'iq-02', channel: 'online', subject: 'Scholarship Availability', from: 'Jose Antonio M. Cruz', email: 'jamcruz@gmail.com', date: '2026-07-23', status: 'Responded', message: 'Are there scholarships or discounts available for incoming first-year students?', response: 'Yes — academic and sibling discounts are available. Please visit the Registrar’s Office with your report card for evaluation.' },
  { id: 'iq-03', channel: 'student', subject: 'Grade Inquiry — AMT201', from: 'Juan Miguel S. Reyes', email: 'jm.reyes@oasis.edu.ph', date: '2026-07-22', status: 'Responded', message: 'My prelim grade for AMT201 does not appear on my portal yet. Could you please check?', response: 'Your AMT201 prelim grade has been encoded by Engr. Cruz and is now visible on your portal.' },
  { id: 'iq-04', channel: 'online', subject: 'Tuition Fee Schedule AY 2026', from: 'Ana Lucia V. Santos', email: 'alvsantos@yahoo.com', date: '2026-07-21', status: 'Closed', message: 'May I request the tuition fee schedule and installment options for AY 2026–2027?', response: 'The fee schedule was sent to your email. Installment options: down payment plus three monthly payments.' },
  { id: 'iq-05', channel: 'student', subject: 'Enrollment System Error', from: 'Mark Daniel T. Flores', email: 'md.flores@oasis.edu.ph', date: '2026-07-20', status: 'Pending', message: 'I get an error when I try to confirm my subjects during online enrollment. Please help.' },
  { id: 'iq-06', channel: 'online', subject: 'Transferee Admission Process', from: 'Patricia Joy C. Lim', email: 'pjclim@gmail.com', date: '2026-07-19', status: 'Open', message: 'I am transferring from another aviation school. What documents do I need and will my subjects be credited?' },
  { id: 'iq-07', channel: 'student', subject: 'COR Not Yet Received', from: 'Angela Rose V. Lim', email: 'ar.lim@oasis.edu.ph', date: '2026-07-18', status: 'Open', message: 'I have paid my down payment but have not received my Certificate of Registration yet.' },
];

/* ───────── Announcements (staff-managed) ───────── */

export type StaffAnnouncementCategory = 'Academic' | 'Admin' | 'Event' | 'Urgent';
export type StaffAnnouncementAudience = 'Students' | 'Staff' | 'All';
export type StaffAnnouncementStatus = 'Published' | 'Draft' | 'Expired';

export interface StaffAnnouncement {
  id: string;
  title: string;
  body: string;
  category: StaffAnnouncementCategory;
  audience: StaffAnnouncementAudience;
  status: StaffAnnouncementStatus;
  published: string;
  expires: string;
  views: number;
  author: string;
}

export const initialStaffAnnouncements: StaffAnnouncement[] = [
  { id: 'sa-01', title: 'Midterm Examination Schedule — AY 2026–2027', body: 'The official midterm examination schedule is now available. Examinations are set for September 28 – October 3, 2026. All students must present their validated exam permits. No permit, no exam policy strictly enforced.', category: 'Academic', audience: 'Students', status: 'Published', published: '2026-07-22', expires: '2026-10-05', views: 312, author: 'Dr. Ramon A. Orson' },
  { id: 'sa-02', title: 'Enrollment for AY 2026–2027 Now Open', body: 'Online enrollment for the 1st Semester AY 2026–2027 is now open via the OASIS portal. Students must clear all financial obligations before proceeding. Enrollment period: July 18 – August 1, 2026.', category: 'Admin', audience: 'Students', status: 'Published', published: '2026-07-18', expires: '2026-08-02', views: 547, author: 'Ms. Carmelita B. Navarro' },
  { id: 'sa-03', title: 'Aviation Day 2026 — August 4', body: 'The annual Orson Aerospace Aviation Day is set on August 4, 2026 at the college grounds. All students, faculty, and staff are invited. Program starts at 8:00 AM. Attire: business casual.', category: 'Event', audience: 'All', status: 'Published', published: '2026-07-15', expires: '2026-08-05', views: 203, author: 'Dr. Ramon A. Orson' },
  { id: 'sa-04', title: 'Simulation Laboratory Updated Schedule', body: 'The Aviation Simulation Laboratory schedule for 2nd Year AMT and AVT students has been updated. Students must complete a minimum of 4 simulation sessions per semester. Scheduling is on a first-come-first-served basis.', category: 'Academic', audience: 'Students', status: 'Published', published: '2026-07-10', expires: '2026-12-31', views: 98, author: 'Ms. Carmelita B. Navarro' },
  { id: 'sa-05', title: 'Faculty Development Seminar — August 1', body: 'All faculty members are required to attend the Faculty Development Seminar on August 1, 2026 at the AVR. Attendance is mandatory. A certificate of participation will be issued.', category: 'Admin', audience: 'Staff', status: 'Draft', published: '2026-07-08', expires: '2026-08-02', views: 0, author: 'Dr. Ramon A. Orson' },
  { id: 'sa-06', title: 'Payment Deadline — 1st Semester AY 2026–2027', body: 'The deadline for full payment of 1st Semester fees is August 28, 2026. Students with outstanding balances after this date will be subject to late payment charges of ₱50/day. GCash and bank transfer payments are accepted.', category: 'Urgent', audience: 'Students', status: 'Published', published: '2026-07-20', expires: '2026-08-29', views: 421, author: 'Mr. Alejandro V. Gomez' },
];

/* ───────── Activity feeds ───────── */

export const adminActivity = [
  { text: 'Published announcement: Midterm Examination Schedule', by: 'Dr. Ramon A. Orson · 08:12', ok: true },
  { text: 'Approved applicant APP-2026-11236 (Ana Villanueva)', by: 'Ms. Carmelita B. Navarro · 08:03', ok: true },
  { text: 'Issued receipt OR-2026-09814 for OACTI-2024-0043', by: 'Mr. Alejandro V. Gomez · 07:58', ok: true },
  { text: 'Verified payment GC20260724001', by: 'Mr. Felix M. Tan · 16:45', ok: true },
  { text: 'Failed login attempt — admin panel', by: 'UNKNOWN · 14:22', ok: false },
];

export const enrollmentTrend = [
  { year: '2022–23', amt: 168, avt: 117 },
  { year: '2023–24', amt: 190, avt: 128 },
  { year: '2024–25', amt: 209, avt: 138 },
  { year: '2025–26', amt: 234, avt: 155 },
  { year: '2026–27', amt: 248, avt: 164 },
];

/** Current-AY enrollment split used by the dashboards and reports. */
export const enrollmentSplit = {
  byYear: [
    { label: '1st Year', value: 208 },
    { label: '2nd Year', value: 204 },
  ],
  byGender: [
    { label: 'Male', value: 297 },
    { label: 'Female', value: 115 },
  ],
};

/* ───────── Staff accounts & RBAC ───────── */

export type StaffAccountRole = 'admin' | 'registrar' | 'accounting';

export interface StaffAccount {
  id: string;
  name: string;
  email: string;
  role: StaffAccountRole;
  department: string;
  active: boolean;
  lastLogin: string;
}

export const initialStaffAccounts: StaffAccount[] = [
  { id: 'st-01', name: 'Dr. Ramon A. Orson', email: 'ramon.orson@oacti.edu.ph', role: 'admin', department: 'Administration', active: true, lastLogin: 'Jul 24, 2026 · 7:58 AM' },
  { id: 'st-02', name: 'Ms. Carmelita B. Navarro', email: 'c.navarro@oacti.edu.ph', role: 'registrar', department: 'Registrar’s Office', active: true, lastLogin: 'Jul 24, 2026 · 8:03 AM' },
  { id: 'st-03', name: 'Mr. Alejandro V. Gomez', email: 'a.gomez@oacti.edu.ph', role: 'accounting', department: 'Finance Office', active: true, lastLogin: 'Jul 23, 2026 · 4:45 PM' },
  { id: 'st-04', name: 'Ms. Rosario L. Dela Cruz', email: 'r.delacruz@oacti.edu.ph', role: 'registrar', department: 'Registrar’s Office', active: true, lastLogin: 'Jul 24, 2026 · 8:30 AM' },
  { id: 'st-05', name: 'Mr. Felix M. Tan', email: 'f.tan@oacti.edu.ph', role: 'accounting', department: 'Finance Office', active: true, lastLogin: 'Jul 22, 2026 · 2:10 PM' },
  { id: 'st-06', name: 'Ms. Lorna C. Espiritu', email: 'l.espiritu@oacti.edu.ph', role: 'registrar', department: 'Registrar’s Office', active: false, lastLogin: 'Jun 30, 2026 · 5:00 PM' },
  { id: 'st-07', name: 'Engr. Roberto C. Cruz', email: 'r.cruz@oacti.edu.ph', role: 'admin', department: 'Academic Affairs', active: true, lastLogin: 'Jul 24, 2026 · 9:10 AM' },
];

export interface Permission {
  id: string;
  label: string;
  admin: boolean;
  registrar: boolean;
  accounting: boolean;
}

export const initialPermissions: Permission[] = [
  { id: 'pm-01', label: 'View Dashboard', admin: true, registrar: true, accounting: true },
  { id: 'pm-02', label: 'Manage Staff Accounts', admin: true, registrar: false, accounting: false },
  { id: 'pm-03', label: 'Admission Processing', admin: true, registrar: true, accounting: false },
  { id: 'pm-04', label: 'Student Records', admin: true, registrar: true, accounting: false },
  { id: 'pm-05', label: 'Enrollment Management', admin: true, registrar: true, accounting: false },
  { id: 'pm-06', label: 'Fee Configuration', admin: true, registrar: false, accounting: true },
  { id: 'pm-07', label: 'Payment Verification', admin: false, registrar: false, accounting: true },
  { id: 'pm-08', label: 'Receipt Generation', admin: false, registrar: false, accounting: true },
  { id: 'pm-09', label: 'Announcements & Comms', admin: true, registrar: true, accounting: false },
  { id: 'pm-10', label: 'Reports & Analytics', admin: true, registrar: false, accounting: true },
  { id: 'pm-11', label: 'Audit Logs & Security', admin: true, registrar: false, accounting: false },
  { id: 'pm-12', label: 'System Configuration', admin: true, registrar: false, accounting: false },
];

/* ───────── Academic management (seeded from the public curriculum) ───────── */

export interface AdminProgram {
  id: string;
  code: ProgramCode;
  name: string;
  description: string;
  duration: string;
  active: boolean;
  enrolled: number;
}

export const initialAdminPrograms: AdminProgram[] = programs.map((p) => ({
  id: p.code,
  code: p.code,
  name: p.name,
  description: p.shortDescription,
  duration: p.duration.split(' ·')[0],
  active: true,
  enrolled: p.code === 'AMT' ? 248 : 164,
}));

export interface Subject {
  id: string;
  code: string;
  title: string;
  program: ProgramCode | 'all';
  year: number;
  sem: 1 | 2 | 3; // 3 = Summer
  lec: number;
  lab: number;
  units: number;
  prereq: string;
}

const semNo = { '1st Semester': 1, '2nd Semester': 2, Summer: 3 } as const;

/** Every curriculum course once; a course shared by both programs is tagged "all". */
export const initialSubjects: Subject[] = (() => {
  const byCode = new Map<string, Subject>();
  for (const p of programs) {
    for (const term of p.curriculum) {
      for (const c of term.courses) {
        const seen = byCode.get(c.code);
        if (seen) { seen.program = 'all'; continue; }
        byCode.set(c.code, { id: c.code, code: c.code, title: c.title, program: p.code, year: term.yearLevel, sem: semNo[term.semester], lec: c.lectureHours, lab: c.labHours, units: c.units, prereq: c.prerequisites.join(', ') });
      }
    }
  }
  return [...byCode.values()];
})();

export type AcademicYearStatus = 'Active' | 'Completed' | 'Upcoming';

export interface AcademicYear {
  id: string;
  label: string;
  sem1: [string, string];
  sem2: [string, string];
  status: AcademicYearStatus;
  enrolled?: number;
}

export const initialAcademicYears: AcademicYear[] = [
  { id: 'ay-2026', label: 'AY 2026–2027', sem1: ['2026-08-03', '2026-12-19'], sem2: ['2027-01-11', '2027-05-29'], status: 'Active', enrolled: 412 },
  { id: 'ay-2025', label: 'AY 2025–2026', sem1: ['2025-08-04', '2025-12-20'], sem2: ['2026-01-12', '2026-05-30'], status: 'Completed', enrolled: 389 },
  { id: 'ay-2024', label: 'AY 2024–2025', sem1: ['2024-08-05', '2024-12-21'], sem2: ['2025-01-13', '2025-05-31'], status: 'Completed', enrolled: 347 },
  { id: 'ay-2027', label: 'AY 2027–2028', sem1: ['2027-08-02', '2027-12-18'], sem2: ['2028-01-10', '2028-05-28'], status: 'Upcoming' },
];

/* ───────── Fee configuration (matches the portal fee breakdown) ───────── */

export type FeeType = 'Tuition' | 'Lab' | 'Misc' | 'Other';

export interface FeeItem {
  id: string;
  name: string;
  type: FeeType;
  amount: number;
  perUnit: boolean;
  program: ProgramCode | 'All';
  ay: string;
  active: boolean;
}

export const initialFees: FeeItem[] = [
  { id: 'fee-01', name: 'Tuition Fee', type: 'Tuition', amount: 380, perUnit: true, program: 'All', ay: 'AY 2026–2027', active: true },
  { id: 'fee-02', name: 'Aircraft Systems Laboratory Fee', type: 'Lab', amount: 3500, perUnit: false, program: 'AMT', ay: 'AY 2026–2027', active: true },
  { id: 'fee-03', name: 'Avionics Laboratory Fee', type: 'Lab', amount: 3500, perUnit: false, program: 'AVT', ay: 'AY 2026–2027', active: true },
  { id: 'fee-04', name: 'Miscellaneous Fee', type: 'Misc', amount: 2500, perUnit: false, program: 'All', ay: 'AY 2026–2027', active: true },
  { id: 'fee-05', name: 'Registration Fee', type: 'Misc', amount: 500, perUnit: false, program: 'All', ay: 'AY 2026–2027', active: true },
  { id: 'fee-06', name: 'Library Fee', type: 'Misc', amount: 300, perUnit: false, program: 'All', ay: 'AY 2026–2027', active: true },
  { id: 'fee-07', name: 'Insurance & Medical Fee', type: 'Misc', amount: 200, perUnit: false, program: 'All', ay: 'AY 2026–2027', active: true },
  { id: 'fee-08', name: 'Other Fees', type: 'Other', amount: 700, perUnit: false, program: 'All', ay: 'AY 2026–2027', active: true },
];

/** Assessment lines for one student: per-unit fees × units, plus flat fees that apply to the program. */
export const assessFees = (fees: FeeItem[], units: number, program: ProgramCode) =>
  fees
    .filter((f) => f.active && (f.program === 'All' || f.program === program))
    .map((f) => ({ ...f, total: f.perUnit ? f.amount * units : f.amount }));

export const assessmentTotal = (fees: FeeItem[], units: number, program: ProgramCode) =>
  assessFees(fees, units, program).reduce((s, f) => s + f.total, 0);

/* ───────── System settings ───────── */

export interface SystemSettings {
  id: 'system';
  schoolName: string;
  schoolCode: string;
  address: string;
  registrarEmail: string;
  accountingEmail: string;
  adminEmail: string;
  enrollmentOpen: boolean;
  onlineAdmissions: boolean;
  onlinePayments: boolean;
  maxUnits: number;
  minUnits: number;
  downpayment: number;
  lateFeePerDay: number;
  requirementDeadlineDays: number;
  maintenanceMode: boolean;
  sessionTimeout: number;
}

export const initialSettings: SystemSettings[] = [
  {
    id: 'system',
    schoolName: institution.name,
    schoolCode: 'OACTI',
    address: institution.address,
    registrarEmail: 'registrar@oacti.edu.ph',
    accountingEmail: 'accounting@oacti.edu.ph',
    adminEmail: 'admin@oacti.edu.ph',
    enrollmentOpen: true,
    onlineAdmissions: true,
    onlinePayments: true,
    maxUnits: 24,
    minUnits: 12,
    downpayment: 3000,
    lateFeePerDay: 50,
    requirementDeadlineDays: 30,
    maintenanceMode: false,
    sessionTimeout: 60,
  },
];

/* ───────── Payments ledger (Accounting) ───────── */

export type StaffPaymentMethod = 'GCash' | 'Cash' | 'Bank Transfer' | 'Online';
export type StaffPaymentStatus = 'confirmed' | 'pending' | 'rejected';

export interface StaffPayment {
  id: string;
  date: string;
  student: string;
  studentId: string;
  description: string;
  amount: number;
  method: StaffPaymentMethod;
  reference: string;
  proof: boolean;
  status: StaffPaymentStatus;
  verifiedBy?: string;
  orNumber?: string;
}

export const initialStaffPayments: StaffPayment[] = [
  { id: 'PAY-001', date: '2026-07-24', student: 'Juan Miguel S. Reyes', studentId: 'OACTI-2024-0042', description: '1st Semester Tuition — 1st Installment', amount: 7600, method: 'GCash', reference: 'GC20260724001', proof: true, status: 'confirmed', verifiedBy: 'Mr. Alejandro V. Gomez', orNumber: 'OR-2026-09812' },
  { id: 'PAY-002', date: '2026-07-24', student: 'Juan Miguel S. Reyes', studentId: 'OACTI-2024-0042', description: 'Miscellaneous & Registration Fees', amount: 3500, method: 'Cash', reference: 'CASH-001', proof: true, status: 'confirmed', verifiedBy: 'Mr. Felix M. Tan', orNumber: 'OR-2026-09813' },
  { id: 'PAY-003', date: '2026-07-24', student: 'Maria Clara S. Santos', studentId: 'OACTI-2024-0043', description: '1st Semester Full Payment', amount: 15300, method: 'Bank Transfer', reference: 'BT20260724002', proof: true, status: 'confirmed', verifiedBy: 'Mr. Alejandro V. Gomez', orNumber: 'OR-2026-09814' },
  { id: 'PAY-004', date: '2026-07-23', student: 'Mark Daniel T. Flores', studentId: 'OACTI-2025-0071', description: 'Enrollment Downpayment', amount: 3000, method: 'GCash', reference: 'GC20260723005', proof: true, status: 'pending' },
  { id: 'PAY-005', date: '2026-07-23', student: 'Renaldo Kim T. Batista', studentId: 'OACTI-2024-0060', description: 'Application Downpayment', amount: 3000, method: 'GCash', reference: 'GC20260722009', proof: true, status: 'pending' },
  { id: 'PAY-006', date: '2026-07-20', student: 'Patrick Jerome A. Cruz', studentId: 'OACTI-2022-0005', description: '1st Semester Full Payment', amount: 12500, method: 'Cash', reference: 'CASH-002', proof: false, status: 'confirmed', verifiedBy: 'Mr. Felix M. Tan', orNumber: 'OR-2026-09800' },
  { id: 'PAY-007', date: '2026-07-18', student: 'Angela Rose V. Lim', studentId: 'OACTI-2023-0018', description: '1st Semester Full Payment', amount: 13800, method: 'GCash', reference: 'GC20260718011', proof: true, status: 'confirmed', verifiedBy: 'Mr. Alejandro V. Gomez', orNumber: 'OR-2026-09788' },
  { id: 'PAY-008', date: '2026-07-15', student: 'Mark Daniel T. Flores', studentId: 'OACTI-2025-0071', description: '2nd Installment (Partial)', amount: 4300, method: 'Online', reference: 'ONL-2026-0022', proof: true, status: 'rejected', verifiedBy: 'Mr. Felix M. Tan' },
  { id: 'PAY-009', date: '2026-07-14', student: 'Sofia Marie T. Garcia', studentId: 'APP-2026-11234', description: 'Application Downpayment (Applicant)', amount: 3000, method: 'GCash', reference: 'GC20260714003', proof: true, status: 'confirmed', verifiedBy: 'Mr. Alejandro V. Gomez', orNumber: 'OR-2026-09780' },
  { id: 'PAY-010', date: '2026-07-12', student: 'Crisanto Luiz M. Villalba', studentId: 'OACTI-2022-0012', description: 'Balance — 1st Semester 2nd Installment', amount: 6500, method: 'Bank Transfer', reference: 'BT20260712007', proof: true, status: 'confirmed', verifiedBy: 'Mr. Felix M. Tan', orNumber: 'OR-2026-09774' },
];

/* ───────── Student accounts (assessment & balance) ───────── */

export interface StudentAccount {
  id: string; // student number
  name: string;
  program: ProgramCode;
  year: string;
  units: number;
  paid: number;
}

export const initialStudentAccounts: StudentAccount[] = [
  { id: 'OACTI-2024-0042', name: 'Juan Miguel S. Reyes', program: 'AMT', year: '2nd Year', units: 20, paid: 10600 },
  { id: 'OACTI-2024-0043', name: 'Maria Clara S. Santos', program: 'AVT', year: '2nd Year', units: 20, paid: 15300 },
  { id: 'OACTI-2025-0071', name: 'Mark Daniel T. Flores', program: 'AMT', year: '1st Year', units: 20, paid: 8000 },
  { id: 'OACTI-2023-0018', name: 'Angela Rose V. Lim', program: 'AMT', year: '2nd Year', units: 20, paid: 15300 },
  { id: 'OACTI-2022-0005', name: 'Patrick Jerome A. Cruz', program: 'AVT', year: '2nd Year', units: 20, paid: 15300 },
  { id: 'OACTI-2025-0082', name: 'Josephine Marie C. Dela Rosa', program: 'AVT', year: '1st Year', units: 20, paid: 15300 },
  { id: 'OACTI-2024-0060', name: 'Renaldo Kim T. Batista', program: 'AMT', year: '2nd Year', units: 20, paid: 4000 },
  { id: 'OACTI-2022-0012', name: 'Crisanto Luiz M. Villalba', program: 'AMT', year: '2nd Year', units: 20, paid: 13000 },
];

export const monthlyCollections = [
  { month: 'Mar', amount: 46000 },
  { month: 'Apr', amount: 66000 },
  { month: 'May', amount: 81000 },
  { month: 'Jun', amount: 53000 },
  { month: 'Jul', amount: 62200 },
];

/* ───────── Audit log ───────── */

export type AuditStatus = 'success' | 'failed' | 'warning';

export interface AuditEntry {
  id: string;
  at: string;
  user: string;
  role?: StaffAccountRole;
  action: string;
  module: string;
  ip: string;
  status: AuditStatus;
}

export const initialAuditLog: AuditEntry[] = [
  { id: 'au-01', at: '2026-07-24 08:12:03', user: 'Dr. Ramon A. Orson', role: 'admin', action: 'Published announcement: Midterm Examination Schedule', module: 'Announcements', ip: '192.168.1.10', status: 'success' },
  { id: 'au-02', at: '2026-07-24 08:03:22', user: 'Ms. Carmelita B. Navarro', role: 'registrar', action: 'Approved applicant APP-2026-11236 (Ana Villanueva)', module: 'Admissions', ip: '192.168.1.12', status: 'success' },
  { id: 'au-03', at: '2026-07-24 07:58:45', user: 'Mr. Alejandro V. Gomez', role: 'accounting', action: 'Issued receipt OR-2026-09814 for OACTI-2024-0043', module: 'Payments', ip: '192.168.1.15', status: 'success' },
  { id: 'au-04', at: '2026-07-23 16:45:11', user: 'Mr. Felix M. Tan', role: 'accounting', action: 'Verified payment GC20260724001', module: 'Payments', ip: '192.168.1.16', status: 'success' },
  { id: 'au-05', at: '2026-07-23 14:22:09', user: 'UNKNOWN', action: 'Failed login attempt — admin panel', module: 'Auth', ip: '203.177.42.88', status: 'failed' },
  { id: 'au-06', at: '2026-07-23 11:05:34', user: 'Ms. Rosario L. Dela Cruz', role: 'registrar', action: 'Updated student record OACTI-2024-0042', module: 'Student Records', ip: '192.168.1.13', status: 'success' },
  { id: 'au-07', at: '2026-07-22 09:30:00', user: 'Dr. Ramon A. Orson', role: 'admin', action: 'Created staff account: Ms. Lorna C. Espiritu', module: 'Staff Mgmt.', ip: '192.168.1.10', status: 'success' },
  { id: 'au-08', at: '2026-07-22 09:15:22', user: 'UNKNOWN', action: 'Failed login attempt — registrar panel', module: 'Auth', ip: '180.191.120.44', status: 'failed' },
  { id: 'au-09', at: '2026-07-21 15:00:00', user: 'Mr. Felix M. Tan', role: 'accounting', action: 'Rejected payment ONL-2026-0022 — reference mismatch', module: 'Payments', ip: '192.168.1.16', status: 'warning' },
  { id: 'au-10', at: '2026-07-21 10:45:00', user: 'Ms. Carmelita B. Navarro', role: 'registrar', action: 'Processed enrollment for OACTI-2025-0071', module: 'Enrollment', ip: '192.168.1.12', status: 'success' },
  { id: 'au-11', at: '2026-07-20 14:00:00', user: 'Dr. Ramon A. Orson', role: 'admin', action: 'Updated fee configuration — AY 2026–2027', module: 'Fee Config', ip: '192.168.1.10', status: 'success' },
  { id: 'au-12', at: '2026-07-19 09:00:00', user: 'Ms. Rosario L. Dela Cruz', role: 'registrar', action: 'Created student account: APP-2026-11238 approved', module: 'Admissions', ip: '192.168.1.13', status: 'success' },
];

/* ───────── Registrar: applicants ───────── */

export type ApplicantStatus = 'Pending' | 'Under Review' | 'Approved' | 'Rejected';
export type ApplicantType = 'New Student' | 'Transferee' | 'Re-enrollee';

export interface Applicant {
  id: string;
  name: string;
  program: ProgramCode;
  type: ApplicantType;
  date: string;
  status: ApplicantStatus;
  email: string;
  mobile: string;
  payment: number;
  docsSubmitted: boolean;
  docsVerified: boolean;
  paymentVerified: boolean;
  notes: string;
  studentId?: string;
}

export const initialApplicants: Applicant[] = [
  { id: 'APP-2026-11234', name: 'Sofia Marie T. Garcia', program: 'AMT', type: 'New Student', date: '2026-07-20', status: 'Under Review', email: 'sofia.garcia@gmail.com', mobile: '09171111111', payment: 3000, docsSubmitted: true, docsVerified: true, paymentVerified: true, notes: 'Complete. Awaiting committee review.' },
  { id: 'APP-2026-11235', name: 'Carlos Eduardo M. Ramos', program: 'AVT', type: 'New Student', date: '2026-07-21', status: 'Pending', email: 'carlos.ramos@gmail.com', mobile: '09172222222', payment: 3000, docsSubmitted: true, docsVerified: false, paymentVerified: false, notes: 'Down payment proof uploaded; documents not yet checked.' },
  { id: 'APP-2026-11236', name: 'Ana Bernadette L. Villanueva', program: 'AMT', type: 'New Student', date: '2026-07-19', status: 'Approved', email: 'ana.villanueva@gmail.com', mobile: '09173333333', payment: 3000, docsSubmitted: true, docsVerified: true, paymentVerified: true, notes: 'Approved by committee on Jul 24.', studentId: 'OACTI-2026-0101' },
  { id: 'APP-2026-11237', name: 'Miguel Lorenzo C. Perez', program: 'AMT', type: 'Transferee', date: '2026-07-18', status: 'Under Review', email: 'miguel.perez@gmail.com', mobile: '09174444444', payment: 3000, docsSubmitted: true, docsVerified: false, paymentVerified: true, notes: 'Transcript for credit evaluation forwarded to the Dean.' },
  { id: 'APP-2026-11238', name: 'Kristine Joy A. Soriano', program: 'AVT', type: 'New Student', date: '2026-07-17', status: 'Approved', email: 'kristine.soriano@gmail.com', mobile: '09175555555', payment: 3000, docsSubmitted: true, docsVerified: true, paymentVerified: true, notes: 'Student account created.', studentId: 'OACTI-2026-0102' },
  { id: 'APP-2026-11239', name: 'Ramon Danilo B. Aquino', program: 'AMT', type: 'New Student', date: '2026-07-15', status: 'Rejected', email: 'ramon.aquino@gmail.com', mobile: '09176666666', payment: 0, docsSubmitted: false, docsVerified: false, paymentVerified: false, notes: 'Incomplete requirements after 30 days.' },
  { id: 'APP-2026-11240', name: 'Elaine Patricia R. Mendez', program: 'AVT', type: 'New Student', date: '2026-07-24', status: 'Pending', email: 'elaine.mendez@gmail.com', mobile: '09177777777', payment: 3000, docsSubmitted: false, docsVerified: false, paymentVerified: false, notes: '' },
  { id: 'APP-2026-11241', name: 'Benedict C. Torres', program: 'AMT', type: 'Re-enrollee', date: '2026-07-24', status: 'Under Review', email: 'benedict.torres@gmail.com', mobile: '09178888888', payment: 3000, docsSubmitted: true, docsVerified: true, paymentVerified: false, notes: 'Returning after one-semester leave.' },
];

/* ───────── Registrar: student records ───────── */

export type DocKey = 'reportCard' | 'goodMoral' | 'birthCert' | 'medical' | 'idPhoto' | 'enrollForm';
export type DocStatus = 'Verified' | 'Submitted' | 'Pending' | 'Rejected';
export type EnrollmentState = 'Enrolled' | 'Pending Payment' | 'Pending Docs' | 'Not Enrolled';

export const DOC_LABELS: Record<DocKey, { short: string; long: string }> = {
  reportCard: { short: 'Report Card', long: 'Report Card' },
  goodMoral: { short: 'Good Moral', long: 'Good Moral' },
  birthCert: { short: 'Birth Cert', long: 'Birth Certificate' },
  medical: { short: 'Medical Cert', long: 'Medical Cert.' },
  idPhoto: { short: 'ID Photo', long: 'ID Photos' },
  enrollForm: { short: 'Enroll Form', long: 'Enrollment Form' },
};
export const DOC_KEYS = Object.keys(DOC_LABELS) as DocKey[];

export interface StudentRecord {
  id: string;
  name: string;
  program: ProgramCode;
  year: string;
  section: string;
  email: string;
  mobile: string;
  enrolledSince: string;
  gwa: number | null;
  address: string;
  status: 'Active' | 'On Leave';
  enrollment: EnrollmentState;
  subjects: number | null;
  docs: Record<DocKey, DocStatus>;
}

const allVerified: Record<DocKey, DocStatus> = { reportCard: 'Verified', goodMoral: 'Verified', birthCert: 'Verified', medical: 'Verified', idPhoto: 'Verified', enrollForm: 'Verified' };

export const initialStudentRecords: StudentRecord[] = [
  { id: 'OACTI-2024-0042', name: 'Juan Miguel S. Reyes', program: 'AMT', year: '2nd Year', section: 'AMT-2A', email: 'jm.reyes@oasis.edu.ph', mobile: '09171234567', enrolledSince: '2024-08-05', gwa: 86.57, address: 'Blk 12, Mactan, Lapu-Lapu City, Cebu', status: 'Active', enrollment: 'Pending Payment', subjects: null, docs: { ...allVerified } },
  { id: 'OACTI-2024-0043', name: 'Maria Clara S. Santos', program: 'AVT', year: '2nd Year', section: 'AVT-2A', email: 'OACTI-2024-0043@oasis.edu.ph', mobile: '09179876543', enrolledSince: '2024-08-05', gwa: 89.12, address: 'Pajo, Lapu-Lapu City, Cebu', status: 'Active', enrollment: 'Enrolled', subjects: 8, docs: { ...allVerified } },
  { id: 'OACTI-2025-0071', name: 'Mark Daniel T. Flores', program: 'AMT', year: '1st Year', section: 'AMT-1B', email: 'OACTI-2025-0071@oasis.edu.ph', mobile: '09181112233', enrolledSince: '2025-08-04', gwa: 84.3, address: 'Basak, Lapu-Lapu City, Cebu', status: 'Active', enrollment: 'Pending Docs', subjects: null, docs: { reportCard: 'Verified', goodMoral: 'Submitted', birthCert: 'Pending', medical: 'Verified', idPhoto: 'Verified', enrollForm: 'Submitted' } },
  { id: 'OACTI-2023-0018', name: 'Angela Rose V. Lim', program: 'AMT', year: '2nd Year', section: 'AMT-2B', email: 'OACTI-2023-0018@oasis.edu.ph', mobile: '09182223344', enrolledSince: '2023-08-07', gwa: 91.05, address: 'Marigondon, Lapu-Lapu City, Cebu', status: 'Active', enrollment: 'Enrolled', subjects: 8, docs: { ...allVerified } },
  { id: 'OACTI-2022-0005', name: 'Patrick Jerome A. Cruz', program: 'AVT', year: '2nd Year', section: 'AVT-2B', email: 'OACTI-2022-0005@oasis.edu.ph', mobile: '09183334455', enrolledSince: '2022-08-08', gwa: 87.4, address: 'Mandaue City, Cebu', status: 'Active', enrollment: 'Enrolled', subjects: 6, docs: { ...allVerified } },
  { id: 'OACTI-2025-0082', name: 'Josephine Marie C. Dela Rosa', program: 'AVT', year: '1st Year', section: 'AVT-1A', email: 'OACTI-2025-0082@oasis.edu.ph', mobile: '09184445566', enrolledSince: '2025-08-04', gwa: 85.9, address: 'Cordova, Cebu', status: 'On Leave', enrollment: 'Not Enrolled', subjects: null, docs: { ...allVerified } },
  { id: 'OACTI-2024-0060', name: 'Renaldo Kim T. Batista', program: 'AMT', year: '2nd Year', section: 'AMT-2B', email: 'OACTI-2024-0060@oasis.edu.ph', mobile: '09185556677', enrolledSince: '2024-08-05', gwa: 82.75, address: 'Agus, Lapu-Lapu City, Cebu', status: 'Active', enrollment: 'Pending Docs', subjects: null, docs: { reportCard: 'Submitted', goodMoral: 'Pending', birthCert: 'Verified', medical: 'Submitted', idPhoto: 'Verified', enrollForm: 'Pending' } },
  { id: 'OACTI-2022-0012', name: 'Crisanto Luiz M. Villalba', program: 'AMT', year: '2nd Year', section: 'AMT-2A', email: 'OACTI-2022-0012@oasis.edu.ph', mobile: '09186667788', enrolledSince: '2022-08-08', gwa: 88.2, address: 'Babag, Lapu-Lapu City, Cebu', status: 'Active', enrollment: 'Pending Payment', subjects: null, docs: { ...allVerified } },
];
