// API client for the Express backend (project plan §8).
// Set VITE_API_BASE_URL in client/.env, e.g. http://localhost:4000/api
// If the backend is not reachable, calls throw a network error and the UI
// falls back to its in-browser demo behaviour.
const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

async function request(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      ...options,
    });
  } finally {
    clearTimeout(timer);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    // e.g. 409 { error: { code: 'SLOT_UNAVAILABLE', message: '...' } }
    const err = new Error(body?.error?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = body?.error?.code;
    throw err;
  }
  return body.data;
}

export const api = {
  getServices: () => request('/services'),
  getEmployees: (serviceId) =>
    request(`/employees${serviceId ? `?serviceId=${serviceId}` : ''}`),
  // date: 'YYYY-MM-DD', employeeId optional ("Any available")
  // returns { date, serviceId, slots: [{time, startAt, employeeIds}], employees: [...] }
  getAvailability: ({ serviceId, date, employeeId }) => {
    const q = new URLSearchParams({ serviceId, date });
    if (employeeId) q.set('employeeId', employeeId);
    return request(`/availability?${q}`);
  },
  // payload: {serviceId, employeeId?, date, time, customerName, customerPhone, notes?}
  createAppointment: (payload) =>
    request('/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  getMyAppointments: () => request('/appointments/my'),
  cancelAppointment: (id) =>
    request(`/appointments/${id}/cancel`, { method: 'PATCH' }),
  getToday: () => request('/admin/appointments/today'),
};
