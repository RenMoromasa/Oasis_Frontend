import type {
  Announcement,
  AppNotification,
  Assessment,
  CalendarEvent,
  ChatIntent,
  ChatMessage,
  EnrolledCourse,
  ExamSlot,
  FAQItem,
  FeeSchedule,
  GradeTerm,
  LicensureProgramInfo,
  LicensureRegistration,
  Payment,
  Program,
  Student,
  StudentDocument,
} from '../types/oasis';

/* ═════════════════════════ Institution ═════════════════════════ */

export const institution = {
  name: 'Orson Aerospace College and Technology, Inc.',
  acronym: 'OACTI',
  system: 'OASIS',
  systemFull: 'Orson Aerospace Student Information System',
  mapUrl: 'https://maps.app.goo.gl/hcBWm96dKG6k22vR7',
  address: 'RLW Building, MV Patalinghug Avenue, Basak, Lapu-Lapu City, Philippines, 6015',
  phone: 'Landline: (32) 326 4409',
  mobile: 'Mobile: 0977 381 0089',
  email: 'oactech1953@gmail.com',
  officeHours: 'Mon–Fri 8:00 AM – 5:00 PM',
  mission:
    'To produce globally competent, safety-driven, and ethically grounded aviation maintenance and avionics technicians through quality technical education, industry-aligned training, and licensure-focused instruction that serve the needs of the Philippine and international aviation industry.',
  vision:
    'To be the leading aerospace technical institution in the Philippines, recognized for excellence in aviation maintenance and avionics education, and for graduates who uphold the highest standards of airworthiness, safety, and professionalism.',
  coreValues: [
    { name: 'Excellence', description: 'We pursue the highest technical and academic standards in every hangar, lab, and classroom.' },
    { name: 'Integrity', description: 'We sign off only on work we can stand behind — honesty is non-negotiable in airworthiness.' },
    { name: 'Service', description: 'We serve students, industry partners, and the flying public with commitment and care.' },
    { name: 'Innovation', description: 'We embrace modern aviation technologies and digital tools to keep training relevant.' },
    { name: 'Professionalism', description: 'We model discipline, accountability, and respect expected of licensed aviation personnel.' },
  ],
  highlights: [
    { label: 'CAAP-approved training programs', value: '2' },
    { label: 'Licensure passing rate (2025)', value: '92%' },
    { label: 'Industry partner MROs & airlines', value: '18' },
    { label: 'Graduates employed within 6 months', value: '88%' },
  ],
};

/* ═════════════════════════ Student ═════════════════════════ */

export const demoCredentials = { email: 'jm.reyes@oasis.edu.ph', password: 'oasis2026' };

/** Only official OASIS student accounts may sign in to the portal. */
export const PORTAL_EMAIL_DOMAIN = '@oasis.edu.ph';

export const currentStudent: Student = {
  id: 'stu-00142',
  studentNumber: 'OACTI-2024-0042',
  firstName: 'Juan Miguel',
  middleName: 'Santos',
  lastName: 'Reyes',
  program: 'AMT',
  programName: 'Bachelor of Science in Aviation Maintenance Technology',
  yearLevel: 2,
  section: 'AMT-2A',
  status: 'Regular',
  email: 'jm.reyes@oasis.edu.ph',
  contactNumber: '+63 918 204 7751',
  birthDate: '2006-03-14',
  sex: 'Male',
  civilStatus: 'Single',
  nationality: 'Filipino',
  birthPlace: 'Lapu-Lapu City, Cebu',
  religion: 'Roman Catholic',
  personalEmail: 'juanmiguel.reyes@gmail.com',
  address: '42 Sampaguita St., Brgy. San Isidro, Parañaque City, Metro Manila',
  guardian: { name: 'Teresita S. Reyes', relationship: 'Mother', contactNumber: '+63 917 552 0183' },
  admissionDate: '2025-07-21',
  academicYear: '2026–2027',
  semester: '1st Semester',
  gwa: 88.89,
  enrolledUnits: 20,
  attendanceRate: 97.2,
  avatarInitials: 'JR',
};

/* ═════════════════════════ Programs & Curriculum ═════════════════════════ */

