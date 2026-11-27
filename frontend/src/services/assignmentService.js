import { api } from './api.js';

/**
 * List test assignments with search & filters (Staff & Admin)
 */
export async function getAssignments(params = {}) {
  const query = new URLSearchParams();
  if (params.page) query.append('page', params.page);
  if (params.limit) query.append('limit', params.limit);
  if (params.search && params.search.trim()) query.append('search', params.search.trim());
  if (params.status && params.status !== 'ALL') query.append('status', params.status);
  if (params.testId) query.append('testId', params.testId);
  if (params.patientId) query.append('patientId', params.patientId);

  const qs = query.toString();
  return api.get(`/assignments${qs ? `?${qs}` : ''}`);
}

/**
 * Get assignment details by ID
 */
export async function getAssignmentById(id) {
  return api.get(`/assignments/${id}`);
}

/**
 * Get all assignments for a patient
 */
export async function getAssignmentsByPatient(patientId) {
  return api.get(`/assignments/patient/${patientId}`);
}

/**
 * Get all assignments for a test
 */
export async function getAssignmentsByTest(testId) {
  return api.get(`/assignments/test/${testId}`);
}

/**
 * Prescribe / Assign test(s) to a patient
 */
export async function createAssignment(data) {
  return api.post('/assignments', data);
}

/**
 * Revoke an active assignment immediately
 */
export async function revokeAssignment(id) {
  return api.patch(`/assignments/${id}/revoke`);
}

/**
 * Extend or change assignment expiry date
 */
export async function updateAssignmentExpiry(id, expiresAt) {
  return api.patch(`/assignments/${id}/expiry`, { expiresAt });
}

/**
 * Patient Portal: Get authenticated patient's own assigned assessments
 */
export async function getMyAssignedTests() {
  return api.get('/patient/my-assigned-tests');
}

/**
 * Patient Portal / Staff: Authorize and generate secure launch URL for test
 */
export async function launchAssignment(id) {
  return api.post(`/assignments/${id}/launch`);
}

/**
 * List completed assessments awaiting clinical review / approval
 */
export async function listPendingApprovals(status = 'ALL') {
  return api.get(`/assignments/pending-approvals?status=${status}`);
}

/**
 * Doctor / Authorized Clinician: Approve Assessment Report
 */
export async function approveAssignmentReport(id, reviewNote = '') {
  return api.post(`/assignments/${id}/approve-report`, { reviewNote });
}

/**
 * Doctor / Authorized Clinician: Reject / Hold Assessment Report
 */
export async function rejectAssignmentReport(id, reviewNote = '') {
  return api.post(`/assignments/${id}/reject-report`, { reviewNote });
}

export const assignmentService = {
  getAssignments,
  getAssignmentById,
  getAssignmentsByPatient,
  getAssignmentsByTest,
  createAssignment,
  revokeAssignment,
  updateAssignmentExpiry,
  getMyAssignedTests,
  launchAssignment
};

export default assignmentService;
