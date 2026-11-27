import { api } from '../../../services/api.js';

export const mapsApiService = {
  /**
   * Load or initialize MAPS attempt for an assignment
   */
  async getAttempt(assignmentId) {
    return api.get(`/modules/maps/attempt/${assignmentId}`);
  },

  /**
   * Autosave question responses
   */
  async saveProgress(assignmentId, answers) {
    return api.put(`/modules/maps/attempt/${assignmentId}/progress`, { answers });
  },

  /**
   * Final submit and scoring
   */
  async submitAttempt(assignmentId, answers, language = 'en') {
    return api.post(`/modules/maps/attempt/${assignmentId}/submit`, { answers, language });
  },

  /**
   * Get clinical report
   */
  async getReport(assignmentId) {
    return api.get(`/modules/maps/report/${assignmentId}`);
  },

  /**
   * Doctor: Approve MAPS report & release to patient
   */
  async approveReport(assignmentId, reviewNote = '') {
    return api.post(`/modules/maps/report/${assignmentId}/approve`, { reviewNote });
  },

  /**
   * Doctor: Reject / Hold MAPS report
   */
  async rejectReport(assignmentId, reviewNote = '') {
    return api.post(`/modules/maps/report/${assignmentId}/reject`, { reviewNote });
  }
};
