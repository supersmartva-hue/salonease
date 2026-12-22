// Shape database rows for the API. passwordHash is NEVER returned.
export const publicUser = (u) => u && ({
  id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role,
  createdAt: u.createdAt, updatedAt: u.updatedAt,
});

export const publicService = (s) => s && ({
  id: s.id, name: s.name, description: s.description,
  category: s.category, imageUrl: s.imageUrl,
  price: Number(s.price), durationMinutes: s.durationMinutes,
  bufferMinutes: s.bufferMinutes, isActive: s.isActive,
});

export const publicEmployee = (e) => e && ({
  id: e.id, displayName: e.displayName, name: e.displayName,
  title: e.title, rating: e.rating, imageUrl: e.imageUrl,
  phone: e.phone, bio: e.bio, isActive: e.isActive,
  serviceIds: e.services?.map((s) => s.serviceId),
  categories: e.services
    ? [...new Set(e.services.map((s) => s.service?.category).filter(Boolean))]
    : undefined,
});

export const publicAppointment = (a) => a && ({
  id: a.id, bookingCode: a.bookingCode, status: a.status,
  startAt: a.startAt, endAt: a.endAt,
  priceAtBooking: Number(a.priceAtBooking),
  durationMinutesAtBooking: a.durationMinutesAtBooking,
  customerNotes: a.customerNotes, cancelledAt: a.cancelledAt,
  customer: a.customer ? { id: a.customer.id, name: a.customer.name, email: a.customer.email, phone: a.customer.phone } : undefined,
  employee: a.employee ? { id: a.employee.id, displayName: a.employee.displayName } : undefined,
  service: a.service ? { id: a.service.id, name: a.service.name, category: a.service.category } : undefined,
  createdAt: a.createdAt, updatedAt: a.updatedAt,
});
