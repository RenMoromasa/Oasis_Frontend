// ─────────────────────────────────────────────────────────────
// Student Portal data — mirrors the "OASIS-Wireframes" Figma frames
// (Study Load, Schedule, Grades, Academic Records, Prospectus,
//  Calendar, Enrollment, Balance & Fees, Payment History,
//  Requirements, Announcements).
// ─────────────────────────────────────────────────────────────

/** "Today" as depicted in the portal wireframes. */
export const PORTAL_TODAY = '2026-07-20';

export const portalStudent = {
  firstName: 'Juan Miguel',
  fullName: 'Juan Miguel S. Reyes',
  initials: 'JR',
  studentId: 'OACTI-2024-0042',
  email: 'jm.reyes@oasis.edu.ph',
  program: 'BSAMT',
  programName: 'Bachelor of Science in Aviation Maintenance Technology',
  yearLevel: '2nd Year',
  section: 'AMT-2A',
  semester: '1st Semester',
  academicYear: 'AY 2026–2027',
  status: 'Regular',
  adviser: 'Engr. Roberto C. Cruz',
  registrar: 'Ms. Carmelita B. Navarro',
};

/* ═════════════════════════ Current subjects ═════════════════════════ */

export type SubjectType = 'Lecture' | 'Lab';
export type Day = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';

export interface PortalSubject {
  code: string;
  title: string;
  shortTitle: string;
  type: SubjectType;
  units: number;
  instructor: string;
  scheduleLabel: string;
  days: Day[];
  start: string; // 24h "HH:MM"
  end: string;
  room: string;
  shortRoom: string;
  color: string; // accent bar / timetable color (hex, from Figma)
}

export const portalSubjects: PortalSubject[] = [
  { code: 'AMT201', title: 'Aircraft Powerplant Theory', shortTitle: 'Powerplant Theory', type: 'Lecture', units: 3, instructor: 'Engr. Roberto C. Cruz', scheduleLabel: 'MWF 7:50 – 8:50 AM', days: ['Mon', 'Wed', 'Fri'], start: '07:50', end: '08:50', room: 'Room 201, RLW Building', shortRoom: 'Rm 201', color: '#1a5cad' },
  { code: 'AMT202', title: 'Airframe Structures & Systems', shortTitle: 'Airframe Structures', type: 'Lecture', units: 3, instructor: 'Engr. Maria L. Santos', scheduleLabel: 'TTh 7:50 – 9:10 AM', days: ['Tue', 'Thu'], start: '07:50', end: '09:10', room: 'Room 202, RLW Building', shortRoom: 'Rm 202', color: '#7c3aed' },
  { code: 'AMT203', title: 'Aviation Safety & Regulations', shortTitle: 'Aviation Safety', type: 'Lecture', units: 3, instructor: 'Capt. Jose A. Delgado', scheduleLabel: 'MWF 9:10 – 10:10 AM', days: ['Mon', 'Wed', 'Fri'], start: '09:10', end: '10:10', room: 'Room 103, Main Building', shortRoom: 'Rm 103', color: '#0d9488' },
  { code: 'AMT204', title: 'Aircraft Electrical Systems', shortTitle: 'Electrical Systems', type: 'Lecture', units: 3, instructor: 'Engr. Ana P. Villanueva', scheduleLabel: 'TTh 9:20 – 10:40 AM', days: ['Tue', 'Thu'], start: '09:20', end: '10:40', room: 'Room 204, RLW Building', shortRoom: 'Rm 204', color: '#ea580c' },
  { code: 'AMT205', title: 'Aviation Mathematics & Physics', shortTitle: 'Aviation Math', type: 'Lecture', units: 3, instructor: 'Prof. Carlo M. Reyes', scheduleLabel: 'MWF 10:20 – 11:20 AM', days: ['Mon', 'Wed', 'Fri'], start: '10:20', end: '11:20', room: 'Room 105, Main Building', shortRoom: 'Rm 105', color: '#db2777' },
  { code: 'AMT206L', title: 'Aircraft Systems Laboratory', shortTitle: 'Systems Lab', type: 'Lab', units: 2, instructor: 'Engr. Roberto C. Cruz', scheduleLabel: 'Fri 1:00 – 5:00 PM', days: ['Fri'], start: '13:00', end: '17:00', room: 'Aviation Lab, Building C', shortRoom: 'Aviation Lab, Bldg C', color: '#16a34a' },
  { code: 'GE101', title: 'Technical Communication', shortTitle: 'Technical Comm.', type: 'Lecture', units: 3, instructor: 'Prof. Liza R. Mendoza', scheduleLabel: 'TTh 1:00 – 2:20 PM', days: ['Tue', 'Thu'], start: '13:00', end: '14:20', room: 'Room 106, Main Building', shortRoom: 'Rm 106', color: '#475569' },
];

