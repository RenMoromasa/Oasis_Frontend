import type { CalendarEvent } from '../types/oasis';

const compact = (iso: string) => iso.replace(/-/g, '');

const nextDay = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
};

const escape = (text: string) => text.replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\n/g, '\\n');

/** Builds an iCalendar (.ics) file of all-day events that opens in Google, Outlook, or Apple Calendar. */
export function buildIcs(events: CalendarEvent[], calendarName: string) {
  const stamp = `${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//OACTI//OASIS//EN',
    'CALSCALE:GREGORIAN',
    `X-WR-CALNAME:${escape(calendarName)}`,
    ...events.flatMap((e) => [
      'BEGIN:VEVENT',
      `UID:${e.id}@oasis.oacti`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(e.start)}`,
      `DTEND;VALUE=DATE:${nextDay(e.end ?? e.start)}`,
      `SUMMARY:${escape(e.title)}`,
      `DESCRIPTION:${escape([e.description, e.time].filter(Boolean).join(' · '))}`,
      ...(e.location ? [`LOCATION:${escape(e.location)}`] : []),
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ];
  return lines.join('\r\n');
}

/** Triggers a browser download of the given events as an .ics file. */
export function downloadIcs(events: CalendarEvent[], fileName: string, calendarName = 'OACTI Academic Calendar') {
  const url = URL.createObjectURL(new Blob([buildIcs(events, calendarName)], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName.endsWith('.ics') ? fileName : `${fileName}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}
