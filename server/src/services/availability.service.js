// Automatic slot generation (project plan §7).
// Pure functions first (unit-tested, no database), then a DB loader.
import {
  addMinutes, parseDateString, parseTimeString, minutesToTime,
  zonedTimeToUtc, formatTimeInTz, dayBoundsUtc,
} from '../utils/time.js';

// [aStart,aEnd) overlaps [bStart,bEnd). Touching ends do NOT overlap,
// so one appointment may end exactly when the next begins.
export const overlaps = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && bStart < aEnd;

/**
 * Free start times for ONE employee on ONE salon-local date.
 * workingHours: [{startTime:'10:00', endTime:'20:00', isClosed}] for that weekday
 * busy: [{startAt:Date, endAt:Date}] — appointments, time off, salon closures
 * Returns [{time:'10:00', startAt:Date, endAt:Date}] sorted by time.
 * endAt = start + duration + buffer (the employee is busy until endAt).
 */
export function computeEmployeeSlots({
  date, timeZone = 'Asia/Karachi', workingHours = [],
  durationMinutes, bufferMinutes = 0, slotIntervalMinutes = 30,
  busy = [], now = new Date(),
}) {
  const parsed = parseDateString(date);
  if (!parsed || !durationMinutes || durationMinutes <= 0) return [];
  const total = durationMinutes + bufferMinutes;
  const slots = [];
  const seen = new Set();

  for (const wh of workingHours) {
    if (wh.isClosed) continue;
    const open = parseTimeString(wh.startTime);
    const close = parseTimeString(wh.endTime);
    if (!open || !close || close.minutes <= open.minutes) continue;
    for (let m = open.minutes; m + total <= close.minutes; m += slotIntervalMinutes) {
      const time = minutesToTime(m);
      if (seen.has(time)) continue;
      const startAt = zonedTimeToUtc(date, time, timeZone);
      const endAt = addMinutes(startAt, total);
      if (startAt < now) continue; // no booking in the past
      if (busy.some((b) => overlaps(startAt, endAt, b.startAt, b.endAt))) continue;
      seen.add(time);
      slots.push({ time, startAt, endAt });
    }
  }
  return slots.sort((a, b) => a.startAt - b.startAt);
}

// Is one exact start time free for an employee? (booking recheck)
export function isSlotFree({ date, timeZone, workingHours, durationMinutes, bufferMinutes = 0, busy = [], startAt, now = new Date() }) {
  if (startAt < now) return false;
  const endAt = addMinutes(startAt, durationMinutes + bufferMinutes);
  const insideShift = workingHours.some((wh) => {
    if (wh.isClosed) return false;
    const open = zonedTimeToUtc(date, wh.startTime, timeZone);
    const close = zonedTimeToUtc(date, wh.endTime, timeZone);
    return open && close && startAt >= open && endAt <= close;
  });
  if (!insideShift) return false;
  return !busy.some((b) => overlaps(startAt, endAt, b.startAt, b.endAt));
}

// Group per-employee slots by time for "Any available":
// [{time, startAt(ISO), employeeIds:[...]}]
export function groupSlotsByTime(employeeSlots) {
  const byTime = new Map();
  for (const { employeeId, slots } of employeeSlots) {
    for (const s of slots) {
      if (!byTime.has(s.time)) byTime.set(s.time, { time: s.time, startAt: s.startAt.toISOString(), employeeIds: [] });
      byTime.get(s.time).employeeIds.push(employeeId);
    }
  }
  return [...byTime.values()].sort((a, b) => a.time.localeCompare(b.time));
}

export async function getSettings(db) {
  const settings = await db.salonSettings.findFirst();
  return settings || {
    salonName: 'SalonEase', timezone: 'Asia/Karachi',
    slotIntervalMinutes: 30, cancellationCutoffHours: 4,
  };
}

// Load everything needed to judge one date, for the given employees.
export async function loadDayContext(db, { date, timeZone, employeeIds }) {
  const { weekday } = parseDateString(date);
  const { start: dayStart, end: dayEnd } = dayBoundsUtc(date, timeZone);
  const [workingHours, timeOff, blocked, appointments] = await Promise.all([
    db.workingHour.findMany({ where: { employeeId: { in: employeeIds }, weekday } }),
    db.employeeTimeOff.findMany({
      where: { employeeId: { in: employeeIds }, startsAt: { lt: dayEnd }, endsAt: { gt: dayStart } },
    }),
    db.salonBlockedPeriod.findMany({ where: { startsAt: { lt: dayEnd }, endsAt: { gt: dayStart } } }),
    db.appointment.findMany({
      where: {
        employeeId: { in: employeeIds }, status: 'CONFIRMED',
        startAt: { lt: dayEnd }, endAt: { gt: dayStart },
      },
      select: { employeeId: true, startAt: true, endAt: true },
    }),
  ]);
  const salonBusy = blocked.map((b) => ({ startAt: b.startsAt, endAt: b.endsAt }));
  const byEmployee = new Map(employeeIds.map((id) => [id, { workingHours: [], busy: [...salonBusy] }]));
  for (const wh of workingHours) byEmployee.get(wh.employeeId)?.workingHours.push(wh);
  for (const t of timeOff) byEmployee.get(t.employeeId)?.busy.push({ startAt: t.startsAt, endAt: t.endsAt });
  for (const a of appointments) byEmployee.get(a.employeeId)?.busy.push({ startAt: a.startAt, endAt: a.endAt });
  return byEmployee;
}

// Full availability for a service + date (+ optional employee).
export async function getAvailability(db, { serviceId, date, employeeId, now = new Date() }) {
  const settings = await getSettings(db);
  const service = await db.service.findFirst({ where: { id: serviceId, isActive: true } });
  if (!service) return null;
  const assignments = await db.employeeService.findMany({
    where: { serviceId, employee: { isActive: true, ...(employeeId ? { id: employeeId } : {}) } },
    include: { employee: true },
  });
  const employees = assignments.map((a) => a.employee);
  const ctx = await loadDayContext(db, {
    date, timeZone: settings.timezone, employeeIds: employees.map((e) => e.id),
  });
  const perEmployee = employees.map((employee) => ({
    employeeId: employee.id,
    employeeName: employee.displayName,
    slots: computeEmployeeSlots({
      date, timeZone: settings.timezone,
      workingHours: ctx.get(employee.id)?.workingHours || [],
      busy: ctx.get(employee.id)?.busy || [],
      durationMinutes: service.durationMinutes,
      bufferMinutes: service.bufferMinutes,
      slotIntervalMinutes: settings.slotIntervalMinutes,
      now,
    }),
  }));
  return {
    date,
    serviceId,
    timezone: settings.timezone,
    slots: groupSlotsByTime(perEmployee),
    employees: perEmployee.map((e) => ({
      employeeId: e.employeeId,
      employeeName: e.employeeName,
      slots: e.slots.map((s) => ({ time: s.time, startAt: s.startAt.toISOString() })),
    })),
  };
}

export { formatTimeInTz };
