import { api } from './api';

export const appointmentService = {
  /**
   * Book a new consultation appointment (Public or Authenticated)
   */
  async createAppointment(appointmentData) {
    const response = await api.post('/appointments', appointmentData);
    return response.data;
  },

  /**
   * List appointments with optional filters (Staff & Admin)
   */
  async listAppointments(params = {}) {
    const response = await api.get('/appointments', { params });
    return response.data;
  },

  /**
   * Get appointments booked by current logged-in patient
   */
  async getMyAppointments() {
    const response = await api.get('/appointments/my');
    return response.data;
  },

  /**
   * Get single appointment record
   */
  async getAppointmentById(id) {
    const response = await api.get(`/appointments/${id}`);
    return response.data;
  },

  /**
   * Update appointment status, meeting link, notes (Staff & Admin)
   */
  async updateAppointment(id, updateData) {
    const response = await api.patch(`/appointments/${id}`, updateData);
    return response.data;
  }
};

export default appointmentService;
