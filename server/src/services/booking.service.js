// Booking creation with server-side recheck (project plan §4, §6, §7).
// Automatic confirmation — but only after availability is rechecked inside
// a transaction. The PostgreSQL exclusion constraint is the final guard;
// its error is translated to HTTP 409 SLOT_UNAVAILABLE.
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { ApiError, conflict, notFound, unprocessable } from '../utils/errors.js';
import { generateBookingCode } from '../utils/bookingCode.js';
import { addMinutes, dateStringInTz, zonedTimeToUtc } from '../utils/time.js';
import { getSettings, loadDayContext, isSlotFree } from './availability.service.js';

export const slotUnavailable = () =>
  conflict('SLOT_UNAVAILABLE', 'This time was just booked. Please choose another slot.');

function isExclusionViolation(err) {
  const text = `${err?.message || ''} ${err?.meta?.message || ''} ${err?.code || ''}`;
  return text.includes('no_overlapping_active_employee_appointments') || text.includes('23P01');
}
const isUniqueViolation = (err) => err?.code === 'P2002';

// Guest booking: the UI collects name + phone, no login. We find-or-create
// a CUSTOMER user so every appointment has a real customer record:
// by email if one is given, otherwise by a phone-derived internal email.
async function resolveCustomer(tx, input, authUser) {
  if (authUser) return authUser;
  const email = input.customerEmail?.trim().toLowerCase();
  if (email) {
    const existing = await tx.user.findUnique({ where: { email } });
    if (existing && existing.role === 'CUSTOMER') {
      if (!existing.phone && input.customerPhone) {
        return tx.user.update({ where: { id: existing.id }, data: { phone: input.customerPhone } });
      }
      return existing;
    }
    if (!existing) {
      return tx.user.create({
        data: {
          name: input.customerName, email, phone: input.customerPhone || null,
          passwordHash: await bcrypt.hash(randomBytes(32).toString('hex'), 10),
          role: 'CUSTOMER',
        },
      });
    }
    // Email belongs to the admin — never attach a guest booking to it;
    // fall through to the phone-derived guest identity below.
  }
  const digits = (input.customerPhone || '').replace(/\D/g, '');
  const guestEmail = `guest-${digits}@guest.salonease.local`;
  const existing = await tx.user.findUnique({ where: { email: guestEmail } });
  if (existing) return existing;
  return tx.user.create({
    data: {
      name: input.customerName, email: guestEmail, phone: input.customerPhone || null,
      passwordHash: await bcrypt.hash(randomBytes(32).toString('hex'), 10),
      role: 'CUSTOMER',
    },
  });
}

/**
 * input: {serviceId, employeeId?, startAt? | date+time, customerName,
 *         customerPhone, customerEmail?, notes?}
 * authUser: logged-in user or null (guest).
 */
export async function createBooking(db, input, authUser = null, now = new Date()) {
  const settings = await getSettings(db);
  const tz = settings.timezone;

  let startAt = null;
  if (input.startAt) startAt = new Date(input.startAt);
  else if (input.date && input.time) startAt = zonedTimeToUtc(input.date, input.time, tz);
  if (!startAt || Number.isNaN(startAt.getTime())) {
    throw unprocessable('INVALID_TIME', 'Please choose a valid date and time.');
  }
  if (startAt < now) throw unprocessable('TIME_IN_PAST', 'That time has already passed. Please choose a future slot.');
  const date = dateStringInTz(startAt, tz);

  const service = await db.service.findFirst({ where: { id: input.serviceId, isActive: true } });
  if (!service) throw notFound('This service is not available.');

  const assignments = await db.employeeService.findMany({
    where: {
      serviceId: service.id,
      employee: { isActive: true, ...(input.employeeId ? { id: input.employeeId } : {}) },
    },
    include: { employee: true },
    orderBy: { employee: { displayName: 'asc' } },
  });
  if (!assignments.length) {
    throw unprocessable('NO_EMPLOYEE', input.employeeId
      ? 'That stylist does not offer this service.'
      : 'No stylist offers this service yet.');
  }
  const employees = assignments.map((a) => a.employee);
  const endAt = addMinutes(startAt, service.durationMinutes + service.bufferMinutes);

  // Retry only on booking-code collision; a taken slot is a real 409.
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      return await db.$transaction(async (tx) => {
        // Recheck inside the transaction — never trust the browser list.
        const ctx = await loadDayContext(tx, { date, timeZone: tz, employeeIds: employees.map((e) => e.id) });
        const free = employees.find((employee) => isSlotFree({
          date, timeZone: tz,
          workingHours: ctx.get(employee.id)?.workingHours || [],
          busy: ctx.get(employee.id)?.busy || [],
          durationMinutes: service.durationMinutes,
          bufferMinutes: service.bufferMinutes,
          startAt, now,
        }));
        if (!free) throw slotUnavailable();

        const customer = await resolveCustomer(tx, input, authUser);
        return tx.appointment.create({
          data: {
            bookingCode: generateBookingCode(),
            customerId: customer.id,
            employeeId: free.id,
            serviceId: service.id,
            startAt, endAt,
            priceAtBooking: service.price,
            durationMinutesAtBooking: service.durationMinutes,
            status: 'CONFIRMED',
            customerNotes: input.notes || null,
          },
          include: { customer: true, employee: true, service: true },
        });
      });
    } catch (err) {
      if (err instanceof ApiError) throw err;
      if (isExclusionViolation(err)) throw slotUnavailable();
      if (isUniqueViolation(err) && attempt < 4) continue;
      throw err;
    }
  }
  throw slotUnavailable();
}
