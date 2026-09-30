import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  assessment,
  currentStudent,
  demoCredentials,
  examSlots as initialSlots,
  initialDocuments,
  initialNotifications,
  initialPayments,
  initialRegistrations,
} from '../data/mockData';
import { initialRequirements, portalAnnouncements, type Requirement } from '../data/portalData';
import { uid } from '../lib/format';
import type {
  AdmissionApplication,
  AppNotification,
  ExamSlot,
  LicensureRegistration,
  Payment,
  PaymentChannel,
  Student,
  StudentDocument,
  Toast,
  UploadedFile,
} from '../types/oasis';

export interface NewPaymentInput {
  channel: PaymentChannel;
  referenceNumber: string;
  amount: number;
  receipt?: UploadedFile;
  description: string;
}

export type NewRegistrationInput = Omit<
  LicensureRegistration,
  'id' | 'serialId' | 'status' | 'submittedAt' | 'confirmedAt' | 'history'
>;

interface OASISContextValue {
  // auth
  student: Student | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;

  // student portal (Figma wireframes)
  unreadAnnouncementIds: string[];
  markAnnouncementRead: (id: string) => void;
  requirements: Requirement[];
  submitRequirement: (id: string, file: UploadedFile) => void;
  updateStudent: (patch: Partial<Pick<Student, 'email' | 'contactNumber' | 'address' | 'guardian'>>) => void;

  // documents
  documents: StudentDocument[];
  uploadDocument: (docId: string, file: UploadedFile) => void;
  simulateDocumentVerification: (docId: string) => void;

  // payments
  payments: Payment[];
  totalAssessment: number;
  totalPaid: number;
  pendingAmount: number;
  balance: number;
  submitPayment: (input: NewPaymentInput) => Payment;
  simulatePaymentVerification: (paymentId: string) => void;

  // licensure
  slots: ExamSlot[];
  registrations: LicensureRegistration[];
  createRegistration: (input: NewRegistrationInput) => LicensureRegistration;
  advanceRegistration: (registrationId: string) => void;

  // admissions
  applications: AdmissionApplication[];
  submitApplication: (input: Omit<AdmissionApplication, 'referenceNumber' | 'submittedAt'>) => AdmissionApplication;

