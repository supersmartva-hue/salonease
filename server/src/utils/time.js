// Timezone helpers. Timestamps are stored in UTC; working hours and
// displayed times are salon-local (Asia/Karachi by default, UTC+5, no DST).
// The conversion below is general (works for DST zones too) using Intl.

const MIN = 60_000;
export const addMinutes = (date, minutes) => new Date(date.getTime() + minutes * MIN);

export function parseDateString(dateStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || '');
  if (!m) return null;
  const [, y, mo, d] = m.map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return { year: y, month: mo, day: d, weekday: dt.getUTCDay() }; // 0=Sunday
}

export function parseTimeString(timeStr) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(timeStr || '');
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return { hour: h, minute: min, minutes: h * 60 + min };
}

export const pad2 = (n) => String(n).padStart(2, '0');
export const minutesToTime = (mins) => `${pad2(Math.floor(mins / 60))}:${pad2(mins % 60)}`;

// Offset (ms) of `timeZone` at instant `date`: local = utc + offset.
function tzOffsetMs(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(date);
  const p = Object.fromEntries(parts.map((x) => [x.type, Number(x.value)]));
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

// Convert a salon-local date + "HH:MM" to the exact UTC instant.
export function zonedTimeToUtc(dateStr, timeStr, timeZone) {
  const d = parseDateString(dateStr);
  const t = parseTimeString(timeStr);
  if (!d || !t) return null;
  const guess = Date.UTC(d.year, d.month - 1, d.day, t.hour, t.minute);
  let utc = guess - tzOffsetMs(new Date(guess), timeZone);
  // Re-check once: the offset at the corrected instant can differ near DST edges.
  utc = guess - tzOffsetMs(new Date(utc), timeZone);
  return new Date(utc);
}

export function formatTimeInTz(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone, hourCycle: 'h23', hour: '2-digit', minute: '2-digit',
  }).formatToParts(date);
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return `${pad2(Number(p.hour) % 24)}:${p.minute}`;
}

export function dateStringInTz(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

// UTC instants bounding one salon-local calendar day: [start, end).
export function dayBoundsUtc(dateStr, timeZone) {
  const start = zonedTimeToUtc(dateStr, '00:00', timeZone);
  const d = parseDateString(dateStr);
  const next = new Date(Date.UTC(d.year, d.month - 1, d.day + 1));
  const nextStr = `${next.getUTCFullYear()}-${pad2(next.getUTCMonth() + 1)}-${pad2(next.getUTCDate())}`;
  return { start, end: zonedTimeToUtc(nextStr, '00:00', timeZone) };
}
