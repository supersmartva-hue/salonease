import { z } from 'zod';

const uuid = z.string().uuid('Invalid id.');
const time = z.string().regex(/^\d{1,2}:\d{2}$/, 'Time must look like 10:00.');
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must look like 2026-12-23.');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.'),
  email: z.string().trim().toLowerCase().email('Please enter a valid email.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  phone: z.string().trim().min(7).max(30).optional(),
  // role is deliberately NOT accepted — public signup is always CUSTOMER.
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email.'),
  password: z.string().min(1, 'Please enter your password.'),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(2),
  description: z.string().trim().max(1000).optional().nullable(),
  category: z.string().trim().max(60).optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
  price: z.coerce.number().nonnegative(),
  durationMinutes: z.coerce.number().int().positive().max(600),
  bufferMinutes: z.coerce.number().int().nonnegative().max(240).optional(),
  isActive: z.boolean().optional(),
});
export const servicePatchSchema = serviceSchema.partial();

export const employeeSchema = z.object({
  displayName: z.string().trim().min(2),
  title: z.string().trim().max(120).optional().nullable(),
  rating: z.coerce.number().min(0).max(5).optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
  phone: z.string().trim().max(30).optional().nullable(),
  bio: z.string().trim().max(1000).optional().nullable(),
  isActive: z.boolean().optional(),
});
export const employeePatchSchema = employeeSchema.partial();

export const employeeServicesSchema = z.object({
  serviceIds: z.array(uuid),
});

export const workingHoursSchema = z.object({
  workingHours: z.array(z.object({
    weekday: z.coerce.number().int().min(0).max(6),
    startTime: time,
    endTime: time,
    isClosed: z.boolean().optional().default(false),
  })).min(1),
});

const intervalSchema = z.object({
  startsAt: z.string().datetime({ offset: true }),
  endsAt: z.string().datetime({ offset: true }),
  reason: z.string().trim().max(300).optional().nullable(),
}).refine((v) => new Date(v.endsAt) > new Date(v.startsAt), {
  message: 'End time must be after start time.',
});
export const timeOffSchema = intervalSchema;
export const blockedPeriodSchema = intervalSchema;

export const availabilityQuerySchema = z.object({
  serviceId: uuid,
  date,
  employeeId: uuid.optional(),
});

export const createAppointmentSchema = z.object({
  serviceId: uuid,
  employeeId: uuid.optional().nullable(),
  startAt: z.string().datetime({ offset: true }).optional(),
  date: date.optional(),
  time: time.optional(),
  customerName: z.string().trim().min(2, 'Please enter your full name.').optional(),
  customerPhone: z.string().trim().min(7, 'Please enter a valid phone number.').max(30).optional(),
  customerEmail: z.string().trim().toLowerCase().email().optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
}).refine((v) => v.startAt || (v.date && v.time), {
  message: 'Please choose a date and time.',
});

export const statusSchema = z.object({
  status: z.enum(['CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW']),
});

export const adminAppointmentsQuerySchema = z.object({
  date: date.optional(),
  employeeId: uuid.optional(),
  serviceId: uuid.optional(),
  status: z.enum(['CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW']).optional(),
});
