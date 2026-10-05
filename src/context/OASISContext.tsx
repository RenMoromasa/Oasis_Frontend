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
import { api, errorMessage } from '../lib/api';
import { uid } from '../lib/format';
import type {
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

export type StaffRole = 'admin' | 'registrar' | 'accounting';

type StudentPatch = Partial<Pick<Student, 'email' | 'personalEmail' | 'contactNumber' | 'address' | 'guardian'>>;

interface OASISContextValue {
  // auth
  student: Student | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  /** Staff session (prototype: one click per role from the login page or "Switch Role"). */
  staffRole: StaffRole | null;
  signInStaff: (role: StaffRole) => void;
  signOutStaff: () => void;
  updateStudent: (patch: StudentPatch) => void;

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

  // notifications & toasts
  notifications: AppNotification[];
  unreadCount: number;
  pushNotification: (n: Omit<AppNotification, 'id' | 'date' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  toasts: Toast[];
  pushToast: (toast: Omit<Toast, 'id'>) => void;
  dismissToast: (id: string) => void;
}

interface OptimisticWrite<T> {
  /** Updates local state immediately and returns the function that undoes it. */
  apply: () => () => void;
  request: () => Promise<T>;
  onSuccess?: (result: T) => void;
  failTitle: string;
}

const OASISContext = createContext<OASISContextValue | null>(null);

const nowIso = () => new Date().toISOString();

/** Replaces one list item by id — used for optimistic updates and for their rollbacks. */
const replaceById = <T extends { id: string }>(item: T) => (list: T[]) => list.map((x) => (x.id === item.id ? item : x));
const removeById = <T extends { id: string }>(id: string) => (list: T[]) => list.filter((x) => x.id !== id);

export function OASISProvider({ children }: { children: ReactNode }) {
  const [student, setStudent] = useState<Student | null>(null);
  const [staffRole, setStaffRole] = useState<StaffRole | null>(null);
  const [documents, setDocuments] = useState<StudentDocument[]>(initialDocuments);
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [slots, setSlots] = useState<ExamSlot[]>(initialSlots);
  const [registrations, setRegistrations] = useState<LicensureRegistration[]>(initialRegistrations);
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications);
  const [toasts, setToasts] = useState<Toast[]>([]);

  /* ───────── toasts & notifications ───────── */

  const dismissToast = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const pushToast = useCallback(
    (toast: Omit<Toast, 'id'>) => {
      const id = uid('toast');
      setToasts((t) => [...t, { ...toast, id }]);
      // Failures stay up longer so they can be read.
      window.setTimeout(() => dismissToast(id), toast.tone === 'danger' ? 7000 : 4500);
    },
    [dismissToast],
  );

  const pushNotification = useCallback((n: Omit<AppNotification, 'id' | 'date' | 'read'>) => {
    setNotifications((list) => [{ ...n, id: uid('nt'), date: nowIso(), read: false }, ...list]);
  }, []);

  /** Optimistic write: the UI changes now; on failure the change is undone and a toast explains why. */
  const optimistic = useCallback(
    function run<T>({ apply, request, onSuccess, failTitle }: OptimisticWrite<T>) {
      const undo = apply();
      request().then(
        (result) => onSuccess?.(result),
        (error: unknown) => {
          undo();
          pushToast({ tone: 'danger', title: failTitle, message: errorMessage(error) });
        },
      );
    },
    [pushToast],
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      const prev = notifications.find((n) => n.id === id);
      if (!prev || prev.read) return;
      optimistic({
        apply: () => {
          setNotifications(replaceById<AppNotification>({ ...prev, read: true }));
          return () => setNotifications(replaceById(prev));
        },
        request: () => api.save({ id }),
        failTitle: 'Couldn’t update notification',
      });
    },
    [notifications, optimistic],
  );

  const markAllNotificationsRead = useCallback(() => {
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
    if (unreadIds.length === 0) return;
    optimistic({
      apply: () => {
        setNotifications((list) => list.map((n) => (unreadIds.includes(n.id) ? { ...n, read: true } : n)));
        return () => setNotifications((list) => list.map((n) => (unreadIds.includes(n.id) ? { ...n, read: false } : n)));
      },
      request: () => api.save({ ids: unreadIds }),
      failTitle: 'Couldn’t mark notifications as read',
    });
  }, [notifications, optimistic]);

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

  const signInStaff = useCallback((role: StaffRole) => setStaffRole(role), []);
  const signOutStaff = useCallback(() => {
    setStaffRole(null);
    pushToast({ tone: 'info', title: 'Signed out', message: 'You have left the OASIS staff panel.' });
  }, [pushToast]);

  const updateStudent = useCallback(
    (patch: StudentPatch) => {
      if (!student) return;
      const previous: StudentPatch = { email: student.email, personalEmail: student.personalEmail, contactNumber: student.contactNumber, address: student.address, guardian: student.guardian };
      optimistic({
        apply: () => {
          setStudent((s) => (s ? { ...s, ...patch } : s));
          return () => setStudent((s) => (s ? { ...s, ...previous } : s));
        },
        request: () => api.save(patch),
        onSuccess: () => pushToast({ tone: 'success', title: 'Profile updated', message: 'Your contact information has been saved.' }),
        failTitle: 'Profile changes were not saved',
      });
    },
    [student, optimistic, pushToast],
  );

  /* ───────── documents ───────── */

  const uploadDocument = useCallback(
    (docId: string, file: UploadedFile) => {
      const prev = documents.find((d) => d.id === docId);
      if (!prev) return;
      optimistic({
        apply: () => {
          setDocuments(replaceById<StudentDocument>({ ...prev, file, status: 'Pending Review', remarks: 'Uploaded via OASIS — awaiting registrar verification.', verifiedBy: undefined }));
          return () => setDocuments(replaceById(prev));
        },
        request: () => api.save({ docId, fileName: file.name }),
        onSuccess: () => {
          pushToast({ tone: 'success', title: 'Document uploaded', message: `${prev.name} is now pending review.` });
          pushNotification({ tone: 'warning', title: `${prev.name} submitted`, message: `${file.name} was queued for registrar review.` });
        },
        failTitle: 'Upload failed',
      });
    },
    [documents, optimistic, pushNotification, pushToast],
  );

  const simulateDocumentVerification = useCallback(
    (docId: string) => {
      const prev = documents.find((d) => d.id === docId);
      if (!prev) return;
      optimistic({
        apply: () => {
          setDocuments(replaceById<StudentDocument>({ ...prev, status: 'Verified', verifiedBy: 'Ms. Rowena B. Aquino (Registrar)', remarks: 'Verified through OASIS.' }));
          return () => setDocuments(replaceById(prev));
        },
        request: () => api.save({ docId }),
        onSuccess: () => {
          pushNotification({ tone: 'success', title: `${prev.name} verified`, message: 'The registrar has verified your submission.' });
          pushToast({ tone: 'success', title: 'Document verified', message: prev.name });
        },
        failTitle: 'Verification failed',
      });
    },
    [documents, optimistic, pushNotification, pushToast],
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
      optimistic({
        apply: () => {
          setPayments((list) => [payment, ...list]);
          return () => setPayments(removeById(payment.id));
        },
        request: () => api.save(payment),
        onSuccess: () => {
          pushToast({ tone: 'success', title: 'Proof of payment submitted', message: 'Accounting will verify it within 1–2 business days.' });
          pushNotification({ tone: 'info', title: 'Payment submitted', message: `${input.channel} payment (${input.referenceNumber}) is pending verification.` });
        },
        failTitle: 'Payment proof was not submitted',
      });
      return payment;
    },
    [optimistic, pushNotification, pushToast],
  );

  const simulatePaymentVerification = useCallback(
    (paymentId: string) => {
      const prev = payments.find((p) => p.id === paymentId);
      if (!prev) return;
      const orNumber = `OR-2026-0${Math.floor(22000 + Math.random() * 7000)}`;
      optimistic({
        apply: () => {
          setPayments(replaceById<Payment>({ ...prev, status: 'Verified', orNumber }));
          return () => setPayments(replaceById(prev));
        },
        request: () => api.save({ paymentId, orNumber }),
        onSuccess: () => {
          pushNotification({ tone: 'success', title: 'Payment verified', message: `Official Receipt ${orNumber} has been issued.` });
          pushToast({ tone: 'success', title: 'Payment verified', message: `${orNumber} issued.` });
        },
        failTitle: 'Verification failed',
      });
    },
    [payments, optimistic, pushNotification, pushToast],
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
      const bookSlot = (delta: number) => (list: ExamSlot[]) =>
        list.map((s) => (s.id === input.slot.id ? { ...s, booked: Math.min(Math.max(s.booked + delta, 0), s.capacity) } : s));
      optimistic({
        apply: () => {
          setRegistrations((list) => [registration, ...list]);
          setSlots(bookSlot(1));
          return () => {
            setRegistrations(removeById(registration.id));
            setSlots(bookSlot(-1));
          };
        },
        request: () => api.save({ serialId: registration.serialId }),
        onSuccess: () => {
          pushNotification({ tone: 'info', title: 'Licensure reservation received', message: `${registration.serialId} is pending verification.` });
          pushToast({ tone: 'success', title: 'Reservation submitted', message: `Serial ID ${registration.serialId}` });
        },
        failTitle: 'Reservation was not submitted — your slot was released',
      });
      return registration;
    },
    [optimistic, pushNotification, pushToast, registrations.length],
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
      optimistic({
        apply: () => {
          setRegistrations(replaceById(next));
          return () => setRegistrations(replaceById(reg));
        },
        request: () => api.save({ registrationId, status: next.status }),
        onSuccess: () => {
          pushNotification({
            tone: next.status === 'Confirmed' ? 'success' : 'info',
            title: `Reservation ${next.status.toLowerCase()}`,
            message: `${reg.serialId} — ${next.status === 'Confirmed' ? 'your examination permit is ready to print.' : 'payment verified; documents under review.'}`,
          });
          pushToast({ tone: 'success', title: `Status: ${next.status}`, message: reg.serialId });
        },
        failTitle: `Couldn’t update ${reg.serialId}`,
      });
    },
    [optimistic, pushNotification, pushToast, registrations],
  );

  const value = useMemo<OASISContextValue>(
    () => ({
      student,
      isAuthenticated: student !== null,
      login,
      logout,
      staffRole,
      signInStaff,
      signOutStaff,
      updateStudent,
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
      notifications,
      unreadCount: notifications.filter((n) => !n.read).length,
      pushNotification,
      markNotificationRead,
      markAllNotificationsRead,
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      student, login, logout, staffRole, signInStaff, signOutStaff, updateStudent, documents, uploadDocument, simulateDocumentVerification, payments, totalAssessment,
      totalPaid, pendingAmount, balance, submitPayment, simulatePaymentVerification, slots, registrations,
      createRegistration, advanceRegistration, notifications, pushNotification, markNotificationRead,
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
