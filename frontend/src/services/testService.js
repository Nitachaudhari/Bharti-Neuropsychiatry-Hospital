import { api } from './api.js';

export const testService = {
  /**
   * List registered psychological assessment applications
   * @param {Object} params - Query parameters (page, limit, search, category, status)
   */
  async getTests(params = {}) {
    const query = new URLSearchParams();
    if (params.page) query.append('page', params.page);
    if (params.limit) query.append('limit', params.limit);
    if (params.search && params.search.trim()) query.append('search', params.search.trim());
    if (params.category && params.category !== 'All' && params.category !== 'ALL') {
      query.append('category', params.category.trim());
    }
    if (params.status && params.status !== 'ALL') {
      query.append('status', params.status);
    }
    const qs = query.toString();
    return api.get(`/tests${qs ? `?${qs}` : ''}`);
  },

  /**
   * Fetch single assessment details by ID or Code
   * @param {string} id - Test ObjectId or Test Code
   */
  async getTestById(id) {
    return api.get(`/tests/${id}`);
  },

  /**
   * Register a new psychological assessment application
   * @param {Object} testData - Test payload
   */
  async createTest(testData) {
    return api.post('/tests', testData);
  },

  /**
   * Update existing assessment details
   * @param {string} id - Test ObjectId or Test Code
   * @param {Object} testData - Updated fields
   */
  async updateTest(id, testData) {
    return api.put(`/tests/${id}`, testData);
  },

  /**
   * Toggle assessment status (ACTIVE <-> INACTIVE)
   * @param {string} id - Test ObjectId or Test Code
   * @param {string} status - Optional target status
   */
  async toggleTestStatus(id, status) {
    return api.patch(`/tests/${id}/status`, status ? { status } : {});
  },

  /**
   * Archive assessment (MAIN_ADMIN only)
   * @param {string} id - Test ObjectId or Test Code
   */
  async archiveTest(id) {
    return api.patch(`/tests/${id}/archive`);
  }
};

// Standalone named exports for destructuring imports
export const getTests = (params) => testService.getTests(params);
export const getTestById = (id) => testService.getTestById(id);
export const createTest = (data) => testService.createTest(data);
export const updateTest = (id, data) => testService.updateTest(id, data);
export const toggleTestStatus = (id, status) => testService.toggleTestStatus(id, status);
export const archiveTest = (id) => testService.archiveTest(id);

export default testService;
