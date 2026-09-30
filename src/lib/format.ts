import type { UploadedFile } from '../types/oasis';

const pesoFormatter = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 });

export const peso = (value: number) => pesoFormatter.format(value);

export const formatDate = (iso: string, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }) =>
  new Date(iso.length === 10 ? `${iso}T00:00:00` : iso).toLocaleDateString('en-US', opts);

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export const formatTime = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`;
};

export const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Weighted term grade: 30% prelim, 30% midterm, 40% finals. Returns null until finals are posted. */
export const computeFinalGrade = (prelim: number | null, midterm: number | null, finals: number | null) => {
  if (prelim === null || midterm === null || finals === null) return null;
  return Math.round((prelim * 0.3 + midterm * 0.3 + finals * 0.4) * 100) / 100;
};

/** Philippine 1.00–5.00 grade point equivalent. */
export const gradeEquivalent = (percent: number) => {
  if (percent >= 97) return '1.00';
  if (percent >= 94) return '1.25';
  if (percent >= 91) return '1.50';
  if (percent >= 88) return '1.75';
  if (percent >= 85) return '2.00';
  if (percent >= 82) return '2.25';
  if (percent >= 79) return '2.50';
  if (percent >= 76) return '2.75';
  if (percent >= 75) return '3.00';
  return '5.00';
};

export const gradeRating = (percent: number): { label: string; tone: 'success' | 'info' | 'warning' | 'danger' } => {
  if (percent >= 91) return { label: 'Excellent', tone: 'success' };
  if (percent >= 85) return { label: 'Very Good', tone: 'info' };
  if (percent >= 79) return { label: 'Good', tone: 'warning' };
  if (percent >= 75) return { label: 'Passing', tone: 'warning' };
  return { label: 'Failed', tone: 'danger' };
};

export const toUploadedFile = (file: File): UploadedFile => ({
  name: file.name,
  size: file.size,
  type: file.type || 'application/octet-stream',
  previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
  uploadedAt: new Date().toISOString(),
});

export const uid = (prefix = 'id') => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

export const cn = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(' ');