/* ═════════════════════════ Grades (current term) ═════════════════════════ */

export interface CurrentGrade {
  code: string;
  prelim: number | null;
  midterm: number | null;
  finals: number | null;
}

/** Prelim period only — midterm/finals not yet posted. */
export const currentGrades: CurrentGrade[] = [
  { code: 'AMT201', prelim: 87, midterm: null, finals: null },
  { code: 'AMT202', prelim: 91, midterm: null, finals: null },
  { code: 'AMT203', prelim: 78, midterm: null, finals: null },
  { code: 'AMT204', prelim: 85, midterm: null, finals: null },
  { code: 'AMT205', prelim: 82, midterm: null, finals: null },
  { code: 'AMT206L', prelim: 90, midterm: null, finals: null },
  { code: 'GE101', prelim: 93, midterm: null, finals: null },
];

export type Rating = 'Excellent' | 'Very Good' | 'Good' | 'Satisfactory' | 'Failed';

/** OASIS grading scale (Figma "Grading Scale" card). */
export const ratingFor = (grade: number): Rating => {
  if (grade >= 90) return 'Excellent';
  if (grade >= 85) return 'Very Good';
  if (grade >= 80) return 'Good';
  if (grade >= 75) return 'Satisfactory';
  return 'Failed';
};

export const gradingScale: { range: string; rating: Rating }[] = [
  { range: '90–100', rating: 'Excellent' },
  { range: '85–89', rating: 'Very Good' },
  { range: '80–84', rating: 'Good' },
  { range: '75–79', rating: 'Satisfactory' },
  { range: 'Below 75', rating: 'Failed' },
];

/* ═════════════════════════ Academic records ═════════════════════════ */

export interface RecordSubject {
  code: string;
  title: string;
  units: number;
  grade: number | null;
}

export interface RecordTerm {
  id: string;
  label: string;
  academicYear: string;
  status: 'Completed' | 'In Progress';
  subjects: RecordSubject[];
}

export const academicRecords: RecordTerm[] = [
  {
    id: 'y1s1',
    label: '1st Semester',
    academicYear: 'AY 2024–2025',
    status: 'Completed',
    subjects: [
      { code: 'AMT101', title: 'Introduction to Aviation Technology', units: 3, grade: 88 },
      { code: 'AMT102', title: 'Aircraft Materials & Hardware', units: 3, grade: 85 },
      { code: 'AMT103', title: 'Basic Aerodynamics', units: 3, grade: 90 },
      { code: 'GE001', title: 'Purposive Communication', units: 3, grade: 91 },
      { code: 'GE002', title: 'Mathematics in the Modern World', units: 3, grade: 83 },
      { code: 'GE003', title: 'Understanding the Self', units: 3, grade: 87 },
      { code: 'PE1', title: 'Physical Education 1', units: 2, grade: 93 },
      { code: 'NSTP1', title: 'NSTP 1', units: 3, grade: 95 },
    ],
  },
  {
    id: 'y1s2',
    label: '2nd Semester',
    academicYear: 'AY 2024–2025',
    status: 'Completed',
    subjects: [
      { code: 'AMT104', title: 'Aircraft Drawing & Blueprint Reading', units: 3, grade: 89 },
      { code: 'AMT105', title: 'Aviation Physics', units: 3, grade: 86 },
      { code: 'AMT106', title: 'Hand Tools & Measuring Instruments', units: 2, grade: 92 },
      { code: 'GE004', title: 'Readings in Philippine History', units: 3, grade: 90 },
      { code: 'GE005', title: 'The Contemporary World', units: 3, grade: 89 },
      { code: 'GE006', title: 'Art Appreciation', units: 3, grade: 91 },
      { code: 'PE2', title: 'Physical Education 2', units: 2, grade: 93 },
      { code: 'NSTP2', title: 'NSTP 2', units: 3, grade: 84 },
    ],
  },
  {
    id: 'y2s1',
    label: '1st Semester',
    academicYear: 'AY 2026–2027',
    status: 'In Progress',
    subjects: portalSubjects.map((s) => ({ code: s.code, title: s.title, units: s.units, grade: null })),
  },
];

/** Units-weighted average of the graded subjects in a term. */
export const termGwa = (subjects: RecordSubject[]) => {
  const graded = subjects.filter((s) => s.grade !== null);
  const units = graded.reduce((sum, s) => sum + s.units, 0);
  return units ? graded.reduce((sum, s) => sum + (s.grade ?? 0) * s.units, 0) / units : 0;
};

