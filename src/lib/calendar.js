// "Add to calendar": builds an .ics file in the browser and downloads it.
import { buildInvitationTitle, parseEventDate } from './templates.js';

export function downloadCalendarFile(config) {
  const startDate = parseEventDate(config.date, config.time);
  if (!startDate) return;
  const endDate = new Date(startDate.getTime() + 3 * 3600000);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//sparkling-invitation//VI',
    'BEGIN:VEVENT',
    `UID:${startDate.getTime()}@sparkling-invitation`,
    `DTSTAMP:${formatUtc(new Date())}`,
    `DTSTART:${formatUtc(startDate)}`,
    `DTEND:${formatUtc(endDate)}`,
    `SUMMARY:${escapeText(buildInvitationTitle(config))}`,
    `LOCATION:${escapeText([config.place, config.address].filter(Boolean).join(', '))}`,
    `DESCRIPTION:${escapeText(config.note || '')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'thiep-moi.ics';
  link.click();
  URL.revokeObjectURL(link.href);
}

function formatUtc(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function escapeText(text) {
  return String(text).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\;');
}
