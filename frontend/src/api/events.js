import api from './axios';

const backend_url = import.meta.env.VITE_BACKEND_URL || '';

export const getEvents = (params) => api.get('/events', { params });
export const getEvent = (id) => api.get(`/events/${id}`);
export const createEvent = (data) => api.post('/events', data);
export const updateEvent = (id, data) => api.put(`/events/${id}`, data);
export const deleteEvent = (id) => api.delete(`/events/${id}`);
export const addSeats = (id, seats) => api.post(`/events/${id}/add-seats`, { seats });
export const bookTickets = (id, tickets) => api.post(`/events/${id}/book`, { tickets });
//generate event code
export const getEventCode = ()=> api.get(`/events/next-code`);

export const uploadEventImageToCloudinary = async (imageFile) => {
  const formData = new FormData();
  formData.append('image', imageFile);

  const response = await fetch(`${backend_url}api/v2/event/upload-image`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    let message = `Failed to upload image: ${response.status}`;
    try {
      const errorBody = await response.json();
      message = errorBody.error || message;
    } catch {
      // Ignore parse errors and use the fallback message above.
    }
    throw new Error(message);
  }

  const result = await response.json();
  return result.imageUrl;
};

export const getMyBookings = (params) => api.get('/bookings/me', { params });
export const cancelBooking = (id) => api.post(`/bookings/${id}/cancel`);

export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