/* ═════════════════════════ Prospectus (BSAMT) ═════════════════════════ */

export interface ProspectusTerm {
  id: string;
  label: string;
  status: 'Completed' | 'Current' | 'Upcoming';
  subjects: { code: string; title: string; units: number }[];
}

const recordToProspectus = (id: string) => academicRecords.find((t) => t.id === id)!.subjects.map(({ code, title, units }) => ({ code, title, units }));

export const prospectus: ProspectusTerm[] = [
  { id: 'p11', label: '1st Year — 1st Semester', status: 'Completed', subjects: recordToProspectus('y1s1') },
  { id: 'p12', label: '1st Year — 2nd Semester', status: 'Completed', subjects: recordToProspectus('y1s2') },
  { id: 'p21', label: '2nd Year — 1st Semester', status: 'Current', subjects: portalSubjects.map(({ code, title, units }) => ({ code, title, units })) },
  {
    id: 'p22',
    label: '2nd Year — 2nd Semester',
    status: 'Upcoming',
    subjects: [
      { code: 'AMT207', title: 'Turbine Engine Theory', units: 3 },
      { code: 'AMT208', title: 'Aircraft Hydraulic & Pneumatic Systems', units: 3 },
      { code: 'AMT209', title: 'Avionics Fundamentals', units: 3 },
      { code: 'AMT210L', title: 'Powerplant Laboratory', units: 2 },
      { code: 'AMT211', title: 'Human Factors in Aviation Maintenance', units: 3 },
      { code: 'GE102', title: 'Ethics', units: 3 },
      { code: 'PE3', title: 'Physical Education 3', units: 2 },
    ],
  },
  {
    id: 'p31',
    label: '3rd Year — 1st Semester',
    status: 'Upcoming',
    subjects: [
      { code: 'AMT301', title: 'Aircraft Inspection & Maintenance Procedures', units: 3 },
      { code: 'AMT302', title: 'Propeller Systems', units: 3 },
      { code: 'AMT303', title: 'Aircraft Fuel Systems', units: 3 },
      { code: 'AMT304L', title: 'Airframe Laboratory', units: 2 },
      { code: 'AMT305', title: 'Aviation Legislation (PCAR)', units: 3 },
      { code: 'GE103', title: 'Science, Technology & Society', units: 3 },
    ],
  },
  {
    id: 'p32',
    label: '3rd Year — 2nd Semester',
    status: 'Upcoming',
    subjects: [
      { code: 'AMT306', title: 'Composite & Non-Metallic Structures', units: 3 },
      { code: 'AMT307', title: 'Aircraft Instruments & Navigation Systems', units: 3 },
      { code: 'AMT308L', title: 'Powerplant Overhaul Laboratory', units: 2 },
      { code: 'AMT309', title: 'Maintenance Planning & Technical Records', units: 3 },
      { code: 'GE104', title: 'The Life and Works of Rizal', units: 3 },
    ],
  },
  {
    id: 'p41',
    label: '4th Year — 1st Semester',
    status: 'Upcoming',
    subjects: [
      { code: 'AMT401', title: 'CAAP Licensure Review I', units: 3 },
      { code: 'AMT402', title: 'Research Methods in Aviation', units: 3 },
      { code: 'AMT403', title: 'On-the-Job Training I (320 hrs)', units: 6 },
    ],
  },
  {
    id: 'p42',
    label: '4th Year — 2nd Semester',
    status: 'Upcoming',
    subjects: [
      { code: 'AMT404', title: 'CAAP Licensure Review II', units: 3 },
      { code: 'AMT405', title: 'Capstone Project', units: 3 },
      { code: 'AMT406', title: 'On-the-Job Training II (320 hrs)', units: 6 },
    ],
  },
];

/* ═════════════════════════ Academic calendar ═════════════════════════ */

export type PortalEventType = 'Exam / Assessment' | 'Holiday' | 'Submission Deadline' | 'Activity / Event' | 'Academic';

export interface PortalEvent {
  id: string;
  date: string; // ISO
  title: string;
  type: PortalEventType;
}

