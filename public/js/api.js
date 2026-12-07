// Real API seam. Pages call only these functions, never fetch directly.

const API = '/api';

function getToken() {
  return localStorage.getItem('token');
}

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
}

export function isLoggedIn() {
  return !!getToken();
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    err.code = data.code;
    if (res.status === 401) logout();
    throw err;
  }
  return data;
}

// --- Auth ---
export async function signup({ name, email, password, role }) {
  const data = await request('/auth/signup', { method: 'POST', body: { name, email, password, role } });
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
  return data;
}

export async function login({ email, password }) {
  const data = await request('/auth/login', { method: 'POST', body: { email, password } });
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
  return data;
}

export async function me() {
  return request('/auth/me', { auth: true });
}

// --- Events ---
export async function listEvents({ q = '', city = '', maxPriceCents, onlyAvailable = false, sort = 'date' } = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (city) params.set('city', city);
  if (maxPriceCents) params.set('maxPriceCents', maxPriceCents);
  if (onlyAvailable) params.set('onlyAvailable', 'true');
  params.set('sort', sort);
  return request(`/events?${params.toString()}`);
}

export async function getEvent(id) {
  return request(`/events/${id}`, { auth: true });
}

export async function createEvent(event) {
  return request('/events', { method: 'POST', body: event, auth: true });
}

// --- Bookings ---
export async function createBooking({ tierId, quantity }) {
  return request('/bookings', { method: 'POST', body: { tierId, quantity }, auth: true });
}

export async function pay(reference, paymentToken) {
  return request(`/bookings/${reference}/pay`, { method: 'POST', body: { paymentToken }, auth: true });
  }
