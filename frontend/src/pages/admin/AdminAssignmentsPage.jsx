import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  Plus,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  User,
  Brain,
  ShieldCheck,
  AlertCircle,
  Calendar,
  X,
  RefreshCw,
  Ban,
  ChevronLeft,
  ChevronRight,
  FileText,
  Sparkles,
  Check
} from 'lucide-react';
import { AdminModal } from '../../components/admin/AdminModal';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { AdminStatusBadge } from '../../components/admin/AdminStatusBadge';
import { getFriendlyTestName, getFriendlyTestCode } from '../../utils/testDisplay';
import {
  getAssignments,
  createAssignment,
  revokeAssignment,
  updateAssignmentExpiry
} from '../../services/assignmentService';
import { getPatients } from '../../services/authService';
import { getTests } from '../../services/testService';
import { useAuth } from '../../context/AuthContext';

export const AdminAssignmentsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Helper to reliably distinguish KIEI from MAPS assessments
  const getAssessmentType = (test) => {
    const code = (test?.code || '').toUpperCase();
    const name = (test?.name || '').toLowerCase();

    if (
      code.includes('KIEI') ||
      name.includes('introvert') ||
      name.includes('extrovert') ||
      name.includes('introversion') ||
      name.includes('extraversion') ||
      name.includes('kundu')
    ) {
      return 'KIEI';
    }

    if (
      code.includes('MAPS') ||
      name.includes('maps') ||
      name.includes('personality')
    ) {
      return 'MAPS';
    }

    return 'OTHER';
  };

  // Assignment List State
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [testFilter, setTestFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1
  });

  // Reference Options for creating assignments
  const [availablePatients, setAvailablePatients] = useState([]);
  const [availableTests, setAvailableTests] = useState([]);

  // Modals
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isExpiryModalOpen, setIsExpiryModalOpen] = useState(false);
  const [isRevokeModalOpen, setIsRevokeModalOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  // New Assignment Form State
  const [formPatientId, setFormPatientId] = useState('');
  const [selectedTestIds, setSelectedTestIds] = useState([]);
  const [expiryPreset, setExpiryPreset] = useState('14'); // '7', '14', '30', 'none', 'custom'
  const [customExpiryDate, setCustomExpiryDate] = useState('');
  const [staffNotes, setStaffNotes] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Expiry Extension Form State
  const [newExpiryInput, setNewExpiryInput] = useState('');

  // Toast
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Fetch Assignments from API
  const fetchAssignments = async (
    page = currentPage,
    search = searchTerm,
    status = statusFilter,
    testId = testFilter
  ) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAssignments({
        page,
        limit: 10,
        search: search.trim() || undefined,
        status: status !== 'ALL' ? status : undefined,
        testId: testId !== 'ALL' ? testId : undefined
      });

      if (res?.success && res?.data) {
        setAssignments(res.data.assignments || []);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
      }
    } catch (err) {
      console.error('Failed to load assignments:', err);
      setError(err.message || 'Could not load clinical test assignments.');
    } finally {
      setLoading(false);
    }
  };

  // Load Active Patients & Tests for dropdowns
  const loadOptions = async () => {
    try {
      const [patRes, testRes] = await Promise.all([
        getPatients({ status: 'ACTIVE', limit: 100 }),
        getTests({ status: 'ACTIVE', limit: 100 })
      ]);

      if (patRes?.success && patRes?.data) {
        const list = Array.isArray(patRes.data.patients) ? patRes.data.patients : (Array.isArray(patRes.data) ? patRes.data : []);
        setAvailablePatients(list);
      }
      if (testRes?.success && testRes?.data) {
        const list = Array.isArray(testRes.data.tests) ? testRes.data.tests : (Array.isArray(testRes.data) ? testRes.data : []);
        setAvailableTests(list);
      }
    } catch (e) {
      console.warn('Could not preload assignment options:', e);
    }
  };

  useEffect(() => {
    fetchAssignments(currentPage, searchTerm, statusFilter, testFilter);
  }, [currentPage, statusFilter, testFilter]);

  useEffect(() => {
    loadOptions();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchAssignments(1, searchTerm, statusFilter, testFilter);
  };

  // Open New Assignment Modal
  const handleOpenNew = () => {
    loadOptions();
    setFormPatientId(availablePatients[0]?._id || '');
    setSelectedTestIds([]);
    setExpiryPreset('14');
    setCustomExpiryDate('');
    setStaffNotes('');
    setFormErrors({});
    setIsNewModalOpen(true);
  };

  // Handle Test Checkbox Toggle
  const toggleTestSelection = (testId) => {
    if (selectedTestIds.includes(testId)) {
      setSelectedTestIds(selectedTestIds.filter((id) => id !== testId));
    } else {
      setSelectedTestIds([...selectedTestIds, testId]);
    }
  };

  // Calculate Expiry Date from preset
  const calculateExpiry = () => {
    if (expiryPreset === 'none') return null;
    if (expiryPreset === 'custom') {
      return customExpiryDate ? new Date(customExpiryDate).toISOString() : null;
    }
    const days = parseInt(expiryPreset, 10) || 14;
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString();
  };

  // Submit New Assignment
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!formPatientId) errors.patient = 'Please select a patient';
    if (selectedTestIds.length === 0) errors.tests = 'Please select at least one assessment test';

    if (expiryPreset === 'custom' && !customExpiryDate) {
      errors.expiry = 'Please specify a valid future expiry date';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormSubmitting(true);
    try {
      const calculatedExpiry = calculateExpiry();
      const res = await createAssignment({
        patientId: formPatientId,
        testIds: selectedTestIds,
        expiresAt: calculatedExpiry || undefined,
        staffNotes: staffNotes.trim() || undefined
      });

      if (res?.success) {
        setIsNewModalOpen(false);
        showToast(res.message || 'Assessment(s) assigned successfully!');
        fetchAssignments(1);
      }
    } catch (err) {
      setFormErrors({ submit: err.message || 'Failed to create test assignment.' });
    } finally {
      setFormSubmitting(false);
    }
  };

  // Revoke Assignment
  const handleConfirmRevoke = async () => {
    if (!selectedAssignment) return;
    try {
      const res = await revokeAssignment(selectedAssignment._id);
      if (res?.success) {
        showToast(res.message || 'Assignment revoked immediately.');
        setIsRevokeModalOpen(false);
        fetchAssignments(currentPage);
      }
    } catch (err) {
      showToast(err.message || 'Failed to revoke assignment.');
    }
  };

  // Update Expiry Date
  const handleUpdateExpirySubmit = async (e) => {
    e.preventDefault();
    if (!selectedAssignment || !newExpiryInput) return;

    try {
      const res = await updateAssignmentExpiry(selectedAssignment._id, new Date(newExpiryInput).toISOString());
      if (res?.success) {
        showToast('Assignment expiry updated successfully.');
        setIsExpiryModalOpen(false);
        fetchAssignments(currentPage);
      }
    } catch (err) {
      showToast(err.message || 'Failed to update expiry date.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#153C47] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-[#00BFA6]/40 animate-fade-in text-sm">
          <Sparkles className="w-5 h-5 text-[#00BFA6]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#E5F8F4] text-[#008e7b]">
              Bharti Neuropsychiatry Clinic
            </span>
            <span className="text-xs text-gray-500">• Prescription & Access Management</span>
          </div>
          <h1 className="text-2xl font-bold text-[#153C47] tracking-tight">
            Patient Assessment Assignments
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Prescribe registered psychological assessment batteries to admitted and walk-in clinic patients.
          </p>
        </div>

        <button
          onClick={handleOpenNew}
          className="inline-flex items-center justify-center gap-2 bg-[#00BFA6] hover:bg-[#00a892] text-white font-medium px-5 py-2.5 rounded-xl shadow-xs transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Assign Test to Patient</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Patient Name, MRN (e.g. BNH-PAT-2026-001), or Test Name..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-[#153C47] focus:outline-hidden focus:border-[#00BFA6] focus:bg-white transition"
            />
          </div>

          {/* Test Filter */}
          <div className="w-full md:w-56">
            <select
              value={testFilter}
              onChange={(e) => {
                setTestFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-[#153C47] focus:outline-hidden focus:border-[#00BFA6] focus:bg-white transition"
            >
              <option value="ALL">All Psychological Tests</option>
              {availableTests.map((t) => (
                <option key={t._id} value={t._id}>
                  {getFriendlyTestName(t)}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="w-full md:w-44">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-[#153C47] focus:outline-hidden focus:border-[#00BFA6] focus:bg-white transition"
            >
              <option value="ALL">All Assignment Statuses</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed (Submitted)</option>
              <option value="REVOKED">Revoked</option>
              <option value="EXPIRED">Expired</option>
            </select>
          </div>

          {/* Submit Search */}
          <button
            type="submit"
            className="px-4 py-2 bg-[#153C47] hover:bg-[#1e4e5c] text-white rounded-lg text-sm font-medium transition cursor-pointer shrink-0"
          >
            Search
          </button>

          {/* Reset Filters */}
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setStatusFilter('ALL');
              setTestFilter('ALL');
              setCurrentPage(1);
              fetchAssignments(1, '', 'ALL', 'ALL');
            }}
            title="Reset Filters"
            className="p-2 border border-gray-200 text-gray-500 hover:text-[#153C47] hover:bg-gray-50 rounded-lg transition cursor-pointer shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Assignments Table / Roster */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#00BFA6] border-t-transparent mb-3"></div>
            <p className="text-sm text-gray-500 font-medium">Loading clinical test assignments...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center text-red-500">
            <AlertCircle className="w-10 h-10 mx-auto mb-2 text-red-400" />
            <p className="font-semibold">{error}</p>
            <button
              onClick={() => fetchAssignments(currentPage)}
              className="mt-3 px-4 py-1.5 bg-[#00BFA6] text-white rounded-lg text-xs font-medium cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : assignments.length === 0 ? (
          <div className="py-16">
            <AdminEmptyState
              icon={ClipboardList}
              title="No Test Assignments Found"
              description="No clinical test assignments match your current filters. Click below to prescribe an assessment to a patient."
              actionLabel="Assign Test to Patient"
              onAction={handleOpenNew}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Patient Information</th>
                  <th className="py-3.5 px-4">Assigned Assessment</th>
                  <th className="py-3.5 px-4">Assigned By</th>
                  <th className="py-3.5 px-4">Prescription Date</th>
                  <th className="py-3.5 px-4">Expiry Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {assignments.map((asg) => {
                  const isAssigned = asg.status === 'ASSIGNED';
                  const isInProgress = asg.status === 'IN_PROGRESS';
                  const isCompleted = asg.status === 'COMPLETED';
                  const isRevoked = asg.status === 'REVOKED';
                  const isExpired = asg.status === 'EXPIRED';

                  return (
                    <tr key={asg._id} className="hover:bg-gray-50/60 transition group">
                      {/* Patient Info */}
                      <td className="py-4 px-4">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#E5F8F4] text-[#008e7b] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                            {asg.patientId?.fullName?.charAt(0) || 'P'}
                          </div>
                          <div>
                            <span className="font-semibold text-[#153C47] block">
                              {asg.patientId?.fullName || 'Unknown Patient'}
                            </span>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 font-bold">
                                {asg.patientId?.patientId || '--'}
                              </span>
                              <span className="text-xs text-gray-500">
                                {asg.patientId?.phoneNumber || ''}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Test Name & Code */}
                      <td className="py-4 px-4">
                        <div className="flex items-start gap-2">
                          <Brain className="w-4 h-4 text-[#00BFA6] shrink-0 mt-0.5" />
                          <div>
                            <span className="font-medium text-[#153C47] block">
                              {getFriendlyTestName(asg.testId)}
                            </span>
                            <span className="text-[11px] text-gray-500 font-mono">
                              {getFriendlyTestCode(asg.testId)} &bull; {asg.testId?.category}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Assigned By */}
                      <td className="py-4 px-4 whitespace-nowrap text-xs text-gray-600">
                        <span className="font-medium text-[#153C47]">
                          {asg.assignedBy?.fullName || 'Clinic Staff'}
                        </span>
                        <span className="block text-[11px] text-gray-400">
                          {asg.assignedBy?.role === 'MAIN_ADMIN' ? 'Medical Director' : 'Clinic Staff'}
                        </span>
                      </td>

                      {/* Prescribed Date */}
                      <td className="py-4 px-4 whitespace-nowrap text-xs text-gray-600">
                        {asg.assignedAt ? new Date(asg.assignedAt).toLocaleDateString() : '--'}
                      </td>

                      {/* Expiry Date */}
                      <td className="py-4 px-4 whitespace-nowrap text-xs">
                        {asg.expiresAt ? (
                          <div className="flex items-center gap-1.5 text-gray-600">
                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                            <span>{new Date(asg.expiresAt).toLocaleDateString()}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400">No expiration</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            isCompleted
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : isInProgress
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : isAssigned
                              ? 'bg-[#E5F8F4] text-[#008e7b]'
                              : isRevoked
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isCompleted
                                ? 'bg-emerald-500'
                                : isInProgress
                                ? 'bg-blue-500 animate-pulse'
                                : isAssigned
                                ? 'bg-[#00BFA6]'
                                : isRevoked
                                ? 'bg-red-500'
                                : 'bg-amber-500'
                            }`}
                          />
                          {asg.status === 'IN_PROGRESS' ? 'In Progress' : asg.status === 'COMPLETED' ? 'Completed' : asg.status}
                        </span>
                        {isCompleted && asg.completedAt && (
                          <span className="block text-[10px] text-gray-400 mt-0.5">
                            Sub: {new Date(asg.completedAt).toLocaleDateString()}
                          </span>
                        )}
                        {isCompleted && (
                          <span className={`inline-block mt-1 text-[9.5px] font-extrabold px-2 py-0.5 rounded-full border ${
                            asg.approvalStatus === 'APPROVED'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : asg.approvalStatus === 'REJECTED'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}>
                            {asg.approvalStatus === 'APPROVED' ? '✓ Approved' : asg.approvalStatus === 'REJECTED' ? '✕ Held' : '⏳ Pending Review'}
                          </span>
                        )}
                        {isInProgress && asg.launchedAt && (
                          <span className="block text-[10px] text-gray-400 mt-0.5">
                            Started: {new Date(asg.launchedAt).toLocaleDateString()}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          {/* View Clinical Report (Completed Assessments) */}
                          {isCompleted && (
                            <button
                              onClick={() => {
                                const type = getAssessmentType(asg.testId);
                                if (type === 'KIEI') {
                                  navigate(`/staff/assessments/kiei/report/${asg._id}`);
                                } else if (type === 'MAPS') {
                                  navigate(`/staff/assessments/maps/report/${asg._id}`);
                                }
                              }}
                              title="View Clinical Report"
                              className="p-1.5 text-[#00BFA6] hover:bg-[#E5F8F4] rounded-lg transition cursor-pointer"
                            >
                              <Brain className="w-4 h-4" />
                            </button>
                          )}

                          {/* View Details */}
                          <button
                            onClick={() => {
                              setSelectedAssignment(asg);
                              setIsDetailsModalOpen(true);
                            }}
                            title="View Assignment Details"
                            className="p-1.5 text-gray-400 hover:text-[#153C47] hover:bg-gray-100 rounded-lg transition cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Extend/Change Expiry */}
                          {(isAssigned || isInProgress) && (
                            <button
                              onClick={() => {
                                setSelectedAssignment(asg);
                                setNewExpiryInput(
                                  asg.expiresAt ? new Date(asg.expiresAt).toISOString().split('T')[0] : ''
                                );
                                setIsExpiryModalOpen(true);
                              }}
                              title="Extend / Update Expiry"
                              className="p-1.5 text-gray-400 hover:text-[#00BFA6] hover:bg-[#E5F8F4] rounded-lg transition cursor-pointer"
                            >
                              <Calendar className="w-4 h-4" />
                            </button>
                          )}

                          {/* Revoke Assignment */}
                          {(isAssigned || isInProgress) && (
                            <button
                              onClick={() => {
                                setSelectedAssignment(asg);
                                setIsRevokeModalOpen(true);
                              }}
                              title="Revoke Assignment Immediately"
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {assignments.length > 0 && pagination.totalPages > 1 && (
          <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <div>
              Showing page <strong className="text-[#153C47]">{pagination.page}</strong> of{' '}
              <strong className="text-[#153C47]">{pagination.totalPages}</strong> ({pagination.total} assignments)
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={!pagination.hasPrevPage}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Previous
              </button>
              <button
                disabled={!pagination.hasNextPage}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1 cursor-pointer"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* MODAL 1: ASSIGN TEST TO PATIENT (CREATE)                */}
      {/* ======================================================== */}
      <AdminModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        title="Prescribe Assessment Battery"
        subtitle="Assign active psychological evaluations to an admitted clinic patient."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {formErrors.submit && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formErrors.submit}</span>
            </div>
          )}

          {/* Select Patient */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Select Patient <span className="text-red-500">*</span>
            </label>
            <select
              value={formPatientId}
              onChange={(e) => setFormPatientId(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-hidden ${
                formErrors.patient ? 'border-red-500' : 'border-gray-200 focus:border-[#00BFA6]'
              }`}
            >
              <option value="">-- Choose Patient from Registry --</option>
              {availablePatients.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.fullName} ({p.patientId || 'MRN'} • {p.phoneNumber})
                </option>
              ))}
            </select>
            {formErrors.patient && <p className="text-red-500 text-[11px] mt-0.5">{formErrors.patient}</p>}
          </div>

          {/* Select Tests (Multi-Selection with Checkboxes) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-gray-700 uppercase">
                Select Psychological Assessments <span className="text-red-500">*</span>
              </label>
              <span className="text-xs text-gray-500">
                {selectedTestIds.length} test(s) selected
              </span>
            </div>

            <div className="border border-gray-200 rounded-xl p-3 max-h-52 overflow-y-auto space-y-2 bg-gray-50/40">
              {availableTests.length === 0 ? (
                <p className="text-xs text-gray-500 text-center py-4">
                  No active assessment batteries found in registry.
                </p>
              ) : (
                availableTests.map((t) => {
                  const isChecked = selectedTestIds.includes(t._id);
                  return (
                    <div
                      key={t._id}
                      onClick={() => toggleTestSelection(t._id)}
                      className={`p-2.5 rounded-lg border flex items-center justify-between cursor-pointer transition ${
                        isChecked
                          ? 'bg-[#E5F8F4] border-[#00BFA6]/40 text-[#153C47]'
                          : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center border ${
                            isChecked
                              ? 'bg-[#00BFA6] border-[#00BFA6] text-white'
                              : 'border-gray-300 bg-white'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3" />}
                        </div>
                        <div>
                          <span className="font-semibold text-xs block">{getFriendlyTestName(t)}</span>
                          <span className="text-[11px] text-gray-500">
                            {getFriendlyTestCode(t)} &bull; {t.category} &bull; {t.estimatedDuration || '25-30 mins'}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                        v{t.version || '1.0.0'}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
            {formErrors.tests && <p className="text-red-500 text-[11px] mt-0.5">{formErrors.tests}</p>}
          </div>

          {/* Expiry Configuration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Access Validity Window
              </label>
              <select
                value={expiryPreset}
                onChange={(e) => setExpiryPreset(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#00BFA6]"
              >
                <option value="7">7 Days Validity</option>
                <option value="14">14 Days (Standard Evaluation)</option>
                <option value="30">30 Days (Extended)</option>
                <option value="custom">Custom Date</option>
                <option value="none">No Expiry (Open Validity)</option>
              </select>
            </div>

            {expiryPreset === 'custom' && (
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Custom Expiration Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={customExpiryDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setCustomExpiryDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#00BFA6]"
                />
              </div>
            )}
          </div>

          {/* Staff Notes */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Clinical / Staff Administrative Remarks <span className="text-gray-400 font-normal">(Internal Only)</span>
            </label>
            <textarea
              rows={2}
              value={staffNotes}
              onChange={(e) => setStaffNotes(e.target.value)}
              placeholder="e.g. Recommended for baseline diagnostic evaluation prior to next review..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#00BFA6]"
            />
            <p className="text-[11px] text-gray-400 mt-0.5">
              Staff remarks are confidential and are never revealed on the patient portal.
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setIsNewModalOpen(false)}
              className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formSubmitting}
              className="px-5 py-2 bg-[#00BFA6] hover:bg-[#00a892] text-white rounded-xl text-sm font-semibold shadow-xs disabled:opacity-50 transition cursor-pointer flex items-center gap-2"
            >
              {formSubmitting && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              <span>Prescribe Assessment</span>
            </button>
          </div>
        </form>
      </AdminModal>

      {/* ======================================================== */}
      {/* MODAL 2: VIEW ASSIGNMENT DETAILS                         */}
      {/* ======================================================== */}
      <AdminModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        title="Assignment Details"
        subtitle={`Prescription Reference: ${selectedAssignment?._id}`}
        maxWidth="max-w-xl"
      >
        {selectedAssignment && (
          <div className="space-y-4">
            {/* Status Strip */}
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-500 block">Current Status:</span>
                <span className="text-sm font-bold text-[#153C47] uppercase">
                  {selectedAssignment.status === 'IN_PROGRESS' ? 'In Progress' : selectedAssignment.status}
                </span>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  selectedAssignment.status === 'COMPLETED'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : selectedAssignment.status === 'IN_PROGRESS'
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : selectedAssignment.status === 'ASSIGNED'
                    ? 'bg-[#E5F8F4] text-[#008e7b]'
                    : selectedAssignment.status === 'REVOKED'
                    ? 'bg-red-50 text-red-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {selectedAssignment.status === 'IN_PROGRESS' ? 'In Progress' : selectedAssignment.status}
              </span>
            </div>

            {/* Assessment Completion & Verification Details */}
            {selectedAssignment.status === 'COMPLETED' && (
              <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-bold text-emerald-900 uppercase">Assessment Completed & Submitted</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> HMAC-SHA256 Verified
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-emerald-950 pt-1">
                  <div>
                    <span className="text-gray-500 block text-[11px]">Submitted On:</span>
                    <strong>{selectedAssignment.completedAt ? new Date(selectedAssignment.completedAt).toLocaleString() : '--'}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[11px]">Launched At:</span>
                    <strong>{selectedAssignment.launchedAt ? new Date(selectedAssignment.launchedAt).toLocaleString() : '--'}</strong>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-500 block text-[11px]">External Assessment Session ID:</span>
                    <strong className="font-mono text-[11px] text-gray-800 break-all">{selectedAssignment.externalSessionId || 'Verified Session'}</strong>
                  </div>
                </div>
                {selectedAssignment.scoringSummary && (
                  <div className="mt-2 pt-2 border-t border-emerald-200/80">
                    <span className="text-[11px] font-bold text-emerald-900 block mb-1">Psychometric Summary:</span>
                    <div className="p-2 bg-white rounded-lg text-xs font-mono text-gray-700 max-h-36 overflow-y-auto border border-emerald-100">
                      <pre className="text-[11px] whitespace-pre-wrap">{JSON.stringify(selectedAssignment.scoringSummary, null, 2)}</pre>
                    </div>
                  </div>
                )}
                <p className="text-[11px] text-emerald-800 italic pt-0.5">
                  Psychometric analysis persisted. Clinical diagnostic reports and interpretations are governed under Dr. Parag Mahajan clinical review.
                </p>

                <button
                  onClick={() => {
                    const type = getAssessmentType(selectedAssignment.testId);
                    if (type === 'KIEI') {
                      navigate(`/staff/assessments/kiei/report/${selectedAssignment._id}`);
                    } else if (type === 'MAPS') {
                      navigate(`/staff/assessments/maps/report/${selectedAssignment._id}`);
                    }
                  }}
                  className="w-full mt-2 py-2.5 px-3 bg-[#00BFA6] hover:bg-[#00a892] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition"
                >
                  <Brain className="w-4 h-4" />
                  <span>Open Full Clinical Psychometry Report</span>
                </button>
              </div>
            )}

            {selectedAssignment.status === 'IN_PROGRESS' && (
              <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200 space-y-1 text-xs text-blue-900">
                <span className="font-bold block uppercase text-[11px]">Assessment In Progress</span>
                <p>The patient has initiated this assessment session. Waiting for secure completion callback.</p>
                {selectedAssignment.launchedAt && (
                  <p className="text-gray-600 text-[11px]">
                    Session Started: <strong>{new Date(selectedAssignment.launchedAt).toLocaleString()}</strong>
                  </p>
                )}
              </div>
            )}

            {/* Patient Info Card */}
            <div className="p-3 bg-white rounded-xl border border-gray-200 space-y-1">
              <span className="text-[11px] font-bold text-gray-500 uppercase">Patient Information</span>
              <p className="font-semibold text-sm text-[#153C47]">
                {selectedAssignment.patientId?.fullName}
              </p>
              <p className="text-xs text-gray-600">
                Clinic MRN: <strong className="font-mono">{selectedAssignment.patientId?.patientId}</strong> &bull; Phone: {selectedAssignment.patientId?.phoneNumber}
              </p>
            </div>

            {/* Test Info Card */}
            <div className="p-3 bg-white rounded-xl border border-gray-200 space-y-1">
              <span className="text-[11px] font-bold text-gray-500 uppercase">Assessment Battery</span>
              <p className="font-semibold text-sm text-[#153C47]">
                {getFriendlyTestName(selectedAssignment.testId)}
              </p>
              <p className="text-xs text-gray-600">
                Code: <strong className="font-mono">{getFriendlyTestCode(selectedAssignment.testId)}</strong> &bull; Category: {selectedAssignment.testId?.category}
              </p>
              <p className="text-xs text-gray-500">
                Duration: {selectedAssignment.testId?.estimatedDuration || '25-30 mins'} &bull; Version: v{selectedAssignment.testId?.version || '1.0.0'}
              </p>
            </div>

            {/* Timeline & Metadata */}
            <div className="grid grid-cols-2 gap-3 text-xs text-gray-600 p-3 bg-gray-50 rounded-xl">
              <div>
                <span className="font-semibold block text-gray-700">Prescribed On:</span>
                {new Date(selectedAssignment.assignedAt).toLocaleString()}
              </div>
              <div>
                <span className="font-semibold block text-gray-700">Expires At:</span>
                {selectedAssignment.expiresAt ? new Date(selectedAssignment.expiresAt).toLocaleString() : 'No Expiry Set'}
              </div>
              <div>
                <span className="font-semibold block text-gray-700">Prescribed By:</span>
                {selectedAssignment.assignedBy?.fullName || 'Clinic Staff'}
              </div>
              {selectedAssignment.revokedAt && (
                <div>
                  <span className="font-semibold block text-red-600">Revoked On:</span>
                  {new Date(selectedAssignment.revokedAt).toLocaleString()}
                </div>
              )}
            </div>

            {/* Staff Notes */}
            {selectedAssignment.staffNotes && (
              <div>
                <span className="text-xs font-bold text-gray-700 uppercase block mb-1">
                  Confidential Staff Remarks
                </span>
                <p className="text-xs text-gray-700 bg-[#E5F8F4]/40 p-3 rounded-lg border border-[#00BFA6]/20">
                  {selectedAssignment.staffNotes}
                </p>
              </div>
            )}

            <div className="pt-3 border-t border-gray-100 text-right">
              <button
                onClick={() => setIsDetailsModalOpen(false)}
                className="px-5 py-2 bg-[#153C47] text-white rounded-xl text-sm font-semibold hover:bg-[#1e4e5c] transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </AdminModal>

      {/* ======================================================== */}
      {/* MODAL 3: EXTEND / UPDATE EXPIRY                          */}
      {/* ======================================================== */}
      {isExpiryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-gray-100 animate-fade-in space-y-4">
            <div className="flex items-center gap-3 text-[#00BFA6]">
              <div className="p-2 bg-[#E5F8F4] rounded-xl">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#153C47]">Extend Assessment Expiry</h3>
                <p className="text-xs text-gray-500">{selectedAssignment?.testId?.name}</p>
              </div>
            </div>

            <form onSubmit={handleUpdateExpirySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  New Expiration Date
                </label>
                <input
                  type="date"
                  value={newExpiryInput}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setNewExpiryInput(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#00BFA6]"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsExpiryModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#00BFA6] hover:bg-[#00a892] text-white rounded-xl text-sm font-semibold cursor-pointer"
                >
                  Save New Expiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: CONFIRM REVOKE                                  */}
      {/* ======================================================== */}
      {isRevokeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-gray-100 animate-fade-in space-y-3">
            <div className="flex items-center gap-3 text-red-600">
              <div className="p-2 bg-red-50 rounded-xl">
                <Ban className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#153C47]">Revoke Test Assignment</h3>
            </div>
            <p className="text-sm text-gray-600">
              Are you sure you want to revoke assignment of{' '}
              <strong className="text-[#153C47]">"{selectedAssignment?.testId?.name}"</strong> for patient{' '}
              <strong className="text-[#153C47]">"{selectedAssignment?.patientId?.fullName}"</strong>?
            </p>
            <p className="text-xs text-red-500 bg-red-50 p-2.5 rounded-lg border border-red-200">
              Revocation takes effect immediately: the assessment will disappear from the patient's portal view.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setIsRevokeModalOpen(false)}
                className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRevoke}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold cursor-pointer"
              >
                Confirm Revocation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAssignmentsPage;
