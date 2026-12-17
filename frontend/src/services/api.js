const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(endpoint, options = {}) {
  const { method = 'GET', body, headers = {} } = options;

  const config = {
    method,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'CampusConnect',
      ...headers,
    },
  };

  if (body !== undefined) {
    config.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, config);
  } catch {
    const netError = new Error('Unable to connect to the CampusConnect server. Please verify the backend is running.');
    netError.status = 0;
    throw netError;
  }

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Public stats
  getPublicStats: () => request('/stats'),

  // Auth
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  getCurrentUser: () => request('/auth/me'),

  // Events
  getEvents: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'All') {
        query.append(key, String(value));
      }
    });
    const qs = query.toString();
    return request(`/events${qs ? `?${qs}` : ''}`);
  },
  getEventById: (id) => request(`/events/${id}`),
  createEvent: (payload) => request('/events', { method: 'POST', body: payload }),
  updateEvent: (id, payload) => request(`/events/${id}`, { method: 'PUT', body: payload }),
  updateEventStatus: (id, status) =>
    request(`/events/${id}/status`, { method: 'PATCH', body: { status } }),
  deleteEvent: (id) => request(`/events/${id}`, { method: 'DELETE' }),

  // Registrations
  checkClash: (eventId) =>
    request('/registrations/check-clash', { method: 'POST', body: { eventId } }),
  registerForEvent: (eventId, acknowledgeClash = false) =>
    request('/registrations', {
      method: 'POST',
      body: { eventId, acknowledgeClash },
    }),
  getMyRegistrations: () => request('/registrations/me'),
  cancelRegistration: (registrationId) =>
    request(`/registrations/${registrationId}/cancel`, { method: 'PATCH' }),

  // User
  getProfile: () => request('/users/me'),
  updateProfile: (payload) => request('/users/me', { method: 'PUT', body: payload }),
  getPassport: () => request('/users/me/passport'),
  getRecommendations: () => request('/users/me/recommendations'),
  getSavedEvents: () => request('/users/me/saved-events'),
  saveEvent: (eventId) => request(`/users/me/saved-events/${eventId}`, { method: 'POST' }),
  removeSavedEvent: (eventId) =>
    request(`/users/me/saved-events/${eventId}`, { method: 'DELETE' }),

  // Admin
  getAdminStats: () => request('/admin/stats'),
  getAdminEvents: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'All') {
        query.append(key, String(value));
      }
    });
    const qs = query.toString();
    return request(`/admin/events${qs ? `?${qs}` : ''}`);
  },
  getEventParticipants: (eventId, params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'All') {
        query.append(key, String(value));
      }
    });
    const qs = query.toString();
    return request(`/events/${eventId}/participants${qs ? `?${qs}` : ''}`);
  },
  markAttendance: (registrationId, attendanceStatus) =>
    request(`/registrations/${registrationId}/attendance`, {
      method: 'PATCH',
      body: { attendanceStatus },
    }),
};

