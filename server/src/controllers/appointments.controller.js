import { prisma } from '../config/prisma.js';
import { badRequest, forbidden, notFound, unprocessable } from '../utils/errors.js';
import { publicAppointment } from '../utils/serializers.js';
import { addMinutes, dateStringInTz, dayBoundsUtc } from '../utils/time.js';
import { getAvailability, getSettings } from '../services/availability.service.js';
import { createBooking } from '../services/booking.service.js';
import { sendBookingConfirmation } from '../services/email.service.js';

const INCLUDE = { customer: true, employee: true, service: true };

export async function availability(req, res) {
  const result = await getAvailability(prisma, req.query);
  if (!result) throw notFound('This service is not available.');
  res.json({ data: result });
}

export async function createAppointment(req, res) {
  const input = { ...req.body };
  if (!req.user) {
    // Guest booking needs a name + phone so the salon can reach the customer.
    if (!input.customerName || !input.customerPhone) {
      throw badRequest('Please enter your name and phone number.');
    }
  } else {
    input.customerName = input.customerName || req.user.name;
    input.customerPhone = input.customerPhone || req.user.phone;
  }
  const appointment = await createBooking(prisma, input, req.user || null);
  const emailTo = input.customerEmail || req.user?.email;
  const email = await sendBookingConfirmation({
    to: emailTo,
    name: appointment.customer?.name || input.customerName || 'Guest',
    bookingCode: appointment.bookingCode,
    serviceName: appointment.service?.name || 'Your service',
    stylistName: appointment.employee?.displayName || 'our stylist',
    startAt: appointment.startAt,
    price: appointment.priceAtBooking,
  });
  res.status(201).json({ data: { ...publicAppointment(appointment), emailSent: email.sent } });
}

export async function myAppointments(req, res) {
  const rows = await prisma.appointment.findMany({
    where: { customerId: req.user.id },
    include: INCLUDE,
    orderBy: { startAt: 'desc' },
  });
  res.json({ data: rows.map(publicAppointment) });
}

export async function cancelAppointment(req, res) {
  const appointment = await prisma.appointment.findUnique({ where: { id: req.params.id } });
  if (!appointment) throw notFound('Appointment not found.');
  const isOwner = appointment.customerId === req.user.id;
  const isAdmin = req.user.role === 'ADMIN';
  if (!isOwner && !isAdmin) throw forbidden('You can only cancel your own booking.');
  if (appointment.status === 'CANCELLED') {
    const row = await prisma.appointment.findUnique({ where: { id: appointment.id }, include: INCLUDE });
    return res.json({ data: publicAppointment(row) });
  }
  if (appointment.status !== 'CONFIRMED') {
    throw unprocessable('NOT_CANCELLABLE', 'This appointment can no longer be cancelled.');
  }
  if (!isAdmin) {
    const settings = await getSettings(prisma);
    const cutoff = addMinutes(appointment.startAt, -settings.cancellationCutoffHours * 60);
    if (new Date() > cutoff) {
      throw unprocessable(
        'CANCELLATION_CUTOFF',
        `Free cancellation ends ${settings.cancellationCutoffHours} hours before your appointment. Please call the salon.`,
      );
    }
  }
  const updated = await prisma.appointment.update({
    where: { id: appointment.id },
    data: { status: 'CANCELLED', cancelledAt: new Date() },
    include: INCLUDE,
  });
  res.json({ data: publicAppointment(updated) });
}

export async function adminAppointments(req, res) {
  const { date, employeeId, serviceId, status } = req.query;
  const settings = await getSettings(prisma);
  let dateFilter = {};
  if (date) {
    const { start, end } = dayBoundsUtc(date, settings.timezone);
    dateFilter = { startAt: { gte: start, lt: end } };
  }
  const rows = await prisma.appointment.findMany({
    where: {
      ...dateFilter,
      ...(employeeId ? { employeeId } : {}),
      ...(serviceId ? { serviceId } : {}),
      ...(status ? { status } : {}),
    },
    include: INCLUDE,
    orderBy: { startAt: 'asc' },
  });
  res.json({ data: rows.map(publicAppointment) });
}

async function todayRows() {
  const settings = await getSettings(prisma);
  const today = dateStringInTz(new Date(), settings.timezone);
  const { start, end } = dayBoundsUtc(today, settings.timezone);
  const rows = await prisma.appointment.findMany({
    where: { startAt: { gte: start, lt: end } },
    include: INCLUDE,
    orderBy: { startAt: 'asc' },
  });
  return { settings, today, rows };
}

export async function adminToday(_req, res) {
  const { rows } = await todayRows();
  res.json({ data: rows.map(publicAppointment) });
}

export async function adminSetStatus(req, res) {
  const { status } = req.body;
  const updated = await prisma.appointment.update({
    where: { id: req.params.id },
    data: {
      status,
      cancelledAt: status === 'CANCELLED' ? new Date() : null,
    },
    include: INCLUDE,
  });
  res.json({ data: publicAppointment(updated) });
}

export async function adminDashboard(_req, res) {
  const { today, rows } = await todayRows();
  const [activeEmployees, upcoming] = await Promise.all([
    prisma.employee.count({ where: { isActive: true } }),
    prisma.appointment.count({ where: { status: 'CONFIRMED', startAt: { gte: new Date() } } }),
  ]);
  const confirmed = rows.filter((r) => r.status === 'CONFIRMED');
  res.json({
    data: {
      date: today,
      appointmentsToday: rows.length,
      confirmedToday: confirmed.length,
      cancelledToday: rows.filter((r) => r.status === 'CANCELLED').length,
      completedToday: rows.filter((r) => r.status === 'COMPLETED').length,
      activeEmployees,
      expectedRevenueToday: confirmed.reduce((sum, r) => sum + Number(r.priceAtBooking), 0),
      upcomingConfirmed: upcoming,
      appointments: rows.map(publicAppointment),
    },
  });
}
