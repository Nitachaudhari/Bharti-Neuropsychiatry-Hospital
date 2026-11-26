import { api } from './api.js';

export const authService = {
  /**
   * Patient login (accepts patientId, phoneNumber, email, or username)
   */
  async login(credentials) {
    return api.post('/auth/login', credentials);
  },

  /**
   * Alias for patient login
   */
  async patientLogin(credentials) {
    return api.post('/auth/login', credentials);
  },

  /**
   * Staff & Admin login (accepts staffId, email, or username)
   */
  async staffLogin(credentials) {
    return api.post('/auth/staff-login', credentials);
  },

  /**
   * Logout current session and clear HttpOnly cookie
   */
  async logout() {
    try {
      return await api.post('/auth/logout');
    } catch (e) {
      // Logout should proceed on client even if server is unreachable
      console.warn('Server-side logout warning:', e.message);
      return { success: true };
    }
  },

  /**
   * Fetch authenticated profile from session cookie
   */
  async getProfile() {
    return api.get('/auth/me');
  },

  /**
   * Change current user's password
   */
  async changePassword(passwords) {
    return api.post('/auth/change-password', passwords);
  },

  /**
   * Main Admin only: List staff accounts with optional search & filters
   */
  async getStaffList(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.status && params.status !== 'ALL') query.append('status', params.status);
    const qs = query.toString();
    return api.get(`/staff${qs ? `?${qs}` : ''}`);
  },

  /**
   * Main Admin only: Create a new Staff account
   */
  async createStaff(staffData) {
    return api.post('/staff', staffData);
  },

  /**
   * Main Admin only: Toggle Staff status (Active <-> Inactive)
   */
  async toggleStaffStatus(staffId) {
    return api.patch(`/staff/${staffId}/status`);
  },

  /**
   * Main Admin only: Reset a staff member's password to a secure temporary password
   */
  async resetStaffPassword(staffId) {
    return api.patch(`/staff/${staffId}/reset-password`);
  },

  /**
   * Main Admin only: Update staff member details
   */
  async updateStaff(staffId, staffData) {
    return api.put(`/staff/${staffId}`, staffData);
  },

  /**
   * Main Admin only: Delete a staff member record
   */
  async deleteStaff(staffId) {
    return api.delete(`/staff/${staffId}`);
  },

  /**
   * Main Admin only: Retrieve audit log stream
   */
  async getAuditLogs(params = {}) {
    const query = new URLSearchParams();
    if (params.page) query.append('page', params.page);
    if (params.limit) query.append('limit', params.limit);
    if (params.action) query.append('action', params.action);
    const qs = query.toString();
    return api.get(`/audit-logs${qs ? `?${qs}` : ''}`);
  },

  /**
   * Staff & Main Admin: List registered patients
   */
  async getPatients(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.status && params.status !== 'ALL') query.append('status', params.status);
    if (params.page) query.append('page', params.page);
    if (params.limit) query.append('limit', params.limit);
    const qs = query.toString();
    return api.get(`/patients${qs ? `?${qs}` : ''}`);
  },

  /**
   * View single patient profile
   */
  async getPatientById(patientId) {
    return api.get(`/patients/${patientId}`);
  },

  /**
   * Staff & Main Admin: Intake / Register a walk-in patient
   */
  async registerPatient(patientData) {
    return api.post('/patients', patientData);
  },

  /**
   * Staff & Main Admin: Update patient details
   */
  async updatePatient(patientId, patientData) {
    return api.put(`/patients/${patientId}`, patientData);
  },

  /**
   * Staff & Main Admin: Toggle or set patient status (ACTIVE <-> INACTIVE)
   */
  async togglePatientStatus(patientId, status) {
    return api.patch(`/patients/${patientId}/status`, { status });
  },

  /**
   * Staff & Main Admin: Delete a patient record
   */
  async deletePatient(patientId) {
    return api.delete(`/patients/${patientId}`);
  },

  /**
   * Staff & Main Admin: Reset a patient's password
   */
  async resetPatientPassword(patientId) {
    return api.post(`/patients/${patientId}/reset-password`);
  },

  /**
   * Test Management APIs (Phase 6)
   */
  async getTests(params) {
    return api.get(`/tests${params ? `?${new URLSearchParams(params).toString()}` : ''}`);
  },
  async createTest(testData) {
    return api.post('/tests', testData);
  },
  async updateTest(id, testData) {
    return api.put(`/tests/${id}`, testData);
  },
  async toggleTestStatus(id, status) {
    return api.patch(`/tests/${id}/status`, status ? { status } : {});
  },
  async archiveTest(id) {
    return api.patch(`/tests/${id}/archive`);
  },

  /**
   * Test Assignment APIs (Phase 7)
   */
  async getAssignments(params) {
    return api.get(`/assignments${params ? `?${new URLSearchParams(params).toString()}` : ''}`);
  },
  async createAssignment(data) {
    return api.post('/assignments', data);
  },
  async revokeAssignment(id) {
    return api.patch(`/assignments/${id}/revoke`);
  },
  async updateAssignmentExpiry(id, expiresAt) {
    return api.patch(`/assignments/${id}/expiry`, { expiresAt });
  },
  async getMyAssignedTests() {
    return api.get('/patient/my-assigned-tests');
  }
};

// Resilient standalone named exports for direct or destructuring imports
export const getPatients = (params) => authService.getPatients(params);
export const getPatientById = (patientId) => authService.getPatientById(patientId);
export const registerPatient = (patientData) => authService.registerPatient(patientData);
export const updatePatient = (patientId, patientData) => authService.updatePatient(patientId, patientData);
export const togglePatientStatus = (patientId, status) => authService.togglePatientStatus(patientId, status);
export const deletePatient = (patientId) => authService.deletePatient(patientId);
export const resetPatientPassword = (patientId) => authService.resetPatientPassword(patientId);
export const getStaffList = (params) => authService.getStaffList(params);
export const createStaff = (data) => authService.createStaff(data);
export const updateStaff = (id, data) => authService.updateStaff(id, data);
export const deleteStaff = (id) => authService.deleteStaff(id);
export const getTests = (params) => authService.getTests(params);
export const createTest = (data) => authService.createTest(data);
export const updateTest = (id, data) => authService.updateTest(id, data);
export const toggleTestStatus = (id, status) => authService.toggleTestStatus(id, status);
export const archiveTest = (id) => authService.archiveTest(id);
export const getAssignments = (params) => authService.getAssignments(params);
export const createAssignment = (data) => authService.createAssignment(data);
export const revokeAssignment = (id) => authService.revokeAssignment(id);
export const updateAssignmentExpiry = (id, expiresAt) => authService.updateAssignmentExpiry(id, expiresAt);
export const getMyAssignedTests = () => authService.getMyAssignedTests();

export default authService;
