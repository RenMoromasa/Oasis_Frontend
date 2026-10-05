// ─────────────────────────────────────────────────────────────
// OASIS domain types
// ─────────────────────────────────────────────────────────────

export type ProgramCode = 'AMT' | 'AVT';
export type ExamProgram = 'AMT' | 'AVT' | 'PPL' | 'EXT';
export type ExamType = 'Theoretical' | 'Practical';

/* ───────── People ───────── */

export interface Guardian {
  name: string;
  relationship: string;
  contactNumber: string;
}

export interface Student {
  id: string;
  studentNumber: string;
  firstName: string;
  middleName: string;
  lastName: string;
  suffix?: string;
  birthPlace?: string;
  religion?: string;
  personalEmail?: string;
  program: ProgramCode;
  programName: string;
  yearLevel: 1 | 2;
  section: string;
  status: 'Regular' | 'Irregular';
  email: string;
  contactNumber: string;
  birthDate: string;
  sex: 'Male' | 'Female';
  civilStatus: string;
  nationality: string;
  address: string;
  guardian: Guardian;
  admissionDate: string;
  academicYear: string;
  semester: string;
  gwa: number;
  enrolledUnits: number;
  attendanceRate: number;
  avatarInitials: string;
}

export interface Instructor {
  id: string;
  name: string;
  title: string;
}

/* ───────── Curriculum ───────── */

export interface Course {
  code: string;
  title: string;
  lectureHours: number;
  labHours: number;
  units: number;
  prerequisites: string[];
  category: 'General Education' | 'Core' | 'Specialization' | 'OJT';
}

export interface CurriculumTerm {
  yearLevel: 1 | 2;
  semester: '1st Semester' | '2nd Semester' | 'Summer';
  courses: Course[];
}

export interface Program {
  code: ProgramCode;
  /** Label shown on program cards (e.g. "AVIONICS" for AVT, as on the school flyer). */
  tag: string;
  name: string;
  shortDescription: string;
  duration: string;
  licensure: string;
  outcomes: string[];
  careers: string[];
  curriculum: CurriculumTerm[];
}

/* ───────── Enrollment / Academics ───────── */

export type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';

export interface ClassMeeting {
  day: Weekday;
  start: string; // "07:30" 24h
  end: string;
  room: string;
  type: 'Lecture' | 'Laboratory';
}

export interface EnrolledCourse {
  code: string;
  title: string;
  units: number;
  section: string;
  instructor: string;
  meetings: ClassMeeting[];
  color: string; // tailwind color key used for timetable blocks
}

export interface GradeRecord {
  code: string;
  title: string;
  units: number;
  prelim: number | null;
  midterm: number | null;
  finals: number | null;
  instructor: string;
}

export interface GradeTerm {
  id: string;
  label: string;
  academicYear: string;
  status: 'Completed' | 'In Progress';
  records: GradeRecord[];
}

/* ───────── Announcements & Calendar ───────── */

export type AnnouncementCategory = 'Urgent' | 'Academic' | 'Event' | 'Administrative';

/** Topic filters used on the public Announcements page. */
export type AnnouncementTopic = 'Academic' | 'Facilities' | 'Licensure' | 'Health' | 'Scholarships' | 'Events' | 'Admissions';

export interface Announcement {
  id: string;
  title: string;
  category: AnnouncementCategory;
  topic: AnnouncementTopic;
  date: string; // ISO
  author: string;
  summary: string;
  body: string;
  pinned?: boolean;
}

export type CalendarEventType = 'Academic' | 'Holiday' | 'Examination' | 'Event' | 'Enrollment' | 'Licensure';

export interface CalendarEvent {
  id: string;
  title: string;
  start: string; // ISO date
  end?: string;
  type: CalendarEventType;
  location?: string;
  description: string;
  /** Display time, e.g. "8:30 AM – 3:00 PM". */
  time?: string;
  /** Card tag on the Events page. */
  tag?: 'Ceremony' | 'Academic' | 'Community' | 'Exam' | 'Licensure' | 'Holiday';
}

