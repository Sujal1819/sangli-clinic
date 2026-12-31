import { auth } from './firebase';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5003').replace(/\/$/, '');

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (auth.currentUser) {
    const token = await auth.currentUser.getIdToken();
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  health: () => request('/api/health'),
  getPortalMe: () => request('/api/portal/me'),
  getRoles: () => request('/api/portal/roles'),
  assignRole: (payload) => request('/api/portal/roles', { method: 'POST', body: JSON.stringify(payload) }),
  getDoctors: () => request('/api/doctors'),
  addDoctor: (payload) => request('/api/doctors', { method: 'POST', body: JSON.stringify(payload) }),
  updateDoctorStatus: (id, payload) =>
    request(`/api/doctors/${id}/status`, { method: 'PATCH', body: JSON.stringify(payload) }),
  getAvailability: (doctorId, date) =>
    request(`/api/appointments/availability?doctorId=${encodeURIComponent(doctorId)}&date=${encodeURIComponent(date)}`),
  bookAppointment: (payload) =>
    request('/api/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  trackAppointment: (q) =>
    request(`/api/appointments/track?q=${encodeURIComponent(q)}`),
  getAppointments: () => request('/api/appointments'),
  updateAppointment: (id, payload) =>
    request(`/api/appointments/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  getStaff: () => request('/api/staff'),
  addStaff: (payload) => request('/api/staff', { method: 'POST', body: JSON.stringify(payload) }),
  updateStaff: (id, payload) =>
    request(`/api/staff/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
};