export const portalEvents: PortalEvent[] = [
  { id: 'pe-01', date: '2026-07-18', title: 'Official Enrollment Closes', type: 'Academic' },
  { id: 'pe-02', date: '2026-07-21', title: 'Simulation Lab Reopening', type: 'Activity / Event' },
  { id: 'pe-03', date: '2026-07-22', title: 'Quiz — AMT204', type: 'Exam / Assessment' },
  { id: 'pe-04', date: '2026-07-25', title: 'Quiz — AMT201', type: 'Exam / Assessment' },
  { id: 'pe-05', date: '2026-07-28', title: 'GE101 Report Due', type: 'Submission Deadline' },
  { id: 'pe-06', date: '2026-07-30', title: 'PS #4 Due — AMT205', type: 'Submission Deadline' },
  { id: 'pe-07', date: '2026-08-01', title: 'National Heroes Day', type: 'Holiday' },
  { id: 'pe-08', date: '2026-08-04', title: 'Aviation Day Celebration', type: 'Activity / Event' },
  { id: 'pe-09', date: '2026-08-12', title: 'Lab Practical — AMT206L', type: 'Exam / Assessment' },
  { id: 'pe-10', date: '2026-08-21', title: 'Ninoy Aquino Day', type: 'Holiday' },
  { id: 'pe-11', date: '2026-09-04', title: 'Midterm Exam Permits Released', type: 'Academic' },
  { id: 'pe-12', date: '2026-09-28', title: 'Midterm Examinations Begin', type: 'Exam / Assessment' },
];

/* ═════════════════════════ Enrollment ═════════════════════════ */

export const enrollment = {
  number: 'ENR-2026-00312',
  date: 'July 18, 2026',
  status: 'Officially Enrolled',
  documents: [
    { name: 'Class Card', status: 'Issued' as const },
    { name: 'Certificate of Registration (COR)', status: 'Printed' as const },
    { name: 'Study Permit', status: 'Valid' as const },
  ],
};

export type EnrollmentRecord = typeof enrollment;

/* ═════════════════════════ Assessment & payments ═════════════════════════ */

export interface FeeGroup {
  category: 'Tuition Fees' | 'Laboratory Fees' | 'Miscellaneous Fees' | 'Other Fees';
  items: { label: string; amount: number }[];
}

export const feeGroups: FeeGroup[] = [
  { category: 'Tuition Fees', items: [{ label: 'Tuition Fee (20 units × ₱380/unit)', amount: 7_600 }] },
  { category: 'Laboratory Fees', items: [{ label: 'Aircraft Systems Laboratory Fee', amount: 3_500 }] },
  {
    category: 'Miscellaneous Fees',
    items: [
      { label: 'Miscellaneous Fee', amount: 2_500 },
      { label: 'Registration Fee', amount: 500 },
      { label: 'Library Fee', amount: 300 },
      { label: 'Insurance & Medical Fee', amount: 200 },
    ],
  },
  { category: 'Other Fees', items: [{ label: 'Other Fees', amount: 700 }] },
];

export const paymentOptions = [
  { name: 'Over-the-Counter', detail: 'Finance Office, Mon–Fri 8AM–4PM' },
  { name: 'GCash', detail: '0917-XXX-XXXX · Orson Aerospace Finance' },
  { name: 'Bank Transfer', detail: 'BDO · Account details at Finance Office' },
];

export type PortalPaymentMethod = 'GCash' | 'Cash' | 'Bank Transfer';

export interface PortalPayment {
  ref: string;
  date: string;
  description: string;
  method: PortalPaymentMethod;
  amount: number;
  receiptNo: string | null;
  status: 'Confirmed' | 'Pending';
}

export const portalPayments: PortalPayment[] = [
  { ref: 'PAY-001', date: 'July 18, 2026', description: 'Enrollment Payment — 1st Installment', method: 'GCash', amount: 7_600, receiptNo: 'OR-2026-09812', status: 'Confirmed' },
  { ref: 'PAY-002', date: 'July 18, 2026', description: 'Miscellaneous & Registration Fees', method: 'Cash', amount: 3_500, receiptNo: 'OR-2026-09813', status: 'Confirmed' },
  { ref: 'PAY-003', date: 'August 28, 2026', description: '2nd Installment (Estimated)', method: 'Cash', amount: 4_700, receiptNo: null, status: 'Pending' },
];

/* ═════════════════════════ Requirements ═════════════════════════ */

export type RequirementStatus = 'Verified' | 'Submitted' | 'Pending';

export interface Requirement {
  id: string;
  group: 'Admission Requirements' | 'Enrollment Documents';
  name: string;
  status: RequirementStatus;
  submittedOn?: string;
  note: string;
}