/* ───────── FAQ & Chatbot ───────── */

export interface FAQItem {
  id: string;
  category: 'Admissions' | 'Programs' | 'Payments' | 'Licensure' | 'Student Portal' | 'Records';
  question: string;
  answer: string;
}

export interface ChatMessage {
  id: string;
  from: 'bot' | 'user';
  text: string;
  time: string;
}

export interface ChatIntent {
  keywords: string[];
  reply: string;
}

/* ───────── Documents ───────── */

export type DocumentStatus = 'Verified' | 'Pending Review' | 'Missing' | 'Overdue';

export interface UploadedFile {
  name: string;
  size: number;
  type: string;
  previewUrl?: string;
  uploadedAt: string;
}

export interface StudentDocument {
  id: string;
  name: string;
  description: string;
  required: boolean;
  deadline: string;
  status: DocumentStatus;
  file?: UploadedFile;
  remarks?: string;
  verifiedBy?: string;
}

/* ───────── Assessment & Payments ───────── */

export interface FeeItem {
  id: string;
  category: 'Tuition' | 'Laboratory' | 'Miscellaneous';
  description: string;
  amount: number;
}

export type PaymentChannel = 'GCash' | 'Bank Transfer' | 'Cashier (Over-the-counter)';
export type PaymentStatus = 'Verified' | 'Pending Verification' | 'Rejected';

export interface Payment {
  id: string;
  date: string;
  channel: PaymentChannel;
  referenceNumber: string;
  amount: number;
  status: PaymentStatus;
  orNumber?: string;
  description: string;
  receipt?: UploadedFile;
}

export interface Assessment {
  academicYear: string;
  semester: string;
  fees: FeeItem[];
  paymentScheme: 'Full' | 'Installment';
  dueDates: { label: string; date: string; amount: number }[];
}

/* ───────── Notifications ───────── */

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  tone: 'info' | 'success' | 'warning' | 'danger';
}

export interface Toast {
  id: string;
  title: string;
  message?: string;
  tone: 'info' | 'success' | 'warning' | 'danger';
}

/* ───────── Licensure ───────── */

export interface LicensureSubject {
  code: string;
  title: string;
  items: number;
  durationMinutes: number;
}

export interface LicensureProgramInfo {
  code: ExamProgram;
  name: string;
  description: string;
  subjects: Record<ExamType, LicensureSubject[]>;
}

export interface FeeSchedule {
  program: ExamProgram;
  examType: ExamType;
  perSubject: number;
  orientationFee: number;
  processingFee: number;
}

export interface ExamSlot {
  id: string;
  date: string; // ISO date
  session: 'AM' | 'PM';
  time: string;
  examType: ExamType;
  programs: ExamProgram[];
  venue: string;
  capacity: number;
  booked: number;
  caapWindow: string;
}

export type ReservationStatus = 'Pending Verification' | 'Payment Verified' | 'Confirmed' | 'Rejected';

export interface LicensureRegistration {
  id: string;
  serialId: string;
  examineeName: string;
  examType: ExamType;
  program: ExamProgram;
  externalTrack?: ProgramCode;
  subjects: LicensureSubject[];
  slot: ExamSlot;
  documents: {
    tor?: UploadedFile;
    graduationCert?: UploadedFile;
    idPhoto?: UploadedFile;
  };
  payment: {
    channel: PaymentChannel;
    referenceNumber: string;
    amount: number;
    receipt?: UploadedFile;
  };
  fees: { label: string; amount: number }[];
  totalFee: number;
  status: ReservationStatus;
  submittedAt: string;
  confirmedAt?: string;
  history: { status: ReservationStatus; date: string; note: string }[];
}

/* ───────── Admissions ───────── */

export interface AdmissionApplication {
  referenceNumber: string;
  fullName: string;
  email: string;
  contactNumber: string;
  program: ProgramCode;
  lastSchool: string;
  strand: string;
  submittedAt: string;
}
