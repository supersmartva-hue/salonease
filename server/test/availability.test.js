import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeEmployeeSlots, groupSlotsByTime, isSlotFree, overlaps,
} from '../src/services/availability.service.js';
import { generateBookingCode } from '../src/utils/bookingCode.js';
import { zonedTimeToUtc, formatTimeInTz } from '../src/utils/time.js';

const TZ = 'Asia/Karachi';
// A future Monday, so "past time" rejection never interferes.
const MONDAY = '2027-01-04'; // 2027-01-04 is a Monday
const SUNDAY = '2027-01-03';
const NOW = new Date('2026-12-22T00:00:00Z');
const open = [{ startTime: '10:00', endTime: '20:00', isClosed: false }];
const base = {
  date: MONDAY, timeZone: TZ, workingHours: open,
  durationMinutes: 60, slotIntervalMinutes: 30, busy: [], now: NOW,
};
const times = (slots) => slots.map((s) => s.time);

test('timezone: 10:00 in Karachi is 05:00 UTC', () => {
  const utc = zonedTimeToUtc(MONDAY, '10:00', TZ);
  assert.equal(utc.toISOString(), '2027-01-04T05:00:00.000Z');
  assert.equal(formatTimeInTz(utc, TZ), '10:00');
});

test('closed Sunday / no working hours gives no slots', () => {
  assert.deepEqual(computeEmployeeSlots({ ...base, date: SUNDAY, workingHours: [{ startTime: '10:00', endTime: '20:00', isClosed: true }] }), []);
  assert.deepEqual(computeEmployeeSlots({ ...base, workingHours: [] }), []);
});

test('slots run 10:00–19:00 for a 60-minute service (must fit before 20:00 close)', () => {
  const slots = times(computeEmployeeSlots(base));
  assert.equal(slots[0], '10:00');
  assert.equal(slots.at(-1), '19:00');
  assert.equal(slots.length, 19); // every 30 min
});

test('long service: 180 minutes last start is 17:00', () => {
  const slots = times(computeEmployeeSlots({ ...base, durationMinutes: 180 }));
  assert.equal(slots.at(-1), '17:00');
});

test('buffer pushes last start earlier and blocks the next slot', () => {
  const slots = times(computeEmployeeSlots({ ...base, durationMinutes: 60, bufferMinutes: 30 }));
  assert.equal(slots.at(-1), '18:30'); // 18:30 + 60 + 30 buffer = 20:00
});

test('existing appointment removes overlapping starts', () => {
  const busy = [{ startAt: zonedTimeToUtc(MONDAY, '12:00', TZ), endAt: zonedTimeToUtc(MONDAY, '13:00', TZ) }];
  const slots = times(computeEmployeeSlots({ ...base, busy }));
  assert.ok(!slots.includes('11:30')); // would run into 12:00
  assert.ok(!slots.includes('12:00'));
  assert.ok(!slots.includes('12:30'));
  assert.ok(slots.includes('11:00')); // ends exactly 12:00 — allowed
  assert.ok(slots.includes('13:00')); // starts exactly at end — allowed
});

test('time off / salon closure removes its whole interval', () => {
  const busy = [{ startAt: zonedTimeToUtc(MONDAY, '10:00', TZ), endAt: zonedTimeToUtc(MONDAY, '14:00', TZ) }];
  const slots = times(computeEmployeeSlots({ ...base, busy }));
  assert.equal(slots[0], '14:00');
});

test('past times are rejected', () => {
  const slots = computeEmployeeSlots({ ...base, now: zonedTimeToUtc(MONDAY, '15:15', TZ) });
  assert.equal(times(slots)[0], '15:30');
});

test('split shift (lunch break) is respected', () => {
  const workingHours = [
    { startTime: '10:00', endTime: '13:00', isClosed: false },
    { startTime: '15:00', endTime: '20:00', isClosed: false },
  ];
  const slots = times(computeEmployeeSlots({ ...base, workingHours }));
  assert.ok(slots.includes('12:00'));
  assert.ok(!slots.includes('12:30')); // 60 min would cross the break
  assert.ok(!slots.includes('13:00'));
  assert.ok(slots.includes('15:00'));
});

test('any-available grouping merges employees by time', () => {
  const a = computeEmployeeSlots(base);
  const busy = [{ startAt: zonedTimeToUtc(MONDAY, '10:00', TZ), endAt: zonedTimeToUtc(MONDAY, '11:00', TZ) }];
  const b = computeEmployeeSlots({ ...base, busy });
  const grouped = groupSlotsByTime([
    { employeeId: 'emp-a', slots: a },
    { employeeId: 'emp-b', slots: b },
  ]);
  const ten = grouped.find((g) => g.time === '10:00');
  assert.deepEqual(ten.employeeIds, ['emp-a']); // emp-b busy at 10:00
  const eleven = grouped.find((g) => g.time === '11:00');
  assert.deepEqual(eleven.employeeIds.sort(), ['emp-a', 'emp-b']);
  assert.equal(ten.startAt, '2027-01-04T05:00:00.000Z');
});

test('isSlotFree: exact recheck used at booking time', () => {
  const busy = [{ startAt: zonedTimeToUtc(MONDAY, '12:00', TZ), endAt: zonedTimeToUtc(MONDAY, '13:00', TZ) }];
  const check = (time) => isSlotFree({
    date: MONDAY, timeZone: TZ, workingHours: open, durationMinutes: 60,
    busy, startAt: zonedTimeToUtc(MONDAY, time, TZ), now: NOW,
  });
  assert.equal(check('11:00'), true);  // ends when next begins
  assert.equal(check('11:30'), false); // overlaps
  assert.equal(check('13:00'), true);
  assert.equal(check('19:30'), false); // would end after close
  assert.equal(check('09:30'), false); // before opening
});

test('overlaps: touching ranges do not overlap', () => {
  const t = (h) => new Date(Date.UTC(2027, 0, 4, h));
  assert.equal(overlaps(t(10), t(11), t(11), t(12)), false);
  assert.equal(overlaps(t(10), t(11), t(10), t(11)), true);
});

test('booking code format SE-XXXXXX', () => {
  for (let i = 0; i < 200; i++) {
    assert.match(generateBookingCode(), /^SE-[A-HJ-KM-NP-Z2-9]{6}$/);
  }
});
