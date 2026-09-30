// ─────────────────────────────────────────────────────────────
// Public-website content for the OASIS-Wireframes "public" frames
// (About, History, Admissions). Institution facts — name, address,
// contact numbers, office hours, mission, vision, core values —
// stay in `institution` (mockData.ts) and are only read here.
// ─────────────────────────────────────────────────────────────
import { institution, programs } from './mockData';

export const FOUNDED_YEAR = 2024;
export const TRAINING_PHOTO = '/images/oacti-training.jpg';
export const FACEBOOK_URL = 'https://www.facebook.com/orsonaerospacecebu';
export const FACEBOOK_NAME = 'Orson Aerospace Cebu';

/** Strips the "Landline:" / "Mobile:" label for inline sentences. */
export const bareNumber = (value: string) => value.replace(/^[A-Za-z ]+:\s*/, '');

/** Stats band (Home + About). Uses figures already published on the site. */
export const siteStats = [
  { key: 'programs', label: 'Academic Programs', value: String(programs.length) },
  { key: 'pass', label: 'Licensure Pass Rate', value: institution.highlights.find((h) => h.label.startsWith('Licensure'))?.value ?? '—' },
  { key: 'partners', label: 'Industry Partners', value: institution.highlights.find((h) => h.label.startsWith('Industry'))?.value ?? '—' },
  { key: 'founded', label: 'Year Founded', value: String(FOUNDED_YEAR) },
] as const;

export const aboutParagraphs = [
  `${institution.name} is a Lapu-Lapu City aviation school offering two-year programs in Aircraft Maintenance Technology (AMT) and Aviation Electronics Technology (Avionics).`,
  'Training is hands-on from the first semester: students work in the hangar, powerplant, structures, and avionics shops under licensed instructors, following the same procedures used by airlines and MROs.',
  'Orson Aerospace is also a CAAP-approved licensure facility, hosting both the Theoretical and Practical Licensure Examinations for aviation maintenance and avionics technicians.',
];

export const aboutHighlights = [
  { title: 'Hands-on Hangar Training', text: 'Airframe, powerplant, and avionics shop work from the first semester.' },
  { title: 'CAAP-Approved Licensure Facility', text: 'Theoretical and practical licensure exams hosted on campus.' },
  { title: 'Industry-Aligned Curriculum', text: 'Built around PCAR standards and partner MRO requirements.' },
  { title: 'OASIS Student Portal', text: 'Grades, schedules, fees, and requirements online, anytime.' },
];

export const accreditations = ['CHED', 'TESDA', 'CAAP', 'PRC', 'ISO 9001:2015'];

export const historyIntro =
  'From a planning table in 2022 to a CAAP-approved licensure facility, Orson Aerospace has grown with one goal: producing safe, skilled, and licensed aviation technicians for the Philippine aviation industry.';

export const historyMilestones = [
  { year: 2022, title: 'The Vision Takes Shape', text: 'Aviation professionals and educators meet to plan a dedicated aerospace technical college for Cebu.' },
  { year: 2023, title: 'Building the Campus', text: 'Construction and fit-out of classrooms, the hangar, and maintenance shops at the RLW Building in Basak, Lapu-Lapu City.' },
  { year: 2024, title: 'Orson Aerospace Is Founded', text: 'The college opens its doors with two-year AMT and Avionics programs and is recognized as a CAAP-approved licensure facility.' },
  { year: 2025, title: 'First Licensure Passers', text: 'The first batch of examinees passes the CAAP licensure examinations, with a 92% passing rate.' },
  { year: 2026, title: 'Simulation Lab & OASIS', text: 'The aviation simulation laboratory reopens and the OASIS student information system launches online.' },
];

/* ───────── Admissions ───────── */

export const DOWN_PAYMENT = 3000;

export const admissionRequirements = [
  { name: 'Copy of Grade 12 Report Card', note: 'Form 138 showing completion of Senior High School' },
  { name: 'Certificate of Good Moral Character', note: 'Issued by the last school attended' },
  { name: 'Original Birth Certificate (PSA)', note: 'PSA-issued copy; originals are returned after verification' },
  { name: 'Medical Certificate', note: 'From a DOH-accredited clinic, including drug test' },
  { name: '2 pieces 2×2 ID Photo', note: 'Recent, colored, white background with name tag' },
];

export const downloadableForms = [
  { name: 'Application for Admission Form', file: 'admission-application-form', note: 'Fill out online instead through OASIS' },
  { name: 'Parent’s / Guardian’s Consent Form', file: 'guardian-consent-form', note: 'Required for enrollment' },
  { name: 'Medical Examination Form', file: 'medical-examination-form', note: 'For your DOH-accredited clinic' },
  { name: 'Enrollment Checklist', file: 'enrollment-checklist', note: 'All requirements on one page' },
];

export const enrollmentSteps = [
  { title: 'Submit your online application', text: 'Fill out the admission form and upload your requirements through OASIS.' },
  { title: 'Take the qualifying exam & interview', text: '90 minutes: Mathematics, Physics, English, and Mechanical Aptitude, then a short interview.' },
  { title: 'Receive your assessment', text: 'Accounting issues your statement of fees once you are admitted.' },
  { title: 'Pay the down payment', text: `Settle at least ₱${DOWN_PAYMENT.toLocaleString()} over-the-counter, via GCash, or bank transfer.` },
  { title: 'Get your COR & class schedule', text: 'Claim your Certificate of Registration and start classes.' },
];

export const enrollmentSchedule = [
  { period: 'Online application opens', dates: 'March 2, 2027', note: 'AY 2027–2028' },
  { period: 'Qualifying exams & interviews', dates: 'April – June 2027', note: 'Scheduled after application' },
  { period: 'Enrollment for new students', dates: 'June 14 – July 16, 2027', note: 'Down payment required' },
  { period: 'Late enrollment', dates: 'July 19 – 23, 2027', note: 'Subject to slot availability' },
  { period: 'Opening of classes', dates: 'August 2027', note: '1st Semester' },
];
