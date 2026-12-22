// SalonEase seed — safe to run again and again (upserts, no duplicates).
// Data matches client/src/data/salon.js exactly (9 services, 4 stylists).
// Run: npm run db:seed
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const SERVICES = [
  { name: 'Signature Haircut', category: 'Hair', price: 2500, durationMinutes: 60, description: 'Consultation, precision cut, wash and a soft blow-dry finish.', imageUrl: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=900&auto=format&fit=crop' },
  { name: 'Balayage & Colour', category: 'Hair', price: 12000, durationMinutes: 150, description: 'Hand-painted colour with gloss treatment and styling.', imageUrl: 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=900&auto=format&fit=crop' },
  { name: 'Keratin Smooth', category: 'Hair', price: 15000, durationMinutes: 180, description: 'Frizz-free, glass-like shine that lasts for months.', imageUrl: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?q=80&w=900&auto=format&fit=crop' },
  { name: 'Glow Facial', category: 'Skin', price: 4500, durationMinutes: 75, description: 'Deep cleanse, gentle exfoliation and a radiance mask.', imageUrl: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?q=80&w=900&auto=format&fit=crop' },
  { name: 'HydraFacial', category: 'Skin', price: 9000, durationMinutes: 60, description: 'Medical-grade hydration for instant, lit-from-within skin.', imageUrl: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=900&auto=format&fit=crop' },
  { name: 'Bridal Makeup', category: 'Makeup', price: 35000, durationMinutes: 180, description: 'HD bridal look, hairstyling, lashes and draping included.', imageUrl: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?q=80&w=900&auto=format&fit=crop' },
  { name: 'Party Makeup', category: 'Makeup', price: 8000, durationMinutes: 90, description: 'Soft glam or full glam — camera-ready, all evening.', imageUrl: 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=900&auto=format&fit=crop' },
  { name: 'Gel Manicure', category: 'Nails', price: 3000, durationMinutes: 60, description: 'Shaping, cuticle care and long-wear gel colour.', imageUrl: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=900&auto=format&fit=crop' },
  { name: 'Spa Pedicure', category: 'Nails', price: 3500, durationMinutes: 75, description: 'Soak, scrub, massage and polish — pure relaxation.', imageUrl: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?q=80&w=900&auto=format&fit=crop' },
];

// cats = which service categories each stylist can perform (same as the UI).
const STYLISTS = [
  { displayName: 'Mina Ahmed', title: 'Creative Director · Hair', rating: 5.0, bio: '12 years crafting cuts and colour that grow out beautifully.', imageUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=800&auto=format&fit=crop', cats: ['Hair'] },
  { displayName: 'Noor Fatima', title: 'Makeup Artist', rating: 4.9, bio: 'Bridal specialist known for soft, timeless glam.', imageUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=800&auto=format&fit=crop', cats: ['Makeup', 'Skin'] },
  { displayName: 'Sara Iqbal', title: 'Skin Therapist', rating: 4.9, bio: 'Facials and HydraFacial expert with a gentle touch.', imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=800&auto=format&fit=crop', cats: ['Skin', 'Nails'] },
  { displayName: 'Hira Shahid', title: 'Nail Artist', rating: 5.0, bio: 'Minimal art, perfect gel, and pedicures worth travelling for.', imageUrl: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=800&auto=format&fit=crop', cats: ['Nails', 'Hair'] },
];

async function main() {
  // 1) Salon settings (single row)
  const settingsData = {
    salonName: 'SalonEase',
    address: 'Gulberg III, Lahore',
    timezone: 'Asia/Karachi',
    slotIntervalMinutes: 30, // matches the UI time grid
    cancellationCutoffHours: 4,
  };
  const existingSettings = await prisma.salonSettings.findFirst();
  if (existingSettings) {
    await prisma.salonSettings.update({ where: { id: existingSettings.id }, data: settingsData });
  } else {
    await prisma.salonSettings.create({ data: settingsData });
  }

  // 2) Services (upsert by unique name)
  const servicesByName = {};
  for (const s of SERVICES) {
    servicesByName[s.name] = await prisma.service.upsert({
      where: { name: s.name },
      update: { ...s, isActive: true },
      create: { ...s, bufferMinutes: 0, isActive: true },
    });
  }

  // 3) Stylists + their services + working hours (Mon–Sat 10:00–20:00, Sun closed)
  for (const st of STYLISTS) {
    const { cats, ...data } = st;
    const employee = await prisma.employee.upsert({
      where: { displayName: st.displayName },
      update: { ...data, isActive: true },
      create: { ...data, isActive: true },
    });

    const serviceIds = SERVICES
      .filter((s) => cats.includes(s.category))
      .map((s) => servicesByName[s.name].id);
    await prisma.employeeService.deleteMany({ where: { employeeId: employee.id } });
    await prisma.employeeService.createMany({
      data: serviceIds.map((serviceId) => ({ employeeId: employee.id, serviceId })),
    });

    await prisma.workingHour.deleteMany({ where: { employeeId: employee.id } });
    await prisma.workingHour.createMany({
      data: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
        employeeId: employee.id,
        weekday,
        startTime: '10:00',
        endTime: '20:00',
        isClosed: weekday === 0, // Sunday closed
      })),
    });
  }

  // 4) Admin / owner — created only here, never via public signup.
  //    Re-running the seed resets the admin password to ADMIN_PASSWORD.
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@salonease.local').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'change-me-admin';
  const adminName = process.env.ADMIN_NAME || 'Salon Owner';
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: adminName, role: 'ADMIN', passwordHash: await bcrypt.hash(adminPassword, 10) },
    create: {
      name: adminName, email: adminEmail, role: 'ADMIN',
      passwordHash: await bcrypt.hash(adminPassword, 10),
    },
  });

  console.log('Seed complete: settings, 9 services, 4 stylists, working hours, admin.');
  console.log(`Admin login: ${adminEmail} (password from ADMIN_PASSWORD in .env)`);
}

main()
  .catch((err) => { console.error(err); process.exit(1); })
  .finally(() => prisma.$disconnect());
