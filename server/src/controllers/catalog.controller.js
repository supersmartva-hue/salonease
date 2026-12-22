import { prisma } from '../config/prisma.js';
import { notFound } from '../utils/errors.js';
import { publicService, publicEmployee } from '../utils/serializers.js';

export async function listServices(_req, res) {
  const services = await prisma.service.findMany({
    where: { isActive: true },
    orderBy: [{ category: 'asc' }, { price: 'asc' }],
  });
  res.json({ data: services.map(publicService) });
}

export async function createService(req, res) {
  const service = await prisma.service.create({ data: req.body });
  res.status(201).json({ data: publicService(service) });
}

export async function updateService(req, res) {
  const service = await prisma.service.update({ where: { id: req.params.id }, data: req.body });
  res.json({ data: publicService(service) });
}

export async function listEmployees(req, res) {
  const { serviceId } = req.query;
  const employees = await prisma.employee.findMany({
    where: {
      isActive: true,
      ...(serviceId ? { services: { some: { serviceId } } } : {}),
    },
    include: { services: { include: { service: true } } },
    orderBy: { displayName: 'asc' },
  });
  res.json({ data: employees.map(publicEmployee) });
}

export async function createEmployee(req, res) {
  const employee = await prisma.employee.create({ data: req.body });
  res.status(201).json({ data: publicEmployee(employee) });
}

export async function updateEmployee(req, res) {
  const employee = await prisma.employee.update({ where: { id: req.params.id }, data: req.body });
  res.json({ data: publicEmployee(employee) });
}

async function requireEmployee(id) {
  const employee = await prisma.employee.findUnique({ where: { id } });
  if (!employee) throw notFound('Employee not found.');
  return employee;
}

export async function setEmployeeServices(req, res) {
  const employee = await requireEmployee(req.params.id);
  const { serviceIds } = req.body;
  await prisma.$transaction([
    prisma.employeeService.deleteMany({ where: { employeeId: employee.id } }),
    ...serviceIds.map((serviceId) =>
      prisma.employeeService.create({ data: { employeeId: employee.id, serviceId } })),
  ]);
  const updated = await prisma.employee.findUnique({
    where: { id: employee.id },
    include: { services: { include: { service: true } } },
  });
  res.json({ data: publicEmployee(updated) });
}

export async function setWorkingHours(req, res) {
  const employee = await requireEmployee(req.params.id);
  const { workingHours } = req.body;
  await prisma.$transaction([
    prisma.workingHour.deleteMany({ where: { employeeId: employee.id } }),
    ...workingHours.map((wh) =>
      prisma.workingHour.create({ data: { employeeId: employee.id, ...wh } })),
  ]);
  const rows = await prisma.workingHour.findMany({
    where: { employeeId: employee.id },
    orderBy: [{ weekday: 'asc' }, { startTime: 'asc' }],
  });
  res.json({ data: rows });
}

export async function addTimeOff(req, res) {
  const employee = await requireEmployee(req.params.id);
  const row = await prisma.employeeTimeOff.create({
    data: {
      employeeId: employee.id,
      startsAt: new Date(req.body.startsAt),
      endsAt: new Date(req.body.endsAt),
      reason: req.body.reason || null,
    },
  });
  res.status(201).json({ data: row });
}

export async function addBlockedPeriod(req, res) {
  const row = await prisma.salonBlockedPeriod.create({
    data: {
      startsAt: new Date(req.body.startsAt),
      endsAt: new Date(req.body.endsAt),
      reason: req.body.reason || null,
    },
  });
  res.status(201).json({ data: row });
}
