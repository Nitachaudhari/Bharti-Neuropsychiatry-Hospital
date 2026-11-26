import { api } from '../../../services/api.js';

export const kieiApiService = {
  /**
   * Load or initialize KIEI session for an assignment
   */
  async getSession(assignmentId, lang = 'en') {
    return api.get(`/modules/kiei/session/${assignmentId}?lang=${lang}`);
  },

  /**
   * Autosave question responses
   */
  async saveProgress(assignmentId, answers, language = 'en') {
    return api.put(`/modules/kiei/session/${assignmentId}/progress`, { answers, language });
  },

  /**
   * Final submit and scoring
   */
  async submitSession(assignmentId, answers, language = 'en') {
    return api.post(`/modules/kiei/session/${assignmentId}/submit`, { answers, language });
  },

  /**
   * Get clinical report
   */
  async getReport(assignmentId) {
    return api.get(`/modules/kiei/report/${assignmentId}`);
  }
};