export const programs: Program[] = [
  {
    code: 'AMT',
    tag: 'AMT',
    name: 'Aircraft Maintenance Technology',
    shortDescription:
      'A two-year, CAAP-aligned program that trains students to inspect, maintain, repair, and overhaul aircraft airframes, powerplants, and systems in accordance with PCAR Part 2 and Part 6 standards.',
    duration: '2 Years · 4 Semesters + OJT',
    licensure: 'CAAP Aircraft Maintenance Technician (AMT) License',
    outcomes: [
      'Inspect and maintain aircraft airframes and powerplants',
      'Perform scheduled and unscheduled aircraft maintenance',
      'Read and interpret technical manuals and airworthiness directives',
      'Comply with CAAP airworthiness regulations and standards',
      'Pass the CAAP Aircraft Maintenance Technician licensure exam',
    ],
    careers: ['Aircraft Maintenance Technician', 'Powerplant Mechanic', 'Structures & Sheet Metal Technician', 'MRO Line Maintenance Crew', 'Technical Records Clerk'],
    curriculum: [
      {
        yearLevel: 1,
        semester: '1st Semester',
        courses: [
          { code: 'AMT 111', title: 'Aviation Mathematics', lectureHours: 3, labHours: 0, units: 3, prerequisites: [], category: 'Core' },
          { code: 'AMT 112', title: 'Physics for Aviation', lectureHours: 2, labHours: 3, units: 3, prerequisites: [], category: 'Core' },
          { code: 'AMT 113', title: 'Aircraft Technical Drawing', lectureHours: 1, labHours: 3, units: 2, prerequisites: [], category: 'Core' },
          { code: 'AMT 114', title: 'Hand Tools & Measuring Instruments', lectureHours: 1, labHours: 6, units: 3, prerequisites: [], category: 'Specialization' },
          { code: 'AMT 115', title: 'Aircraft Materials & Hardware', lectureHours: 2, labHours: 3, units: 3, prerequisites: [], category: 'Specialization' },
          { code: 'GE 101', title: 'Purposive Communication', lectureHours: 3, labHours: 0, units: 3, prerequisites: [], category: 'General Education' },
          { code: 'PE 1', title: 'Physical Fitness & Wellness', lectureHours: 2, labHours: 0, units: 2, prerequisites: [], category: 'General Education' },
        ],
      },
      {
        yearLevel: 1,
        semester: '2nd Semester',
        courses: [
          { code: 'AMT 121', title: 'Basic Aerodynamics & Theory of Flight', lectureHours: 3, labHours: 0, units: 3, prerequisites: ['AMT 112'], category: 'Core' },
          { code: 'AMT 122', title: 'Basic Electricity & Electronics', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AMT 112'], category: 'Core' },
          { code: 'AMT 123', title: 'Aircraft Maintenance Practices', lectureHours: 1, labHours: 6, units: 3, prerequisites: ['AMT 114'], category: 'Specialization' },
          { code: 'AMT 124', title: 'Human Factors in Aviation Maintenance', lectureHours: 2, labHours: 0, units: 2, prerequisites: [], category: 'Core' },
          { code: 'AMT 125', title: 'Aviation Legislation (Air Law & PCAR)', lectureHours: 2, labHours: 0, units: 2, prerequisites: [], category: 'Core' },
          { code: 'AMT 126', title: 'Aircraft Structures I', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AMT 115'], category: 'Specialization' },
          { code: 'GE 102', title: 'Ethics', lectureHours: 3, labHours: 0, units: 3, prerequisites: [], category: 'General Education' },
          { code: 'PE 2', title: 'Rhythmic Activities', lectureHours: 2, labHours: 0, units: 2, prerequisites: ['PE 1'], category: 'General Education' },
        ],
      },
      {
        yearLevel: 2,
        semester: '1st Semester',
        courses: [
          { code: 'AMT 211', title: 'Airframe Systems I (Hydraulics, Pneumatics & Landing Gear)', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AMT 126'], category: 'Specialization' },
          { code: 'AMT 212', title: 'Reciprocating Engines', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AMT 123'], category: 'Specialization' },
          { code: 'AMT 213', title: 'Aircraft Electrical Systems', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AMT 122'], category: 'Specialization' },
          { code: 'AMT 214', title: 'Sheet Metal & Composite Repair', lectureHours: 1, labHours: 6, units: 3, prerequisites: ['AMT 126'], category: 'Specialization' },
          { code: 'AMT 215', title: 'Aircraft Instruments', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AMT 122'], category: 'Specialization' },
          { code: 'GE 103', title: 'Science, Technology & Society', lectureHours: 3, labHours: 0, units: 3, prerequisites: [], category: 'General Education' },
          { code: 'PE 3', title: 'Team Sports', lectureHours: 2, labHours: 0, units: 2, prerequisites: ['PE 2'], category: 'General Education' },
        ],
      },
      {
        yearLevel: 2,
        semester: '2nd Semester',
        courses: [
          { code: 'AMT 221', title: 'Gas Turbine Engines', lectureHours: 2, labHours: 6, units: 4, prerequisites: ['AMT 212'], category: 'Specialization' },
          { code: 'AMT 222', title: 'Airframe Systems II (Fuel, Flight Controls & Environmental)', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AMT 211'], category: 'Specialization' },
          { code: 'AMT 223', title: 'Propellers & Powerplant Systems', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AMT 212'], category: 'Specialization' },
          { code: 'AMT 224', title: 'Aircraft Inspection, Records & Documentation', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AMT 125'], category: 'Core' },
          { code: 'AMT 225', title: 'CAAP Licensure Review (AMT)', lectureHours: 3, labHours: 0, units: 3, prerequisites: ['AMT 211', 'AMT 212', 'AMT 213'], category: 'Core' },
          { code: 'AMT 226', title: 'On-the-Job Training (Hangar Practicum, 320 hrs)', lectureHours: 0, labHours: 20, units: 4, prerequisites: ['AMT 211', 'AMT 214'], category: 'OJT' },
        ],
      },
    ],
  },
  {
    code: 'AVT',
    tag: 'AVIONICS',
    name: 'Aviation Electronics Technology',
    shortDescription:
      'A two-year avionics program covering aircraft electrical power, communication, navigation, instrument, and autoflight systems — preparing graduates for the CAAP avionics technician license.',
    duration: '2 Years · 4 Semesters + OJT',
    licensure: 'CAAP Aviation Electronics Technician (AVT) License',
    outcomes: [
      'Install, test, and troubleshoot aircraft electrical and avionics systems',
      'Maintain communication, navigation, and instrument systems',
      'Apply standard wiring, soldering, and EWIS practices',
      'Comply with CAAP airworthiness regulations and standards',
      'Pass the CAAP Aviation Electronics Technician licensure exam',
    ],
    careers: ['Avionics Technician', 'Aircraft Electrician', 'Navigation & Communication Systems Specialist', 'Instrument Shop Technician', 'Avionics Bench Test Technician'],
    curriculum: [
      {
        yearLevel: 1,
        semester: '1st Semester',
        courses: [
          { code: 'AVT 111', title: 'Aviation Mathematics', lectureHours: 3, labHours: 0, units: 3, prerequisites: [], category: 'Core' },
          { code: 'AVT 112', title: 'DC Circuit Analysis', lectureHours: 2, labHours: 3, units: 3, prerequisites: [], category: 'Core' },
          { code: 'AVT 113', title: 'Technical Drawing & Wiring Schematics', lectureHours: 1, labHours: 3, units: 2, prerequisites: [], category: 'Core' },
          { code: 'AVT 114', title: 'Electronic Tools & Soldering Practices', lectureHours: 1, labHours: 6, units: 3, prerequisites: [], category: 'Specialization' },
          { code: 'AVT 115', title: 'Fundamentals of Aviation', lectureHours: 2, labHours: 0, units: 2, prerequisites: [], category: 'Core' },
          { code: 'GE 101', title: 'Purposive Communication', lectureHours: 3, labHours: 0, units: 3, prerequisites: [], category: 'General Education' },
          { code: 'PE 1', title: 'Physical Fitness & Wellness', lectureHours: 2, labHours: 0, units: 2, prerequisites: [], category: 'General Education' },
        ],
      },
      {
        yearLevel: 1,
        semester: '2nd Semester',
        courses: [
          { code: 'AVT 121', title: 'AC Circuit Analysis', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AVT 112'], category: 'Core' },
          { code: 'AVT 122', title: 'Electronic Devices & Circuits', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AVT 112'], category: 'Core' },
          { code: 'AVT 123', title: 'Digital Electronics', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AVT 112'], category: 'Specialization' },
          { code: 'AVT 124', title: 'Human Factors in Aviation Maintenance', lectureHours: 2, labHours: 0, units: 2, prerequisites: [], category: 'Core' },
          { code: 'AVT 125', title: 'Aviation Legislation (Air Law & PCAR)', lectureHours: 2, labHours: 0, units: 2, prerequisites: [], category: 'Core' },
          { code: 'GE 102', title: 'Ethics', lectureHours: 3, labHours: 0, units: 3, prerequisites: [], category: 'General Education' },
          { code: 'PE 2', title: 'Rhythmic Activities', lectureHours: 2, labHours: 0, units: 2, prerequisites: ['PE 1'], category: 'General Education' },
        ],
      },
      {
        yearLevel: 2,
        semester: '1st Semester',
        courses: [
          { code: 'AVT 211', title: 'Aircraft Electrical Power Systems', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AVT 121'], category: 'Specialization' },
          { code: 'AVT 212', title: 'Aircraft Communication Systems', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AVT 122'], category: 'Specialization' },
          { code: 'AVT 213', title: 'Microprocessors & Avionics Data Buses (ARINC 429)', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AVT 123'], category: 'Specialization' },
          { code: 'AVT 214', title: 'Aircraft Instruments & Electronic Displays', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AVT 121'], category: 'Specialization' },
          { code: 'AVT 215', title: 'Wiring Practices & EWIS', lectureHours: 1, labHours: 3, units: 2, prerequisites: ['AVT 114'], category: 'Specialization' },
          { code: 'GE 103', title: 'Science, Technology & Society', lectureHours: 3, labHours: 0, units: 3, prerequisites: [], category: 'General Education' },
          { code: 'PE 3', title: 'Team Sports', lectureHours: 2, labHours: 0, units: 2, prerequisites: ['PE 2'], category: 'General Education' },
        ],
      },
      {
        yearLevel: 2,
        semester: '2nd Semester',
        courses: [
          { code: 'AVT 221', title: 'Radio Navigation Systems (VOR, ILS, DME, GNSS)', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AVT 212'], category: 'Specialization' },
          { code: 'AVT 222', title: 'Autoflight & Flight Management Systems', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AVT 213'], category: 'Specialization' },
          { code: 'AVT 223', title: 'Radar & Surveillance Systems (TCAS, ADS-B)', lectureHours: 2, labHours: 3, units: 3, prerequisites: ['AVT 212'], category: 'Specialization' },
          { code: 'AVT 224', title: 'Avionics Troubleshooting & Test Equipment', lectureHours: 1, labHours: 6, units: 3, prerequisites: ['AVT 214'], category: 'Specialization' },
          { code: 'AVT 225', title: 'CAAP Licensure Review (AVT)', lectureHours: 3, labHours: 0, units: 3, prerequisites: ['AVT 211', 'AVT 212', 'AVT 213'], category: 'Core' },
          { code: 'AVT 226', title: 'On-the-Job Training (Avionics Shop, 320 hrs)', lectureHours: 0, labHours: 20, units: 4, prerequisites: ['AVT 214', 'AVT 215'], category: 'OJT' },
        ],
      },
    ],
  },
];

/* ═════════════════════════ Study load & Schedule ═════════════════════════ */

export const enrolledCourses: EnrolledCourse[] = [
  {
    code: 'AMT 211',
    title: 'Airframe Systems I (Hydraulics, Pneumatics & Landing Gear)',
    units: 3,
    section: 'AMT-2A',
    instructor: 'Engr. Ramon D. Villareal',
    color: 'sky',
    meetings: [
      { day: 'Mon', start: '07:30', end: '09:30', room: 'LR-201', type: 'Lecture' },
      { day: 'Wed', start: '13:00', end: '16:00', room: 'Hangar Bay 1', type: 'Laboratory' },
    ],
  },
  {
    code: 'AMT 212',
    title: 'Reciprocating Engines',
    units: 3,
    section: 'AMT-2A',
    instructor: 'Capt. Eduardo P. Lim, AMT',
    color: 'amber',
    meetings: [
      { day: 'Tue', start: '07:30', end: '09:30', room: 'LR-203', type: 'Lecture' },
      { day: 'Thu', start: '13:00', end: '16:00', room: 'Powerplant Lab', type: 'Laboratory' },
    ],
  },
  {
    code: 'AMT 213',
    title: 'Aircraft Electrical Systems',
    units: 3,
    section: 'AMT-2A',
    instructor: 'Engr. Carmela T. Bautista',
    color: 'violet',
    meetings: [
      { day: 'Mon', start: '10:00', end: '12:00', room: 'LR-202', type: 'Lecture' },
      { day: 'Fri', start: '08:00', end: '11:00', room: 'Electrical Lab', type: 'Laboratory' },
    ],
  },
  {
    code: 'AMT 214',
    title: 'Sheet Metal & Composite Repair',
    units: 3,
    section: 'AMT-2A',
    instructor: 'Mr. Alfredo C. Mendoza, AMT',
    color: 'emerald',
    meetings: [
      { day: 'Tue', start: '10:00', end: '11:00', room: 'LR-203', type: 'Lecture' },
      { day: 'Sat', start: '08:00', end: '14:00', room: 'Structures Shop', type: 'Laboratory' },
    ],
  },
  {
    code: 'AMT 215',
    title: 'Aircraft Instruments',
    units: 3,
    section: 'AMT-2A',
    instructor: 'Engr. Patricia L. Gonzales',
    color: 'rose',
    meetings: [
      { day: 'Wed', start: '07:30', end: '09:30', room: 'LR-202', type: 'Lecture' },
      { day: 'Thu', start: '08:00', end: '11:00', room: 'Instrument Lab', type: 'Laboratory' },
    ],
  },
  {
    code: 'GE 103',
    title: 'Science, Technology & Society',
    units: 3,
    section: 'AMT-2A',
    instructor: 'Dr. Liza M. Fernandez',
    color: 'indigo',
    meetings: [
      { day: 'Tue', start: '13:00', end: '14:30', room: 'LR-105', type: 'Lecture' },
      { day: 'Fri', start: '13:00', end: '14:30', room: 'LR-105', type: 'Lecture' },
    ],
  },
  {
    code: 'PE 3',
    title: 'Team Sports',
    units: 2,
    section: 'AMT-2A',
    instructor: 'Coach Mark Anthony R. Dizon',
    color: 'teal',
    meetings: [{ day: 'Wed', start: '10:00', end: '12:00', room: 'Covered Court', type: 'Lecture' }],
  },
];

/* ═════════════════════════ Grades ═════════════════════════ */

export const gradeTerms: GradeTerm[] = [
  {
    id: 'y1s1',
    label: '1st Year · 1st Semester',
    academicYear: '2025–2026',
    status: 'Completed',
    records: [
      { code: 'AMT 111', title: 'Aviation Mathematics', units: 3, prelim: 84, midterm: 86, finals: 88, instructor: 'Prof. Nestor A. Cruz' },
      { code: 'AMT 112', title: 'Physics for Aviation', units: 3, prelim: 82, midterm: 85, finals: 87, instructor: 'Engr. Ramon D. Villareal' },
      { code: 'AMT 113', title: 'Aircraft Technical Drawing', units: 2, prelim: 90, midterm: 91, finals: 93, instructor: 'Arch. Joel P. Santiago' },
      { code: 'AMT 114', title: 'Hand Tools & Measuring Instruments', units: 3, prelim: 88, midterm: 90, finals: 92, instructor: 'Mr. Alfredo C. Mendoza, AMT' },
      { code: 'AMT 115', title: 'Aircraft Materials & Hardware', units: 3, prelim: 83, midterm: 84, finals: 86, instructor: 'Capt. Eduardo P. Lim, AMT' },
      { code: 'GE 101', title: 'Purposive Communication', units: 3, prelim: 85, midterm: 87, finals: 86, instructor: 'Ms. Andrea G. Salazar' },
      { code: 'PE 1', title: 'Physical Fitness & Wellness', units: 2, prelim: 92, midterm: 93, finals: 95, instructor: 'Coach Mark Anthony R. Dizon' },
    ],
  },
  {
    id: 'y1s2',
    label: '1st Year · 2nd Semester',
    academicYear: '2025–2026',
    status: 'Completed',
    records: [
      { code: 'AMT 121', title: 'Basic Aerodynamics & Theory of Flight', units: 3, prelim: 83, midterm: 85, finals: 84, instructor: 'Capt. Eduardo P. Lim, AMT' },
      { code: 'AMT 122', title: 'Basic Electricity & Electronics', units: 3, prelim: 80, midterm: 83, finals: 85, instructor: 'Engr. Carmela T. Bautista' },
      { code: 'AMT 123', title: 'Aircraft Maintenance Practices', units: 3, prelim: 89, midterm: 90, finals: 91, instructor: 'Mr. Alfredo C. Mendoza, AMT' },
      { code: 'AMT 124', title: 'Human Factors in Aviation Maintenance', units: 2, prelim: 87, midterm: 88, finals: 90, instructor: 'Dr. Liza M. Fernandez' },
      { code: 'AMT 125', title: 'Aviation Legislation (Air Law & PCAR)', units: 2, prelim: 81, midterm: 84, finals: 85, instructor: 'Atty. Gregorio S. Navarro' },
      { code: 'AMT 126', title: 'Aircraft Structures I', units: 3, prelim: 85, midterm: 86, finals: 88, instructor: 'Engr. Ramon D. Villareal' },
      { code: 'GE 102', title: 'Ethics', units: 3, prelim: 86, midterm: 88, finals: 87, instructor: 'Ms. Andrea G. Salazar' },
      { code: 'PE 2', title: 'Rhythmic Activities', units: 2, prelim: 91, midterm: 92, finals: 94, instructor: 'Coach Mark Anthony R. Dizon' },
    ],
  },
  {
    id: 'y2s1',
    label: '2nd Year · 1st Semester',
    academicYear: '2026–2027',
    status: 'In Progress',
    records: [
      { code: 'AMT 211', title: 'Airframe Systems I', units: 3, prelim: 86, midterm: null, finals: null, instructor: 'Engr. Ramon D. Villareal' },
      { code: 'AMT 212', title: 'Reciprocating Engines', units: 3, prelim: 84, midterm: null, finals: null, instructor: 'Capt. Eduardo P. Lim, AMT' },
      { code: 'AMT 213', title: 'Aircraft Electrical Systems', units: 3, prelim: 79, midterm: null, finals: null, instructor: 'Engr. Carmela T. Bautista' },
      { code: 'AMT 214', title: 'Sheet Metal & Composite Repair', units: 3, prelim: 91, midterm: null, finals: null, instructor: 'Mr. Alfredo C. Mendoza, AMT' },
      { code: 'AMT 215', title: 'Aircraft Instruments', units: 3, prelim: 83, midterm: null, finals: null, instructor: 'Engr. Patricia L. Gonzales' },
      { code: 'GE 103', title: 'Science, Technology & Society', units: 3, prelim: 88, midterm: null, finals: null, instructor: 'Dr. Liza M. Fernandez' },
      { code: 'PE 3', title: 'Team Sports', units: 2, prelim: 93, midterm: null, finals: null, instructor: 'Coach Mark Anthony R. Dizon' },
    ],
  },
];

/* ═════════════════════════ Documents ═════════════════════════ */

export const initialDocuments: StudentDocument[] = [
  {
    id: 'doc-psa',
    name: 'PSA Birth Certificate',
    description: 'Original or certified true copy issued by the Philippine Statistics Authority.',
    required: true,
    deadline: '2025-08-15',
    status: 'Verified',
    file: { name: 'PSA_BirthCert_Reyes.pdf', size: 842_331, type: 'application/pdf', uploadedAt: '2025-07-22T09:14:00' },
    verifiedBy: 'Ms. Rowena B. Aquino (Registrar)',
    remarks: 'Original sighted on 07/24/2025.',
  },
  {
    id: 'doc-f138',
    name: 'Form 138 / Report Card',
    description: 'Senior High School report card showing completion of Grade 12.',
    required: true,
    deadline: '2025-08-15',
    status: 'Verified',
    file: { name: 'Form138_SHS_Reyes.pdf', size: 1_204_880, type: 'application/pdf', uploadedAt: '2025-07-22T09:18:00' },
    verifiedBy: 'Ms. Rowena B. Aquino (Registrar)',
  },
  {
    id: 'doc-gmc',
    name: 'Certificate of Good Moral Character',
    description: 'Issued by the guidance office of the last school attended, dated within 6 months.',
    required: true,
    deadline: '2026-10-15',
    status: 'Pending Review',
    file: { name: 'GoodMoral_2026.jpg', size: 612_004, type: 'image/jpeg', uploadedAt: '2026-09-22T15:40:00' },
    remarks: 'Queued for registrar verification.',
  },
  {
    id: 'doc-med',
    name: 'Medical Certificate',
    description: 'Annual medical & drug test clearance from a DOH-accredited clinic (required for hangar/lab access).',
    required: true,
    deadline: '2026-09-15',
    status: 'Overdue',
    remarks: 'Required before AMT 212 Powerplant Lab sessions. Please submit immediately.',
  },
  {
    id: 'doc-id',
    name: '2x2 ID Photos',
    description: 'Two (2) recent colored 2x2 photos with white background and name tag.',
    required: true,
    deadline: '2026-10-31',
    status: 'Missing',
  },
];

/* ═════════════════════════ Assessment & Payments ═════════════════════════ */

export const assessment: Assessment = {
  academicYear: '2026–2027',
  semester: '1st Semester',
  paymentScheme: 'Installment',
  fees: [
    { id: 'f1', category: 'Tuition', description: 'Tuition Fee (20 units × ₱1,250.00)', amount: 25_000 },
    { id: 'f2', category: 'Laboratory', description: 'Powerplant Laboratory (AMT 212)', amount: 3_500 },
    { id: 'f3', category: 'Laboratory', description: 'Airframe & Structures Shop (AMT 211, AMT 214)', amount: 3_000 },
    { id: 'f4', category: 'Laboratory', description: 'Electrical & Instrument Laboratory (AMT 213, AMT 215)', amount: 2_500 },
    { id: 'f5', category: 'Laboratory', description: 'Hangar Access & Tool Crib Fee', amount: 2_000 },
    { id: 'f6', category: 'Miscellaneous', description: 'Registration Fee', amount: 1_000 },
    { id: 'f7', category: 'Miscellaneous', description: 'Library & Technical Publications', amount: 800 },
    { id: 'f8', category: 'Miscellaneous', description: 'Medical & Dental', amount: 500 },
    { id: 'f9', category: 'Miscellaneous', description: 'ID, Insurance & PPE Kit', amount: 650 },
    { id: 'f10', category: 'Miscellaneous', description: 'Athletics & Student Activities', amount: 500 },
    { id: 'f11', category: 'Miscellaneous', description: 'Guidance & Counseling', amount: 400 },
    { id: 'f12', category: 'Miscellaneous', description: 'OASIS Portal & IT Services', amount: 1_200 },
    { id: 'f13', category: 'Miscellaneous', description: 'Energy Fee', amount: 1_500 },
  ],
  dueDates: [
    { label: 'Downpayment (Enrollment)', date: '2026-08-03', amount: 10_000 },
    { label: 'Prelim Installment', date: '2026-09-07', amount: 8_000 },
    { label: 'Midterm Installment', date: '2026-10-12', amount: 12_275 },
    { label: 'Finals Installment', date: '2026-11-23', amount: 12_275 },
  ],
};

export const initialPayments: Payment[] = [
  {
    id: 'pay-001',
    date: '2026-08-03T10:22:00',
    channel: 'Cashier (Over-the-counter)',
    referenceNumber: 'CSH-260803-0142',
    amount: 10_000,
    status: 'Verified',
    orNumber: 'OR-2026-018734',
    description: 'Downpayment — 1st Sem AY 2026–2027',
  },
  {
    id: 'pay-002',
    date: '2026-09-05T19:47:00',
    channel: 'GCash',
    referenceNumber: '5012 339 847201',
    amount: 8_000,
    status: 'Verified',
    orNumber: 'OR-2026-021455',
    description: 'Prelim Installment',
  },
  {
    id: 'pay-003',
    date: '2026-07-10T14:05:00',
    channel: 'Bank Transfer',
    referenceNumber: 'BDO-FT-7781203',
    amount: 1_500,
    status: 'Rejected',
    description: 'Summer bridging fee (amount mismatch — resubmitted in person)',
  },
];

/* ═════════════════════════ Announcements ═════════════════════════ */

export const announcements: Announcement[] = [
  {
    id: 'an-01',
    topic: 'Academic',
    title: 'Midterm Examination Schedule — 1st Semester AY 2026–2027',
    category: 'Academic',
    date: '2026-09-28',
    author: 'Office of the Registrar',
    pinned: true,
    summary: 'Midterm examinations will run from October 12 to 17, 2026. Examination permits are required.',
    body: 'Midterm examinations for all AMT and AVT sections will be held from October 12–17, 2026. Students must present a printed or digital examination permit, which will be released through OASIS once the midterm installment is settled or a promissory note is approved. Laboratory practical exams follow the shop schedule posted by each instructor.',
  },
  {
    id: 'an-02',
    topic: 'Health',
    title: 'URGENT: Medical Certificate Required for Hangar & Powerplant Lab Access',
    category: 'Urgent',
    date: '2026-09-26',
    author: 'Safety & Compliance Office',
    pinned: true,
    summary: 'Students without a verified medical certificate will not be allowed in hangar sessions starting October 5.',
    body: 'In compliance with the school safety management system, all students enrolled in laboratory courses must have a verified medical certificate on file. Upload yours via OASIS → Document Tracking. Starting October 5, 2026, the hangar supervisor will check compliance status at the entrance.',
  },
  {
    id: 'an-03',
    topic: 'Licensure',
    title: 'CAAP Theoretical Licensure Examination — Q4 Window Now Open',
    category: 'Event',
    date: '2026-09-22',
    author: 'Licensure & Assessment Unit',
    summary: 'Reservations for the October–December 2026 CAAP examination window are now accepted online.',
    body: 'Graduates and qualified examinees may now reserve a slot for the Q4 2026 CAAP theoretical and practical examinations hosted at the OACTI Testing Center. Slots are limited and assigned first-come, first-served upon payment verification. Reserve through OASIS → Licensure Exam.',
  },
  {
    id: 'an-04',
    topic: 'Admissions',
    title: 'Revised Cashier Hours During Enrollment Adjustment Period',
    category: 'Administrative',
    date: '2026-09-18',
    author: 'Accounting Office',
    summary: 'The cashier will operate 8:00 AM – 6:00 PM from September 21 to October 2.',
    body: 'To accommodate adding/dropping and installment payments, the cashier will extend operating hours from 8:00 AM to 6:00 PM (Mon–Sat) from September 21 to October 2, 2026. Online proof-of-payment uploads via OASIS remain available 24/7 and are verified within 1–2 business days.',
  },
  {
    id: 'an-05',
    topic: 'Events',
    title: 'Aviation Career Fair 2026 with Partner MROs and Airlines',
    category: 'Event',
    date: '2026-09-15',
    author: 'Industry Linkages Office',
    summary: 'Meet recruiters from partner MROs and airlines on October 24 at the Main Hangar.',
    body: 'OACTI will host the annual Aviation Career Fair on October 24, 2026 at the Main Hangar. Partner MRO organizations, airlines, and general aviation operators will conduct on-site interviews for OJT and entry-level technician positions. Bring printed résumés and your OASIS student ID.',
  },
  {
    id: 'an-06',
    topic: 'Facilities',
    title: 'Library Adds New Boeing & Airbus Technical Manuals (Training Copies)',
    category: 'Academic',
    date: '2026-09-10',
    author: 'Learning Resource Center',
    summary: 'Updated AMM, IPC, and SRM training copies are now available for in-library use.',
    body: 'The Learning Resource Center has received updated training copies of Aircraft Maintenance Manuals (AMM), Illustrated Parts Catalogs (IPC), and Structural Repair Manuals (SRM). These are available for in-library use only. Reserve reading slots through the LRC front desk.',
  },
  {
    id: 'an-07',
    topic: 'Admissions',
    title: 'Deadline for Submission of Missing Admission Documents',
    category: 'Administrative',
    date: '2026-09-05',
    author: 'Office of the Registrar',
    summary: 'All incomplete admission requirements must be uploaded on or before October 31, 2026.',
    body: 'Students with incomplete admission credentials (PSA Birth Certificate, Form 138, Good Moral Certificate, Medical Certificate, 2x2 photos) must upload them through OASIS on or before October 31, 2026. Failure to comply may result in a hold on the release of grades and examination permits.',
  },
  {
    id: 'an-08',
    topic: 'Academic',
    title: 'Class Suspension Advisory Guidelines for the Typhoon Season',
    category: 'Urgent',
    date: '2026-08-28',
    author: 'Office of the President',
    summary: 'Class suspensions will be announced via OASIS and official social media pages by 5:00 AM.',
    body: 'In case of severe weather, class and laboratory suspensions will be posted on OASIS and the official OACTI Facebook page no later than 5:00 AM. Hangar and shop activities are automatically cancelled when PAGASA raises Tropical Cyclone Wind Signal No. 2 or higher over Metro Manila.',
  },
  {
    id: 'an-09',
    topic: 'Academic',
    title: 'Orientation on Aviation Safety Culture & Foreign Object Debris (FOD)',
    category: 'Academic',
    date: '2026-08-20',
    author: 'Safety & Compliance Office',
    summary: 'Mandatory FOD awareness orientation for all 1st-year students on August 29.',
    body: 'All first-year AMT and AVT students are required to attend the Aviation Safety Culture and FOD Prevention orientation on August 29, 2026, 1:00–4:00 PM at the Audio-Visual Room. Attendance will be recorded through OASIS.',
  },
  {
    id: 'an-10',
    topic: 'Academic',
    title: 'Opening of Classes — 1st Semester AY 2026–2027',
    category: 'Administrative',
    date: '2026-08-03',
    author: 'Office of the Registrar',
    summary: 'Classes officially begin on August 10, 2026. Study loads are now viewable in OASIS.',
    body: 'Welcome back, aviators! Classes for the 1st Semester of AY 2026–2027 begin on Monday, August 10, 2026. Your official study load and class schedule are available in the OASIS Student Portal. Report schedule conflicts to the Registrar within the first week.',
  },
  {
    id: 'an-11',
    topic: 'Scholarships',
    title: 'Academic Scholarship & Tuition Discount Applications Now Open',
    category: 'Administrative',
    date: '2026-07-15',
    author: 'Accounting Office',
    summary: 'Academic scholarships (GWA 90+), 5% sibling discounts, and 3% early full-payment discounts are available for AY 2026–2027.',
    body: 'Students with a GWA of 90 or higher may apply for an academic scholarship. A 5% sibling discount and a 3% early full-payment discount are also available. Inquire at the Accounting Office for eligibility and submit your application before the enrollment period ends.',
  },
];

/* ═════════════════════════ Academic Calendar ═════════════════════════ */

/** "Today" for the public website's upcoming / recent / past event split. */
export const SITE_TODAY = '2026-09-30';

export const calendarEvents: CalendarEvent[] = [
  { id: 'ev-17', title: 'MOU Signing with Philippine Airlines', start: '2026-06-20', type: 'Event', location: 'Admin Building, Board Room', time: '3:00 PM – 5:00 PM', tag: 'Community', description: 'Formal partnership signing for OJT placements and graduate hiring.' },
  { id: 'ev-18', title: 'CHED Merit Scholarship Awarding Ceremony', start: '2026-06-27', type: 'Event', location: 'Main Auditorium', time: '10:00 AM – 12:00 PM', tag: 'Ceremony', description: 'Recognition of AY 2026–2027 CHED merit scholars.' },
  { id: 'ev-19', title: 'Advanced Avionics Faculty Training Completion', start: '2026-07-05', type: 'Academic', location: 'Conference Room B', time: '9:00 AM – 12:00 PM', tag: 'Academic', description: 'Completion rites for the faculty avionics upskilling program.' },
  { id: 'ev-20', title: 'Licensure Exam Passers Recognition Ceremony', start: '2026-07-09', type: 'Event', location: 'Main Auditorium', time: '2:00 PM – 5:00 PM', tag: 'Ceremony', description: 'Honoring OACTI graduates who passed the CAAP licensure examinations.' },
  { id: 'ev-21', title: 'Aviation Simulation Lab Reopening Ceremony', start: '2026-07-21', type: 'Event', location: 'Building C, Main Campus', time: '10:00 AM', tag: 'Ceremony', description: 'Ribbon-cutting for the upgraded aviation simulation laboratory.' },
  { id: 'ev-22', title: 'New Student Orientation Day', start: '2026-08-04', type: 'Academic', location: 'Main Auditorium & Campus-wide', time: '8:30 AM – 3:00 PM', tag: 'Academic', description: 'Campus tour, hangar safety briefing, and OASIS portal onboarding for new students.' },
  { id: 'ev-23', title: 'Back-to-School Night — Parents Welcome', start: '2026-08-18', type: 'Event', location: 'Orson Main Gymnasium', time: '6:00 PM – 8:30 PM', tag: 'Community', description: 'Meet the faculty, program heads, and student services offices.' },
  { id: 'ev-01', title: 'Opening of Classes', start: '2026-08-10', type: 'Academic', description: 'First day of classes for the 1st Semester, AY 2026–2027.', time: '7:30 AM', tag: 'Academic' },
  { id: 'ev-02', title: 'Ninoy Aquino Day', start: '2026-08-21', type: 'Holiday', description: 'Special non-working holiday. No classes.', tag: 'Holiday' },
  { id: 'ev-03', title: 'National Heroes Day', start: '2026-08-31', type: 'Holiday', description: 'Regular holiday. No classes.', tag: 'Holiday' },
  { id: 'ev-04', title: 'Preliminary Examinations', start: '2026-09-07', end: '2026-09-12', type: 'Examination', location: 'Assigned rooms & shops', description: 'Prelim written and practical examinations.', time: '7:30 AM – 5:00 PM', tag: 'Exam' },
  { id: 'ev-05', title: 'Enrollment Adjustment Period', start: '2026-09-21', end: '2026-10-02', type: 'Enrollment', location: 'Registrar / OASIS', description: 'Adding, dropping, and changing of subjects.', time: '8:00 AM – 5:00 PM', tag: 'Academic' },
  { id: 'ev-06', title: 'Midterm Examinations', start: '2026-10-12', end: '2026-10-17', type: 'Examination', location: 'Assigned rooms & shops', description: 'Midterm written and practical examinations. Permit required.', time: '7:30 AM – 5:00 PM', tag: 'Exam' },
  { id: 'ev-07', title: 'CAAP Theoretical Exam — Block A', start: '2026-10-19', end: '2026-10-20', type: 'Licensure', location: 'OACTI Testing Center', description: 'CAAP-administered theoretical knowledge examinations (AMT, AVT, PPL).', time: '8:00 AM – 5:00 PM', tag: 'Licensure' },
  { id: 'ev-08', title: 'Aviation Career Fair 2026', start: '2026-10-24', type: 'Event', location: 'Main Hangar', description: 'Recruitment and OJT placement fair with partner MROs and airlines.', time: '9:00 AM – 4:00 PM', tag: 'Community' },
  { id: 'ev-09', title: 'All Saints’ Day Break', start: '2026-10-31', end: '2026-11-02', type: 'Holiday', description: 'No classes.', tag: 'Holiday' },
  { id: 'ev-10', title: 'CAAP Practical Exam — Block B', start: '2026-11-09', end: '2026-11-10', type: 'Licensure', location: 'OACTI Hangar & Avionics Shop', description: 'Oral and practical skills assessment administered by CAAP inspectors.', time: '7:30 AM – 5:30 PM', tag: 'Licensure' },
  { id: 'ev-11', title: 'OACTI Foundation Week', start: '2026-11-16', end: '2026-11-20', type: 'Event', location: 'Campus-wide', description: 'Aircraft static display, skills olympics, and alumni homecoming.', time: '8:00 AM – 5:00 PM', tag: 'Ceremony' },
  { id: 'ev-12', title: 'Final Examinations', start: '2026-11-23', end: '2026-11-28', type: 'Examination', location: 'Assigned rooms & shops', description: 'Final written and practical examinations.', time: '7:30 AM – 5:00 PM', tag: 'Exam' },
  { id: 'ev-13', title: 'Bonifacio Day', start: '2026-11-30', type: 'Holiday', description: 'Regular holiday. No classes.', tag: 'Holiday' },
  { id: 'ev-14', title: 'CAAP Theoretical Exam — Block C', start: '2026-12-07', end: '2026-12-08', type: 'Licensure', location: 'OACTI Testing Center', description: 'Last CAAP theoretical examination block for 2026.', time: '8:00 AM – 5:00 PM', tag: 'Licensure' },
  { id: 'ev-15', title: 'Encoding & Release of Final Grades', start: '2026-12-11', type: 'Academic', location: 'OASIS', description: 'Final grades released through the OASIS Student Portal.', tag: 'Academic' },
  { id: 'ev-16', title: 'Christmas Break', start: '2026-12-19', end: '2027-01-03', type: 'Holiday', description: 'Semestral and Christmas break.', tag: 'Holiday' },
];

/* ═════════════════════════ FAQ & Chatbot ═════════════════════════ */

export const faqs: FAQItem[] = [
  { id: 'fq-01', category: 'Payments', question: 'How much is the tuition fee?', answer: 'Tuition is ₱380 per unit. For a regular 20-unit semester the total assessment is about ₱15,300 — tuition (₱7,600), laboratory fees (₱3,500), miscellaneous fees (₱3,500), and other fees (₱700). A minimum down payment of ₱3,000 is required upon enrollment, and the balance may be paid in installments.' },
  { id: 'fq-02', category: 'Admissions', question: 'When is the schedule for the College Admission Exam?', answer: 'The qualifying exam is scheduled after you submit your online application and requirements. It is a 90-minute test covering Mathematics, Physics, English, and Mechanical Aptitude, followed by a short interview with the Program Head. Results are posted in OASIS within 3 working days.' },
  { id: 'fq-03', category: 'Payments', question: 'Online payment related concerns', answer: 'We accept GCash and bank transfer (BDO) in addition to over-the-counter payment at the Finance Office. After paying online, upload your proof of payment in the OASIS Student Portal. Verification takes 1–2 business days, and an Official Receipt (OR) number is issued once verified. For discrepancies, bring your receipts to the Finance Office.' },
  { id: 'fq-04', category: 'Admissions', question: 'Where is the Office of Recruitment and Admissions located?', answer: `The Admissions Office is at ${institution.address}. Office hours: ${institution.officeHours}.` },
  { id: 'fq-05', category: 'Records', question: 'How do I request my school records?', answer: 'Request your Transcript of Records, Certificate of Grades, or Certificate of Enrollment at the Registrar’s Office with a valid ID. Processing takes 3–5 working days. Enrolled students can also view an unofficial copy of their records anytime under Academic Records in the OASIS Student Portal.' },
  { id: 'fq-06', category: 'Licensure', question: 'How do I schedule a licensure exam?', answer: 'Reserve online through the Licensure Examination page in four steps: choose the exam type (Theoretical or Practical) and program, pick an open CAAP schedule slot, upload your TOR, Certificate of Graduation or Special Order, and ID photo, then pay and upload your proof of payment. Your printable examination permit is released once the Licensure Unit confirms your reservation.' },
  { id: 'fq-07', category: 'Licensure', question: 'When is the licensure exam?', answer: 'Upcoming CAAP examination windows: Theoretical — Oct 19–20, 2026 (Q4 Block A) and Dec 7–8, 2026 (Q4 Block C); Practical — Nov 9–10, 2026 (Q4 Block B) and Jan 25–26, 2027 (Q1 Block A). Registration closes about 10 days before each block.' },
];

export const chatbotGreeting: ChatMessage[] = [
  { id: 'cm-0', from: 'bot', text: 'Hi, I’m AERO — the OACTI virtual helpdesk ✈️. Ask me about admissions, programs, tuition, licensure exams, or your student portal.', time: '09:00' },
];

export const chatbotSuggestions = ['Admission requirements', 'Tuition & payments', 'Licensure exam schedule', 'AMT vs AVT', 'Office hours'];

export const chatbotIntents: ChatIntent[] = [
  { keywords: ['requirement', 'admission', 'apply', 'enroll', 'enrol'], reply: 'For admission, prepare: PSA Birth Certificate, Form 138, Good Moral Certificate, Medical Certificate, and two 2x2 ID photos. You can start your online application on the Admissions page — click “Apply” in the top bar.' },
    { keywords: ['tuition', 'fee', 'payment', 'pay', 'installment', 'gcash', 'bank'], reply: 'Tuition is ₱380/unit — about ₱15,300 per semester for a regular 20-unit load including lab and misc. fees. A ₱3,000 minimum down payment is required upon enrollment. We accept over-the-counter, GCash, and bank transfer; upload your proof of payment in the OASIS Student Portal.' },
  { keywords: ['licensure', 'caap', 'exam schedule', 'board', 'permit', 'theoretical', 'practical'], reply: 'The Q4 2026 CAAP window is open. Theoretical blocks: Oct 19–20 and Dec 7–8; Practical block: Nov 9–10. Reserve a slot on the Licensure page — your permit is released once payment is verified.' },
  { keywords: ['amt', 'avt', 'program', 'course', 'avionics', 'maintenance', 'difference'], reply: 'AMT (Aircraft Maintenance Technology) covers airframes, engines, and structures. AVT (Aviation Electronics Technology) covers avionics — electrical, comms, nav, and instruments. Both are 2-year programs with OJT. See the Programs page for full prospectuses.' },
  { keywords: ['hour', 'office', 'open', 'contact', 'phone', 'email', 'location', 'address'], reply: `The Registrar is open ${institution.officeHours}. Call ${institution.phone} or email ${institution.email}. We’re at ${institution.address}.` },
  { keywords: ['grade', 'gwa', 'schedule', 'portal', 'login', 'password'], reply: 'Log in to the Student Portal to see your grades, class schedule, study load, and document status. Forgot your password? Use the reset link on the login page or visit the Registrar.' },
  { keywords: ['document', 'upload', 'medical', 'psa', 'form 138', 'good moral'], reply: 'You can upload or replace documents in Student Portal → Document Tracking. Green = verified, yellow = pending review, red = missing/overdue.' },
  { keywords: ['scholarship', 'discount', 'grant'], reply: 'OACTI offers academic scholarships (GWA 90+), sibling discounts (5%), and early full-payment discounts (3%). Inquire at the Accounting Office for eligibility.' },
  { keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon'], reply: 'Hello! 👋 How can I help you today? You can ask about admissions, programs, tuition, or licensure exams.' },
  { keywords: ['thank', 'salamat'], reply: 'You’re welcome! Clear skies and safe landings. ✈️' },
];

export const chatbotFallback =
  'I’m not sure about that yet. Try asking about admissions, tuition, programs, licensure schedules, or office hours — or contact the Registrar at registrar@oacti.edu.ph.';

/* ═════════════════════════ Notifications ═════════════════════════ */

export const initialNotifications: AppNotification[] = [
  { id: 'nt-1', title: 'Medical Certificate overdue', message: 'Your Medical Certificate was due on Sep 15, 2026. Upload it to regain hangar access.', date: '2026-09-28T08:00:00', read: false, tone: 'danger' },
  { id: 'nt-2', title: 'Prelim grades posted', message: 'Prelim grades for 1st Semester AY 2026–2027 are now available.', date: '2026-09-19T16:30:00', read: false, tone: 'info' },
  { id: 'nt-3', title: 'Payment verified', message: 'Your GCash payment of ₱8,000.00 was verified. OR-2026-021455 issued.', date: '2026-09-07T11:12:00', read: true, tone: 'success' },
  { id: 'nt-4', title: 'Good Moral Certificate received', message: 'Your upload is queued for registrar review.', date: '2026-09-22T15:41:00', read: true, tone: 'warning' },
];

/* ═════════════════════════ Licensure ═════════════════════════ */

export const licensurePrograms: LicensureProgramInfo[] = [
  {
    code: 'AMT',
    name: 'Aircraft Maintenance Technician',
    description: 'For OACTI AMT graduates seeking the CAAP AMT license (airframe & powerplant).',
    subjects: {
      Theoretical: [
        { code: 'AMT-T1', title: 'Aviation Legislation (Air Law)', items: 50, durationMinutes: 60 },
        { code: 'AMT-T2', title: 'Human Performance & Limitations', items: 50, durationMinutes: 60 },
        { code: 'AMT-T3', title: 'Basic Aerodynamics & Physics', items: 60, durationMinutes: 75 },
        { code: 'AMT-T4', title: 'Maintenance Practices (General)', items: 80, durationMinutes: 90 },
        { code: 'AMT-T5', title: 'Airframe Structures & Systems', items: 80, durationMinutes: 90 },
        { code: 'AMT-T6', title: 'Powerplant (Piston & Turbine)', items: 80, durationMinutes: 90 },
        { code: 'AMT-T7', title: 'Aircraft Electrical & Instruments', items: 60, durationMinutes: 75 },
      ],
      Practical: [
        { code: 'AMT-P1', title: 'Practical: Airframe Inspection & Repair', items: 12, durationMinutes: 180 },
        { code: 'AMT-P2', title: 'Practical: Powerplant Run-up & Troubleshooting', items: 10, durationMinutes: 180 },
        { code: 'AMT-P3', title: 'Oral Examination (CAAP Inspector)', items: 1, durationMinutes: 45 },
      ],
    },
  },
  {
    code: 'AVT',
    name: 'Aviation Electronics Technician',
    description: 'For OACTI AVT graduates seeking the CAAP avionics technician license.',
    subjects: {
      Theoretical: [
        { code: 'AVT-T1', title: 'Aviation Legislation (Air Law)', items: 50, durationMinutes: 60 },
        { code: 'AVT-T2', title: 'Human Performance & Limitations', items: 50, durationMinutes: 60 },
        { code: 'AVT-T3', title: 'Basic Electricity & Electronics', items: 80, durationMinutes: 90 },
        { code: 'AVT-T4', title: 'Digital Techniques & Electronic Instrument Systems', items: 70, durationMinutes: 90 },
        { code: 'AVT-T5', title: 'Communication & Navigation Systems', items: 70, durationMinutes: 90 },
        { code: 'AVT-T6', title: 'Aircraft Electrical Power & Autoflight', items: 60, durationMinutes: 75 },
      ],
      Practical: [
        { code: 'AVT-P1', title: 'Practical: Wiring, Soldering & EWIS', items: 10, durationMinutes: 150 },
        { code: 'AVT-P2', title: 'Practical: Avionics Bench Test & Troubleshooting', items: 10, durationMinutes: 180 },
        { code: 'AVT-P3', title: 'Oral Examination (CAAP Inspector)', items: 1, durationMinutes: 45 },
      ],
    },
  },
  {
    code: 'PPL',
    name: 'Private Pilot License (Ground Knowledge)',
    description: 'For student pilots taking the CAAP PPL written and practical ground evaluations.',
    subjects: {
      Theoretical: [
        { code: 'PPL-T1', title: 'Air Law & ATC Procedures', items: 50, durationMinutes: 60 },
        { code: 'PPL-T2', title: 'Aviation Meteorology', items: 50, durationMinutes: 60 },
        { code: 'PPL-T3', title: 'Air Navigation & Flight Planning', items: 50, durationMinutes: 75 },
        { code: 'PPL-T4', title: 'Principles of Flight & Aircraft General Knowledge', items: 60, durationMinutes: 75 },
        { code: 'PPL-T5', title: 'Human Performance & Radiotelephony', items: 40, durationMinutes: 45 },
      ],
      Practical: [
        { code: 'PPL-P1', title: 'Practical: Pre-flight Inspection & Systems Oral', items: 1, durationMinutes: 90 },
        { code: 'PPL-P2', title: 'Practical: Flight Planning & Radio Procedures', items: 1, durationMinutes: 90 },
      ],
    },
  },
  {
    code: 'EXT',
    name: 'External Graduate',
    description: 'For graduates of other CAAP-approved schools. Subject set follows your AMT or AVT track; credentials undergo additional evaluation.',
    subjects: {
      Theoretical: [],
      Practical: [],
    },
  },
];

export const feeSchedules: FeeSchedule[] = [
  { program: 'AMT', examType: 'Theoretical', perSubject: 1_500, orientationFee: 1_000, processingFee: 500 },
  { program: 'AVT', examType: 'Theoretical', perSubject: 1_500, orientationFee: 1_000, processingFee: 500 },
  { program: 'PPL', examType: 'Theoretical', perSubject: 1_200, orientationFee: 800, processingFee: 500 },
  { program: 'EXT', examType: 'Theoretical', perSubject: 1_800, orientationFee: 1_000, processingFee: 1_500 },
  { program: 'AMT', examType: 'Practical', perSubject: 3_500, orientationFee: 1_500, processingFee: 500 },
  { program: 'AVT', examType: 'Practical', perSubject: 3_500, orientationFee: 1_500, processingFee: 500 },
  { program: 'PPL', examType: 'Practical', perSubject: 3_000, orientationFee: 1_000, processingFee: 500 },
  { program: 'EXT', examType: 'Practical', perSubject: 4_000, orientationFee: 1_500, processingFee: 1_500 },
];

export const caapWindows = [
  { id: 'w1', name: 'Q4-2026 Block A', type: 'Theoretical' as const, dates: 'Oct 19 – 20, 2026', registration: 'Until Oct 9, 2026' },
  { id: 'w2', name: 'Q4-2026 Block B', type: 'Practical' as const, dates: 'Nov 9 – 10, 2026', registration: 'Until Oct 30, 2026' },
  { id: 'w3', name: 'Q4-2026 Block C', type: 'Theoretical' as const, dates: 'Dec 7 – 8, 2026', registration: 'Until Nov 27, 2026' },
  { id: 'w4', name: 'Q1-2027 Block A', type: 'Practical' as const, dates: 'Jan 25 – 26, 2027', registration: 'Until Jan 15, 2027' },
];

export const examSlots: ExamSlot[] = [
  { id: 'sl-01', date: '2026-10-19', session: 'AM', time: '8:00 AM – 12:00 NN', examType: 'Theoretical', programs: ['AMT', 'AVT', 'EXT'], venue: 'OACTI Testing Center, Room 301', capacity: 40, booked: 34, caapWindow: 'Q4-2026 Block A' },
  { id: 'sl-02', date: '2026-10-19', session: 'PM', time: '1:00 PM – 5:00 PM', examType: 'Theoretical', programs: ['AMT', 'AVT', 'PPL', 'EXT'], venue: 'OACTI Testing Center, Room 301', capacity: 40, booked: 40, caapWindow: 'Q4-2026 Block A' },
  { id: 'sl-03', date: '2026-10-20', session: 'AM', time: '8:00 AM – 12:00 NN', examType: 'Theoretical', programs: ['AMT', 'AVT', 'EXT'], venue: 'OACTI Testing Center, Room 302', capacity: 40, booked: 21, caapWindow: 'Q4-2026 Block A' },
  { id: 'sl-04', date: '2026-10-20', session: 'PM', time: '1:00 PM – 5:00 PM', examType: 'Theoretical', programs: ['PPL'], venue: 'OACTI Testing Center, Room 302', capacity: 30, booked: 12, caapWindow: 'Q4-2026 Block A' },
  { id: 'sl-05', date: '2026-11-09', session: 'AM', time: '7:30 AM – 12:00 NN', examType: 'Practical', programs: ['AMT', 'EXT'], venue: 'OACTI Main Hangar', capacity: 12, booked: 9, caapWindow: 'Q4-2026 Block B' },
  { id: 'sl-06', date: '2026-11-09', session: 'PM', time: '1:00 PM – 5:30 PM', examType: 'Practical', programs: ['AVT', 'EXT'], venue: 'OACTI Avionics Shop', capacity: 10, booked: 4, caapWindow: 'Q4-2026 Block B' },
  { id: 'sl-07', date: '2026-11-10', session: 'AM', time: '7:30 AM – 12:00 NN', examType: 'Practical', programs: ['AMT', 'PPL', 'EXT'], venue: 'OACTI Main Hangar', capacity: 12, booked: 12, caapWindow: 'Q4-2026 Block B' },
  { id: 'sl-08', date: '2026-11-10', session: 'PM', time: '1:00 PM – 5:30 PM', examType: 'Practical', programs: ['AVT', 'PPL'], venue: 'OACTI Avionics Shop', capacity: 10, booked: 2, caapWindow: 'Q4-2026 Block B' },
  { id: 'sl-09', date: '2026-12-07', session: 'AM', time: '8:00 AM – 12:00 NN', examType: 'Theoretical', programs: ['AMT', 'AVT', 'EXT'], venue: 'OACTI Testing Center, Room 301', capacity: 40, booked: 8, caapWindow: 'Q4-2026 Block C' },
  { id: 'sl-10', date: '2026-12-07', session: 'PM', time: '1:00 PM – 5:00 PM', examType: 'Theoretical', programs: ['PPL', 'EXT'], venue: 'OACTI Testing Center, Room 301', capacity: 30, booked: 5, caapWindow: 'Q4-2026 Block C' },
  { id: 'sl-11', date: '2026-12-08', session: 'AM', time: '8:00 AM – 12:00 NN', examType: 'Theoretical', programs: ['AMT', 'AVT', 'EXT'], venue: 'OACTI Testing Center, Room 302', capacity: 40, booked: 3, caapWindow: 'Q4-2026 Block C' },
  { id: 'sl-12', date: '2027-01-25', session: 'AM', time: '7:30 AM – 12:00 NN', examType: 'Practical', programs: ['AMT', 'AVT', 'PPL', 'EXT'], venue: 'OACTI Main Hangar', capacity: 12, booked: 0, caapWindow: 'Q1-2027 Block A' },
];

export const initialRegistrations: LicensureRegistration[] = [
  {
    id: 'reg-001',
    serialId: 'OACTI-LX-2026-0417',
    examineeName: 'Juan Miguel Santos Reyes',
    examType: 'Theoretical',
    program: 'AMT',
    subjects: [
      { code: 'AMT-T1', title: 'Aviation Legislation (Air Law)', items: 50, durationMinutes: 60 },
      { code: 'AMT-T2', title: 'Human Performance & Limitations', items: 50, durationMinutes: 60 },
    ],
    slot: examSlots[2],
    documents: {
      tor: { name: 'TOR_Reyes_Partial.pdf', size: 1_020_400, type: 'application/pdf', uploadedAt: '2026-09-12T10:03:00' },
      graduationCert: { name: 'Cert_ModuleCompletion.pdf', size: 402_100, type: 'application/pdf', uploadedAt: '2026-09-12T10:04:00' },
      idPhoto: { name: '2x2_Reyes.jpg', size: 210_540, type: 'image/jpeg', uploadedAt: '2026-09-12T10:05:00' },
    },
    payment: { channel: 'GCash', referenceNumber: '5012 441 902337', amount: 4_500 },
    fees: [
      { label: 'Examination fee (2 × ₱1,500.00)', amount: 3_000 },
      { label: 'Orientation fee', amount: 1_000 },
      { label: 'Processing fee', amount: 500 },
    ],
    totalFee: 4_500,
    status: 'Confirmed',
    submittedAt: '2026-09-12T10:06:00',
    confirmedAt: '2026-09-14T14:20:00',
    history: [
      { status: 'Pending Verification', date: '2026-09-12T10:06:00', note: 'Reservation submitted with proof of payment.' },
      { status: 'Payment Verified', date: '2026-09-13T09:45:00', note: 'Accounting verified GCash payment. OR-2026-020981.' },
      { status: 'Confirmed', date: '2026-09-14T14:20:00', note: 'Documents approved by Licensure Unit. Permit released.' },
    ],
  },
];

export const paymentAccounts = {
  gcash: { name: 'ORSON AEROSPACE COLLEGE & TECH INC', number: '0917 845 2201' },
  bank: { name: 'Orson Aerospace College and Technology, Inc.', bank: 'BDO Unibank — Pasay Macapagal Branch', number: '0045 1288 3310' },
};
