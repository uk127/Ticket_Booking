import api from './axios';

export const getEvents = (params) => api.get('/events', { params });
export const getEvent = (id) => api.get(`/events/${id}`);
export const createEvent = (data) => api.post('/events', data);
export const updateEvent = (id, data) => api.put(`/events/${id}`, data);
export const deleteEvent = (id) => api.delete(`/events/${id}`);
export const addSeats = (id, seats) => api.post(`/events/${id}/add-seats`, { seats });
export const bookTickets = (id, tickets) => api.post(`/events/${id}/book`, { tickets });

export const getMyBookings = (params) => api.get('/bookings/me', { params });
export const cancelBooking = (id) => api.post(`/bookings/${id}/cancel`);

export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