export const initialRequirements: Requirement[] = [
  { id: 'rq-01', group: 'Admission Requirements', name: 'Grade 12 Report Card (Original)', status: 'Verified', submittedOn: 'July 10, 2026', note: 'Authenticated copy verified by Registrar' },
  { id: 'rq-02', group: 'Admission Requirements', name: 'Certificate of Good Moral Character', status: 'Verified', submittedOn: 'July 10, 2026', note: 'Issued by previous school' },
  { id: 'rq-03', group: 'Admission Requirements', name: 'PSA Birth Certificate', status: 'Verified', submittedOn: 'July 10, 2026', note: 'Authenticated PSA copy accepted' },
  { id: 'rq-04', group: 'Admission Requirements', name: 'Medical Certificate', status: 'Verified', submittedOn: 'July 12, 2026', note: 'Issued by licensed physician' },
  { id: 'rq-05', group: 'Admission Requirements', name: '2×2 ID Photos (2 pcs)', status: 'Verified', submittedOn: 'July 10, 2026', note: 'White background, accepted' },
  { id: 'rq-06', group: 'Admission Requirements', name: 'Accomplished Admission Form', status: 'Verified', submittedOn: 'July 10, 2026', note: 'Signed and notarized' },
  { id: 'rq-07', group: 'Enrollment Documents', name: 'Certificate of Registration (COR)', status: 'Submitted', submittedOn: 'July 18, 2026', note: 'Copy retained by Registrar’s Office' },
  { id: 'rq-08', group: 'Enrollment Documents', name: 'Study Load Form', status: 'Verified', submittedOn: 'July 18, 2026', note: 'Adviser’s signature confirmed' },
  { id: 'rq-09', group: 'Enrollment Documents', name: 'Enrollment Assessment Form', status: 'Verified', submittedOn: 'July 18, 2026', note: 'Finance Office copy received' },
  { id: 'rq-10', group: 'Enrollment Documents', name: 'Parent’s / Guardian’s Consent Form', status: 'Pending', note: 'Please submit to the Registrar’s Office' },
];

/* ═════════════════════════ Announcements ═════════════════════════ */

export type PortalAnnouncementCategory = 'Urgent' | 'Academic' | 'Event' | 'Administrative';

export interface PortalAnnouncement {
  id: string;
  title: string;
  category: PortalAnnouncementCategory;
  date: string;
  body: string;
  isNew: boolean;
}

export const portalAnnouncements: PortalAnnouncement[] = [
  {
    id: 'pa-1',
    title: 'Important: Midterm Examination Schedule Released',
    category: 'Urgent',
    date: 'July 22, 2026',
    isNew: true,
    body: 'The official midterm examination schedule for 1st Semester AY 2026–2027 has been posted on the bulletin board and uploaded to OASIS. Examinations will be held September 28 – October 3, 2026. Students are reminded to present their exam permits.',
  },
  {
    id: 'pa-2',
    title: 'Preliminary Grade Encoding Deadline — July 30',
    category: 'Academic',
    date: 'July 20, 2026',
    isNew: true,
    body: 'Faculty members are reminded that preliminary grades must be encoded in OASIS on or before July 30, 2026. Students may view released prelim grades under Academic → Grades once encoding is complete.',
  },
  {
    id: 'pa-3',
    title: 'Enrollment for AY 2026–2027 Now Open',
    category: 'Administrative',
    date: 'July 18, 2026',
    isNew: false,
    body: 'Enrollment for the 1st Semester of AY 2026–2027 is now open. Settle your downpayment at the Finance Office or via GCash, then secure your Certificate of Registration (COR) and class card at the Registrar’s Office.',
  },
  {
    id: 'pa-4',
    title: 'Aviation Day Celebration — August 4, 2026',
    category: 'Event',
    date: 'July 15, 2026',
    isNew: false,
    body: 'Join the OACTI community for our Aviation Day Celebration on August 4, 2026 at the Aviation Lab grounds. Activities include an aircraft static display, a skills competition, and talks from industry partners. Attendance is required for all AMT students.',
  },
  {
    id: 'pa-5',
    title: 'Simulation Lab Schedule for 2nd Year AMT Students',
    category: 'Academic',
    date: 'July 10, 2026',
    isNew: false,
    body: 'The Simulation Lab reopens on July 21, 2026. 2nd Year AMT students are scheduled every Friday afternoon alongside AMT206L. Wear complete PPE and bring your class card for lab entry.',
  },
  {
    id: 'pa-6',
    title: 'Student IDs Now Available for Claiming',
    category: 'Administrative',
    date: 'July 5, 2026',
    isNew: false,
    body: 'Student IDs for AY 2026–2027 are now available at the Registrar’s Office, Monday to Friday, 8:00 AM – 5:00 PM. Present your COR and one valid ID when claiming.',
  },
];