  // notifications & toasts
  notifications: AppNotification[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  toasts: Toast[];
  pushToast: (toast: Omit<Toast, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const OASISContext = createContext<OASISContextValue | null>(null);

const nowIso = () => new Date().toISOString();

export function OASISProvider({ children }: { children: ReactNode }) {
  const [student, setStudent] = useState<Student | null>(null);
  const [documents, setDocuments] = useState<StudentDocument[]>(initialDocuments);
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [slots, setSlots] = useState<ExamSlot[]>(initialSlots);
  const [registrations, setRegistrations] = useState<LicensureRegistration[]>(initialRegistrations);
  const [applications, setApplications] = useState<AdmissionApplication[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [unreadAnnouncementIds, setUnreadAnnouncementIds] = useState<string[]>(
    () => portalAnnouncements.filter((a) => a.isNew).map((a) => a.id),
  );
  const [requirements, setRequirements] = useState<Requirement[]>(initialRequirements);

  /* ───────── toasts & notifications ───────── */

  const dismissToast = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const pushToast = useCallback(
    (toast: Omit<Toast, 'id'>) => {
      const id = uid('toast');
      setToasts((t) => [...t, { ...toast, id }]);
      window.setTimeout(() => dismissToast(id), 4500);
    },
    [dismissToast],
  );

  const notify = useCallback((n: Omit<AppNotification, 'id' | 'date' | 'read'>) => {
    setNotifications((list) => [{ ...n, id: uid('nt'), date: nowIso(), read: false }, ...list]);
  }, []);

  const markNotificationRead = useCallback(
    (id: string) => setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n))),
    [],
  );
  const markAllNotificationsRead = useCallback(
    () => setNotifications((list) => list.map((n) => ({ ...n, read: true }))),
    [],
  );

  /* ───────── auth ───────── */

  const login = useCallback(
    (email: string, password: string) => {
      const ok = email.trim().toLowerCase() === demoCredentials.email && password === demoCredentials.password;
      if (ok) {
        setStudent(currentStudent);
        pushToast({ tone: 'success', title: `Welcome back, ${currentStudent.firstName.split(' ')[0]}!`, message: 'You are signed in to the OASIS Student Portal.' });
      }
      return ok;
    },
    [pushToast],
  );

  const logout = useCallback(() => {
    setStudent(null);
    pushToast({ tone: 'info', title: 'Signed out', message: 'You have been logged out of OASIS.' });
  }, [pushToast]);

  const updateStudent = useCallback(
    (patch: Partial<Pick<Student, 'email' | 'contactNumber' | 'address' | 'guardian'>>) => {
      setStudent((s) => (s ? { ...s, ...patch } : s));
      pushToast({ tone: 'success', title: 'Profile updated', message: 'Your contact information has been saved.' });
    },
    [pushToast],
  );

  /* ───────── student portal ───────── */

  const markAnnouncementRead = useCallback(
    (id: string) => setUnreadAnnouncementIds((ids) => ids.filter((x) => x !== id)),
    [],
  );

  const submitRequirement = useCallback(
    (id: string, file: UploadedFile) => {
      const req = requirements.find((r) => r.id === id);
      const submittedOn = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      setRequirements((list) =>
        list.map((r) => (r.id === id ? { ...r, status: 'Submitted', submittedOn, note: `${file.name} — awaiting Registrar verification` } : r)),
      );
      pushToast({ tone: 'success', title: 'Requirement submitted', message: `${req?.name ?? 'Document'} is now awaiting verification.` });
      notify({ tone: 'info', title: `${req?.name ?? 'Requirement'} submitted`, message: 'The Registrar’s Office will verify your document.' });
    },
    [requirements, notify, pushToast],
  );

  /* ───────── documents ───────── */

  const uploadDocument = useCallback(
    (docId: string, file: UploadedFile) => {
      const doc = documents.find((d) => d.id === docId);
      setDocuments((list) =>
        list.map((d) =>
          d.id === docId
            ? { ...d, file, status: 'Pending Review', remarks: 'Uploaded via OASIS — awaiting registrar verification.', verifiedBy: undefined }
            : d,
        ),
      );
      pushToast({ tone: 'success', title: 'Document uploaded', message: `${doc?.name ?? 'File'} is now pending review.` });
      notify({ tone: 'warning', title: `${doc?.name ?? 'Document'} submitted`, message: `${file.name} was queued for registrar review.` });
    },
    [documents, notify, pushToast],
  );

  const simulateDocumentVerification = useCallback(
    (docId: string) => {
      const doc = documents.find((d) => d.id === docId);
      setDocuments((list) =>
        list.map((d) =>
          d.id === docId ? { ...d, status: 'Verified', verifiedBy: 'Ms. Rowena B. Aquino (Registrar)', remarks: 'Verified through OASIS.' } : d,
        ),
      );
      notify({ tone: 'success', title: `${doc?.name ?? 'Document'} verified`, message: 'The registrar has verified your submission.' });
      pushToast({ tone: 'success', title: 'Document verified', message: doc?.name });
    },
    [documents, notify, pushToast],
  );

  /* ───────── payments ───────── */

  const totalAssessment = useMemo(() => assessment.fees.reduce((sum, f) => sum + f.amount, 0), []);
  const totalPaid = useMemo(() => payments.filter((p) => p.status === 'Verified').reduce((s, p) => s + p.amount, 0), [payments]);
  const pendingAmount = useMemo(
    () => payments.filter((p) => p.status === 'Pending Verification').reduce((s, p) => s + p.amount, 0),
    [payments],
  );
  const balance = Math.max(totalAssessment - totalPaid, 0);

  const submitPayment = useCallback(
    (input: NewPaymentInput) => {
      const payment: Payment = { ...input, id: uid('pay'), date: nowIso(), status: 'Pending Verification' };
      setPayments((list) => [payment, ...list]);
      pushToast({ tone: 'success', title: 'Proof of payment submitted', message: 'Accounting will verify it within 1–2 business days.' });
      notify({ tone: 'info', title: 'Payment submitted', message: `${input.channel} payment (${input.referenceNumber}) is pending verification.` });
      return payment;
    },
    [notify, pushToast],
  );

  const simulatePaymentVerification = useCallback(
    (paymentId: string) => {
      const orNumber = `OR-2026-0${Math.floor(22000 + Math.random() * 7000)}`;
      setPayments((list) => list.map((p) => (p.id === paymentId ? { ...p, status: 'Verified', orNumber } : p)));
      notify({ tone: 'success', title: 'Payment verified', message: `Official Receipt ${orNumber} has been issued.` });
      pushToast({ tone: 'success', title: 'Payment verified', message: `${orNumber} issued.` });
    },
    [notify, pushToast],
  );

  /* ───────── licensure ───────── */

  const createRegistration = useCallback(
    (input: NewRegistrationInput) => {
      const submittedAt = nowIso();
      const serialNo = String(418 + registrations.length).padStart(4, '0');
      const registration: LicensureRegistration = {
        ...input,
        id: uid('reg'),
        serialId: `OACTI-LX-2026-${serialNo}`,
        status: 'Pending Verification',
        submittedAt,
        history: [{ status: 'Pending Verification', date: submittedAt, note: 'Reservation submitted with proof of payment.' }],
      };
      setRegistrations((list) => [registration, ...list]);
      setSlots((list) => list.map((s) => (s.id === input.slot.id ? { ...s, booked: Math.min(s.booked + 1, s.capacity) } : s)));
      notify({ tone: 'info', title: 'Licensure reservation received', message: `${registration.serialId} is pending verification.` });
      pushToast({ tone: 'success', title: 'Reservation submitted', message: `Serial ID ${registration.serialId}` });
      return registration;
    },
    [notify, pushToast, registrations.length],
  );

  const advanceRegistration = useCallback(
    (registrationId: string) => {
      const reg = registrations.find((r) => r.id === registrationId);
      if (!reg) return;
      const date = nowIso();
      let next: LicensureRegistration;
      if (reg.status === 'Pending Verification') {
        next = {
          ...reg,
          status: 'Payment Verified',
          history: [...reg.history, { status: 'Payment Verified', date, note: `Accounting verified ${reg.payment.channel} payment.` }],
        };
      } else if (reg.status === 'Payment Verified') {
        next = {
          ...reg,
          status: 'Confirmed',
          confirmedAt: date,
          history: [...reg.history, { status: 'Confirmed', date, note: 'Documents approved by Licensure Unit. Permit released.' }],
        };
      } else {
        return;
      }
      setRegistrations((list) => list.map((r) => (r.id === registrationId ? next : r)));
      notify({
        tone: next.status === 'Confirmed' ? 'success' : 'info',
        title: `Reservation ${next.status.toLowerCase()}`,
        message: `${reg.serialId} — ${next.status === 'Confirmed' ? 'your examination permit is ready to print.' : 'payment verified; documents under review.'}`,
      });
      pushToast({ tone: 'success', title: `Status: ${next.status}`, message: reg.serialId });
    },
    [notify, pushToast, registrations],
  );

  /* ───────── admissions ───────── */

  const submitApplication = useCallback(
    (input: Omit<AdmissionApplication, 'referenceNumber' | 'submittedAt'>) => {
      const application: AdmissionApplication = {
        ...input,
        referenceNumber: `ADM-2027-${String(Math.floor(1000 + Math.random() * 9000))}`,
        submittedAt: nowIso(),
      };
      setApplications((list) => [application, ...list]);
      pushToast({ tone: 'success', title: 'Application submitted', message: `Reference no. ${application.referenceNumber}` });
      return application;
    },
    [pushToast],
  );

  const value = useMemo<OASISContextValue>(
    () => ({
      student,
      isAuthenticated: student !== null,
      login,
      logout,
      updateStudent,
      unreadAnnouncementIds,
      markAnnouncementRead,
      requirements,
      submitRequirement,
      documents,
      uploadDocument,
      simulateDocumentVerification,
      payments,
      totalAssessment,
      totalPaid,
      pendingAmount,
      balance,
      submitPayment,
      simulatePaymentVerification,
      slots,
      registrations,
      createRegistration,
      advanceRegistration,
      applications,
      submitApplication,
      notifications,
      unreadCount: notifications.filter((n) => !n.read).length,
      markNotificationRead,
      markAllNotificationsRead,
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      student, login, logout, updateStudent, unreadAnnouncementIds, markAnnouncementRead, requirements, submitRequirement, documents, uploadDocument, simulateDocumentVerification, payments, totalAssessment,
      totalPaid, pendingAmount, balance, submitPayment, simulatePaymentVerification, slots, registrations,
      createRegistration, advanceRegistration, applications, submitApplication, notifications, markNotificationRead,
      markAllNotificationsRead, toasts, pushToast, dismissToast,
    ],
  );

  return <OASISContext.Provider value={value}>{children}</OASISContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useOASIS() {
  const ctx = useContext(OASISContext);
  if (!ctx) throw new Error('useOASIS must be used inside <OASISProvider>');
  return ctx;
}
