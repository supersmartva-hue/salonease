import { Router } from 'express';
import { asyncHandler } from '../middleware/error.js';
import { validate } from '../middleware/validate.js';
import { optionalAuth, requireAuth, requireAdmin } from '../middleware/auth.js';
import * as schemas from '../validators/schemas.js';
import * as auth from '../controllers/auth.controller.js';
import * as catalog from '../controllers/catalog.controller.js';
import * as appts from '../controllers/appointments.controller.js';

const router = Router();
const admin = [requireAuth, requireAdmin];

// Auth (plan §8) — register always creates a CUSTOMER.
router.post('/auth/register', validate(schemas.registerSchema), asyncHandler(auth.register));
router.post('/auth/login', validate(schemas.loginSchema), asyncHandler(auth.login));
router.post('/auth/logout', requireAuth, asyncHandler(auth.logout));

// Public catalogue
router.get('/services', asyncHandler(catalog.listServices));
router.get('/employees', asyncHandler(catalog.listEmployees));
router.get('/availability', validate(schemas.availabilityQuerySchema, 'query'), asyncHandler(appts.availability));

// Appointments — create works for guests (name+phone) and logged-in users.
router.post('/appointments', optionalAuth, validate(schemas.createAppointmentSchema), asyncHandler(appts.createAppointment));
router.get('/appointments/my', requireAuth, asyncHandler(appts.myAppointments));
router.patch('/appointments/:id/cancel', requireAuth, asyncHandler(appts.cancelAppointment));

// Admin / owner
router.post('/admin/services', ...admin, validate(schemas.serviceSchema), asyncHandler(catalog.createService));
router.patch('/admin/services/:id', ...admin, validate(schemas.servicePatchSchema), asyncHandler(catalog.updateService));
router.post('/admin/employees', ...admin, validate(schemas.employeeSchema), asyncHandler(catalog.createEmployee));
router.patch('/admin/employees/:id', ...admin, validate(schemas.employeePatchSchema), asyncHandler(catalog.updateEmployee));
router.put('/admin/employees/:id/services', ...admin, validate(schemas.employeeServicesSchema), asyncHandler(catalog.setEmployeeServices));
router.put('/admin/employees/:id/working-hours', ...admin, validate(schemas.workingHoursSchema), asyncHandler(catalog.setWorkingHours));
router.post('/admin/employees/:id/time-off', ...admin, validate(schemas.timeOffSchema), asyncHandler(catalog.addTimeOff));
router.post('/admin/blocked-periods', ...admin, validate(schemas.blockedPeriodSchema), asyncHandler(catalog.addBlockedPeriod));
router.get('/admin/appointments', ...admin, validate(schemas.adminAppointmentsQuerySchema, 'query'), asyncHandler(appts.adminAppointments));
router.get('/admin/appointments/today', ...admin, asyncHandler(appts.adminToday));
router.patch('/admin/appointments/:id/status', ...admin, validate(schemas.statusSchema), asyncHandler(appts.adminSetStatus));
router.get('/admin/dashboard', ...admin, asyncHandler(appts.adminDashboard));

export default router;
