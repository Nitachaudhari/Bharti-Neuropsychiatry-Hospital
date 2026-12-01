import React, { useState, useEffect } from 'react';
import {
  Brain,
  Plus,
  Search,
  ExternalLink,
  Eye,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Link as LinkIcon,
  ShieldCheck,
  Info,
  Archive,
  Power,
  RefreshCw,
  Copy,
  ChevronLeft,
  ChevronRight,
  Filter,
  Check,
  X,
  Lock,
  Layers
} from 'lucide-react';
import { AdminModal } from '../../components/admin/AdminModal';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { AdminStatusBadge } from '../../components/admin/AdminStatusBadge';
import { getFriendlyTestName, getFriendlyTestCode, sanitizeTestDescription } from '../../utils/testDisplay';
import {
  getTests,
  getTestById,
  createTest,
  updateTest,
  toggleTestStatus,
  archiveTest
} from '../../services/testService';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = [
  'All',
  'Cognitive Profiling',
  'Affective Health',
  'Executive Function',
  'Personality Psychometry',
  'Neuropsychological Battery',
  'Pediatric Behavioral',
  'General Psychological'
];

export const AdminTestsPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'MAIN_ADMIN';

  // Test registry state & pagination
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1
  });

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);

  // Confirmation dialogs
  const [confirmArchiveModal, setConfirmArchiveModal] = useState({ isOpen: false, test: null });
  const [confirmStatusModal, setConfirmStatusModal] = useState({ isOpen: false, test: null, targetStatus: null });

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    shortDescription: '',
    detailedDescription: '',
    category: 'Cognitive Profiling',
    applicationUrl: '',
    instructions: '',
    estimatedDuration: '25-30 mins',
    version: '1.0.0',
    displayOrder: 0,
    status: 'ACTIVE'
  });

  const [formErrors, setFormErrors] = useState({});
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [copiedUrlId, setCopiedUrlId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Fetch Tests from Server
  const fetchTests = async (page = currentPage, search = searchTerm, category = categoryFilter, status = statusFilter) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getTests({
        page,
        limit: 10,
        search: search.trim() || undefined,
        category: category !== 'All' ? category : undefined,
        status: status !== 'ALL' ? status : undefined
      });

      if (res?.success && res?.data) {
        const list = Array.isArray(res.data.tests) ? res.data.tests : (Array.isArray(res.data) ? res.data : []);
        setTests(list);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        } else {
          setPagination({ total: list.length, page: 1, limit: 10, totalPages: 1 });
        }
      }
    } catch (err) {
      console.error('Failed to load tests:', err);
      setError(err.message || 'Could not load psychological assessments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTests(currentPage, searchTerm, categoryFilter, statusFilter);
  }, [currentPage, categoryFilter, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchTests(1, searchTerm, categoryFilter, statusFilter);
  };

  // Validate Add/Edit Form
  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Test name is required';
    if (!formData.code.trim()) {
      errors.code = 'Unique test code is required';
    } else if (!/^[A-Z0-9_-]{2,30}$/.test(formData.code.trim().toUpperCase())) {
      errors.code = 'Must be 2-30 characters (letters, numbers, hyphens, underscores)';
    }

    if (!formData.shortDescription.trim()) {
      errors.shortDescription = 'Short description is required';
    }

    if (!formData.applicationUrl.trim()) {
      errors.applicationUrl = 'Test application URL is required';
    } else {
      const lower = formData.applicationUrl.trim().toLowerCase();
      if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('file:')) {
        errors.applicationUrl = 'Dangerous protocol is not permitted';
      } else {
        try {
          const parsed = new URL(formData.applicationUrl.trim());
          if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
            errors.applicationUrl = 'URL must begin with https:// or http://';
          }
        } catch {
          errors.applicationUrl = 'Please enter a valid, complete URL (e.g. https://assessment.hospital.com)';
        }
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Open Add Test Modal
  const handleOpenAdd = () => {
    setFormData({
      name: '',
      code: '',
      shortDescription: '',
      detailedDescription: '',
      category: 'Cognitive Profiling',
      applicationUrl: '',
      instructions: '',
      estimatedDuration: '25-30 mins',
      version: '1.0.0',
      displayOrder: tests.length + 1,
      status: 'ACTIVE'
    });
    setFormErrors({});
    setIsAddModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (test) => {
    setSelectedTest(test);
    setFormData({
      name: test.name || '',
      code: test.code || '',
      shortDescription: test.shortDescription || '',
      detailedDescription: test.detailedDescription || '',
      category: test.category || 'Cognitive Profiling',
      applicationUrl: test.applicationUrl || '',
      instructions: test.instructions || '',
      estimatedDuration: test.estimatedDuration || '25-30 mins',
      version: test.version || '1.0.0',
      displayOrder: test.displayOrder || 0,
      status: test.status || 'ACTIVE'
    });
    setFormErrors({});
    setIsEditModalOpen(true);
  };

  // Open Details Modal
  const handleOpenDetails = async (test) => {
    try {
      const res = await getTestById(test._id || test.code);
      if (res?.success && res?.data) {
        setSelectedTest(res.data);
      } else {
        setSelectedTest(test);
      }
    } catch {
      setSelectedTest(test);
    }
    setIsDetailsModalOpen(true);
  };

  // Handle Create Submit
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setFormSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
        shortDescription: formData.shortDescription.trim(),
        detailedDescription: formData.detailedDescription.trim() || undefined,
        category: formData.category,
        applicationUrl: formData.applicationUrl.trim(),
        instructions: formData.instructions.trim() || undefined,
        estimatedDuration: formData.estimatedDuration.trim() || '25-30 mins',
        version: formData.version.trim() || '1.0.0',
        displayOrder: parseInt(formData.displayOrder, 10) || 0,
        status: formData.status
      };

      const res = await createTest(payload);
      if (res?.success) {
        setIsAddModalOpen(false);
        showToast(`Assessment "${res.data.name}" registered successfully!`);
        fetchTests(1);
      }
    } catch (err) {
      setFormErrors({ submit: err.message || 'Failed to register assessment application.' });
    } finally {
      setFormSubmitting(false);
    }
  };

  // Handle Edit Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setFormSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
        shortDescription: formData.shortDescription.trim(),
        detailedDescription: formData.detailedDescription.trim() || undefined,
        category: formData.category,
        applicationUrl: formData.applicationUrl.trim(),
        instructions: formData.instructions.trim() || undefined,
        estimatedDuration: formData.estimatedDuration.trim() || '25-30 mins',
        version: formData.version.trim() || '1.0.0',
        displayOrder: parseInt(formData.displayOrder, 10) || 0,
        status: formData.status
      };

      const res = await updateTest(selectedTest._id || selectedTest.code, payload);
      if (res?.success) {
        setIsEditModalOpen(false);
        showToast(`Assessment "${res.data.name}" updated successfully.`);
        fetchTests(currentPage);
      }
    } catch (err) {
      setFormErrors({ submit: err.message || 'Failed to update assessment.' });
    } finally {
      setFormSubmitting(false);
    }
  };

  // Handle Status Toggle Confirmation
  const handleConfirmStatusToggle = async () => {
    const { test, targetStatus } = confirmStatusModal;
    if (!test) return;

    try {
      const res = await toggleTestStatus(test._id || test.code, targetStatus);
      if (res?.success) {
        showToast(`Assessment status set to ${res.data.status}`);
        setConfirmStatusModal({ isOpen: false, test: null, targetStatus: null });
        fetchTests(currentPage);
      }
    } catch (err) {
      showToast(err.message || 'Failed to update status.');
    }
  };

  // Handle Archive Confirmation (MAIN_ADMIN only)
  const handleConfirmArchive = async () => {
    const { test } = confirmArchiveModal;
    if (!test) return;

    try {
      const res = await archiveTest(test._id || test.code);
      if (res?.success) {
        showToast(`Assessment "${test.name}" archived.`);
        setConfirmArchiveModal({ isOpen: false, test: null });
        fetchTests(currentPage);
      }
    } catch (err) {
      showToast(err.message || 'Failed to archive assessment.');
    }
  };

  // Copy Application URL to Clipboard
  const handleCopyUrl = (test) => {
    if (!test?.applicationUrl) return;
    navigator.clipboard.writeText(test.applicationUrl);
    setCopiedUrlId(test._id || test.code);
    setTimeout(() => setCopiedUrlId(null), 2500);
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
            <span className="text-xs text-gray-500">• Test Management Module</span>
          </div>
          <h1 className="text-2xl font-bold text-[#153C47] tracking-tight">
            Psychological Assessment Registry
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Register and manage independently deployed psychological evaluation batteries without modifying source code.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 bg-[#00BFA6] hover:bg-[#00a892] text-white font-medium px-5 py-2.5 rounded-xl shadow-xs transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Assessment</span>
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
              placeholder="Search assessment name, code (e.g. PERS-ADULT-01), or description..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-[#153C47] focus:outline-hidden focus:border-[#00BFA6] focus:bg-white transition"
            />
          </div>

          {/* Category Dropdown */}
          <div className="w-full md:w-56">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-[#153C47] focus:outline-hidden focus:border-[#00BFA6] focus:bg-white transition"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="w-full md:w-40">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-[#153C47] focus:outline-hidden focus:border-[#00BFA6] focus:bg-white transition"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>

          {/* Search Button */}
          <button
            type="submit"
            className="px-4 py-2 bg-[#153C47] hover:bg-[#1e4e5c] text-white rounded-lg text-sm font-medium transition cursor-pointer shrink-0"
          >
            Search
          </button>

          {/* Reset / Refresh */}
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setCategoryFilter('All');
              setStatusFilter('ALL');
              setCurrentPage(1);
              fetchTests(1, '', 'All', 'ALL');
            }}
            title="Reset Filters"
            className="p-2 border border-gray-200 text-gray-500 hover:text-[#153C47] hover:bg-gray-50 rounded-lg transition cursor-pointer shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Roster Table / Card View */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#00BFA6] border-t-transparent mb-3"></div>
            <p className="text-sm text-gray-500 font-medium">Loading clinic assessment registry...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center text-red-500">
            <AlertCircle className="w-10 h-10 mx-auto mb-2 text-red-400" />
            <p className="font-semibold">{error}</p>
            <button
              onClick={() => fetchTests(currentPage)}
              className="mt-3 px-4 py-1.5 bg-[#00BFA6] text-white rounded-lg text-xs font-medium cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : tests.length === 0 ? (
          <div className="py-16">
            <AdminEmptyState
              icon={Brain}
              title="No Psychological Assessments Found"
              description="No assessment batteries match your search filters. Click the button below to register a new deployed test application."
              actionLabel="Register Assessment"
              onAction={handleOpenAdd}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Assessment Name & Code</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Application URL</th>
                  <th className="py-3.5 px-4">Duration & Ver</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Registered Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {tests.map((test) => {
                  const isActive = test.status === 'ACTIVE';
                  const isArchived = test.status === 'ARCHIVED';

                  return (
                    <tr
                      key={test._id || test.code}
                      className="hover:bg-gray-50/60 transition group"
                    >
                      {/* Name & Code */}
                      <td className="py-4 px-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-xl bg-[#E5F8F4] text-[#008e7b] shrink-0 mt-0.5">
                            <Brain className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="font-semibold text-[#153C47] block group-hover:text-[#00BFA6] transition">
                              {getFriendlyTestName(test)}
                            </span>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">
                                {getFriendlyTestCode(test)}
                              </span>
                              <span className="text-xs text-gray-500 line-clamp-1 max-w-xs">
                                {sanitizeTestDescription(test.shortDescription)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                          <Layers className="w-3 h-3 text-gray-400" />
                          {test.category}
                        </span>
                      </td>

                      {/* Application URL (Restricted to Staff/Admin) */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1.5 text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded-md border border-gray-200/60 max-w-[200px]">
                            <Lock className="w-3 h-3 text-[#00BFA6] shrink-0" />
                            <span className="truncate font-mono" title={test.applicationUrl}>
                              {test.applicationUrl}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyUrl(test)}
                            title="Copy URL"
                            className="p-1 text-gray-400 hover:text-[#153C47] rounded hover:bg-gray-100 transition cursor-pointer"
                          >
                            {copiedUrlId === (test._id || test.code) ? (
                              <Check className="w-3.5 h-3.5 text-green-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <a
                            href={test.applicationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open Test Application in New Tab"
                            className="p-1 text-gray-400 hover:text-[#00BFA6] rounded hover:bg-[#E5F8F4] transition"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </td>

                      {/* Duration & Version */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="text-xs text-gray-700 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-gray-400" />
                          <span>{test.estimatedDuration || '25-30 mins'}</span>
                        </div>
                        <span className="text-[11px] text-gray-500 font-mono block mt-0.5">
                          v{test.version || '1.0.0'}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            isActive
                              ? 'bg-[#E5F8F4] text-[#008e7b]'
                              : isArchived
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? 'bg-[#00BFA6]' : isArchived ? 'bg-amber-500' : 'bg-gray-400'
                            }`}
                          />
                          {test.status}
                        </span>
                      </td>

                      {/* Registered Date */}
                      <td className="py-4 px-4 whitespace-nowrap text-xs text-gray-500">
                        {test.createdAt ? new Date(test.createdAt).toLocaleDateString() : '--'}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          {/* View Details */}
                          <button
                            onClick={() => handleOpenDetails(test)}
                            title="View Test Details"
                            className="p-1.5 text-gray-400 hover:text-[#153C47] hover:bg-gray-100 rounded-lg transition cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Edit Details */}
                          <button
                            onClick={() => handleOpenEdit(test)}
                            title="Edit Assessment"
                            className="p-1.5 text-gray-400 hover:text-[#00BFA6] hover:bg-[#E5F8F4] rounded-lg transition cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          {/* Toggle Active / Inactive */}
                          {!isArchived && (
                            <button
                              onClick={() =>
                                setConfirmStatusModal({
                                  isOpen: true,
                                  test,
                                  targetStatus: isActive ? 'INACTIVE' : 'ACTIVE'
                                })
                              }
                              title={isActive ? 'Deactivate Assessment' : 'Activate Assessment'}
                              className={`p-1.5 rounded-lg transition cursor-pointer ${
                                isActive
                                  ? 'text-gray-400 hover:text-amber-600 hover:bg-amber-50'
                                  : 'text-gray-400 hover:text-[#00BFA6] hover:bg-[#E5F8F4]'
                              }`}
                            >
                              <Power className="w-4 h-4" />
                            </button>
                          )}

                          {/* Archive (MAIN_ADMIN only) */}
                          {isAdmin && !isArchived && (
                            <button
                              onClick={() => setConfirmArchiveModal({ isOpen: true, test })}
                              title="Archive Assessment"
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                            >
                              <Archive className="w-4 h-4" />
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
        {tests.length > 0 && pagination.totalPages > 1 && (
          <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <div>
              Showing page <strong className="text-[#153C47]">{pagination.page}</strong> of{' '}
              <strong className="text-[#153C47]">{pagination.totalPages}</strong> ({pagination.total} total tests)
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
      {/* MODAL 1: ADD / REGISTER NEW ASSESSMENT                  */}
      {/* ======================================================== */}
      <AdminModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Register New Assessment Application"
        subtitle="Connect an independently deployed psychological battery into the clinic registry."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          {formErrors.submit && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formErrors.submit}</span>
            </div>
          )}

          {/* Test Name & Code */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Assessment Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Adult Personality Assessment"
                className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-hidden ${
                  formErrors.name ? 'border-red-500' : 'border-gray-200 focus:border-[#00BFA6]'
                }`}
              />
              {formErrors.name && <p className="text-red-500 text-[11px] mt-0.5">{formErrors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Unique Test Code / Slug <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                placeholder="e.g. PERS-ADULT-01"
                className={`w-full px-3 py-2 border rounded-lg text-sm font-mono uppercase focus:outline-hidden ${
                  formErrors.code ? 'border-red-500' : 'border-gray-200 focus:border-[#00BFA6]'
                }`}
              />
              {formErrors.code && <p className="text-red-500 text-[11px] mt-0.5">{formErrors.code}</p>}
            </div>
          </div>

          {/* Category & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Clinical Category <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#00BFA6]"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#00BFA6]"
              >
                <option value="ACTIVE">Active (Available for Clinical Staff)</option>
                <option value="INACTIVE">Inactive (Hidden from Testing Batteries)</option>
              </select>
            </div>
          </div>

          {/* Test Application URL (Strict Validation) */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Deployed Test Application URL <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <LinkIcon className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                value={formData.applicationUrl}
                onChange={(e) => setFormData({ ...formData, applicationUrl: e.target.value })}
                placeholder="https://personality-test.bhartihospital.com"
                className={`w-full pl-9 pr-3 py-2 border rounded-lg text-sm font-mono focus:outline-hidden ${
                  formErrors.applicationUrl ? 'border-red-500' : 'border-gray-200 focus:border-[#00BFA6]'
                }`}
              />
            </div>
            {formErrors.applicationUrl ? (
              <p className="text-red-500 text-[11px] mt-0.5">{formErrors.applicationUrl}</p>
            ) : (
              <p className="text-gray-400 text-[11px] mt-0.5">
                Must be a valid HTTPS URL pointing to the independently deployed application.
              </p>
            )}
          </div>

          {/* Short Description */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Short Description <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.shortDescription}
              onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
              placeholder="e.g. Standardized 5-factor psychological profile assessment."
              maxLength={250}
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-hidden ${
                formErrors.shortDescription ? 'border-red-500' : 'border-gray-200 focus:border-[#00BFA6]'
              }`}
            />
            {formErrors.shortDescription && (
              <p className="text-red-500 text-[11px] mt-0.5">{formErrors.shortDescription}</p>
            )}
          </div>

          {/* Detailed Description */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Detailed Description <span className="text-gray-400 font-normal">(Optional)</span>
            </label>
            <textarea
              rows={2}
              value={formData.detailedDescription}
              onChange={(e) => setFormData({ ...formData, detailedDescription: e.target.value })}
              placeholder="Clinical scope, psychometric indicators, and psychiatric indications..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#00BFA6]"
            />
          </div>

          {/* Patient Instructions */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Patient Instructions <span className="text-gray-400 font-normal">(Optional)</span>
            </label>
            <textarea
              rows={2}
              value={formData.instructions}
              onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
              placeholder="Guidelines presented to the patient prior to commencing this assessment..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#00BFA6]"
            />
          </div>

          {/* Duration & Version & Display Order */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Estimated Duration</label>
              <input
                type="text"
                value={formData.estimatedDuration}
                onChange={(e) => setFormData({ ...formData, estimatedDuration: e.target.value })}
                placeholder="25-30 mins"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#00BFA6]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Version</label>
              <input
                type="text"
                value={formData.version}
                onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                placeholder="1.0.0"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono focus:outline-hidden focus:border-[#00BFA6]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Display Order</label>
              <input
                type="number"
                value={formData.displayOrder}
                onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#00BFA6]"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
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
              <span>Register Assessment</span>
            </button>
          </div>
        </form>
      </AdminModal>

      {/* ======================================================== */}
      {/* MODAL 2: EDIT ASSESSMENT                                 */}
      {/* ======================================================== */}
      <AdminModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Edit: ${selectedTest?.name || 'Assessment'}`}
        subtitle={`Update configuration for test code [${selectedTest?.code}]`}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {formErrors.submit && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formErrors.submit}</span>
            </div>
          )}

          {/* Test Name & Code */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Assessment Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#00BFA6]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Test Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono uppercase focus:outline-hidden focus:border-[#00BFA6]"
              />
            </div>
          </div>

          {/* Category & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#00BFA6]"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#00BFA6]"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                {isAdmin && <option value="ARCHIVED">Archived</option>}
              </select>
            </div>
          </div>

          {/* Test URL */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Deployed Application URL <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.applicationUrl}
              onChange={(e) => setFormData({ ...formData, applicationUrl: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono focus:outline-hidden focus:border-[#00BFA6]"
            />
          </div>

          {/* Short Description */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Short Description</label>
            <input
              type="text"
              value={formData.shortDescription}
              onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
              maxLength={250}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#00BFA6]"
            />
          </div>

          {/* Detailed Description */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Detailed Description</label>
            <textarea
              rows={2}
              value={formData.detailedDescription}
              onChange={(e) => setFormData({ ...formData, detailedDescription: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#00BFA6]"
            />
          </div>

          {/* Patient Instructions */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Patient Instructions</label>
            <textarea
              rows={2}
              value={formData.instructions}
              onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#00BFA6]"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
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
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </AdminModal>

      {/* ======================================================== */}
      {/* MODAL 3: VIEW ASSESSMENT DETAILS                         */}
      {/* ======================================================== */}
      <AdminModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        title={selectedTest ? getFriendlyTestName(selectedTest) : 'Assessment Details'}
        subtitle={`Clinical Specifications & Deployment Metadata [${selectedTest ? getFriendlyTestCode(selectedTest) : ''}]`}
        maxWidth="max-w-2xl"
      >
        {selectedTest && (
          <div className="space-y-4">
            {/* Top Stat Pills */}
            <div className="flex flex-wrap items-center gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200/60">
              <span className="text-xs font-bold font-mono px-2 py-1 bg-white border border-gray-200 rounded text-gray-700">
                Code: {getFriendlyTestCode(selectedTest)}
              </span>
              <span className="text-xs px-2.5 py-1 bg-[#E5F8F4] text-[#008e7b] font-medium rounded-full">
                {selectedTest.category}
              </span>
              <span className="text-xs px-2 py-1 bg-white border border-gray-200 rounded text-gray-600">
                ⏱ {selectedTest.estimatedDuration || '25-30 mins'}
              </span>
              <span className="text-xs px-2 py-1 bg-white border border-gray-200 rounded text-gray-600 font-mono">
                v{selectedTest.version || '1.0.0'}
              </span>
              <span
                className={`text-xs px-2.5 py-1 rounded-full font-semibold ml-auto ${
                  selectedTest.status === 'ACTIVE'
                    ? 'bg-green-100 text-green-800'
                    : selectedTest.status === 'ARCHIVED'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {selectedTest.status}
              </span>
            </div>

            {/* Application URL (Secured for Staff/Admin) */}
            <div className="p-3 bg-[#153C47]/5 border border-[#153C47]/10 rounded-xl">
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                Deployed Assessment Application Endpoint
              </label>
              <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-gray-200 font-mono text-xs">
                <span className="truncate text-[#153C47] font-semibold">{selectedTest.applicationUrl}</span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleCopyUrl(selectedTest)}
                    className="p-1 text-gray-500 hover:text-[#153C47] rounded cursor-pointer"
                    title="Copy URL"
                  >
                    {copiedUrlId === (selectedTest._id || selectedTest.code) ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <a
                    href={selectedTest.applicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 text-[#00BFA6] hover:text-[#008e7b] rounded"
                    title="Open in new window"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>

            {/* Short Description */}
            <div>
              <h4 className="text-xs font-bold text-gray-700 uppercase mb-1">Overview / Short Description</h4>
              <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100">
                {selectedTest.shortDescription || 'No description specified.'}
              </p>
            </div>

            {/* Detailed Description */}
            {selectedTest.detailedDescription && (
              <div>
                <h4 className="text-xs font-bold text-gray-700 uppercase mb-1">Clinical Scope & Indications</h4>
                <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100 whitespace-pre-line">
                  {selectedTest.detailedDescription}
                </p>
              </div>
            )}

            {/* Patient Instructions */}
            {selectedTest.instructions && (
              <div>
                <h4 className="text-xs font-bold text-gray-700 uppercase mb-1">Patient Preparatory Instructions</h4>
                <p className="text-sm text-gray-700 bg-[#E5F8F4]/40 p-3 rounded-lg border border-[#00BFA6]/20 whitespace-pre-line">
                  {selectedTest.instructions}
                </p>
              </div>
            )}

            {/* Metadata Footer */}
            <div className="pt-3 border-t border-gray-100 grid grid-cols-2 gap-2 text-xs text-gray-500">
              <div>
                <span className="font-semibold text-gray-700">Created:</span>{' '}
                {selectedTest.createdAt ? new Date(selectedTest.createdAt).toLocaleString() : '--'}
              </div>
              <div className="text-right">
                <span className="font-semibold text-gray-700">Last Modified:</span>{' '}
                {selectedTest.updatedAt ? new Date(selectedTest.updatedAt).toLocaleString() : '--'}
              </div>
            </div>

            {/* Close Button */}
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
      {/* MODAL 4: CONFIRM STATUS TOGGLE                           */}
      {/* ======================================================== */}
      {confirmStatusModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-gray-100 animate-fade-in">
            <div className="flex items-center gap-3 text-amber-600 mb-3">
              <div className="p-2 bg-amber-50 rounded-xl">
                <Power className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#153C47]">
                Confirm Status Change
              </h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Are you sure you want to set assessment{' '}
              <strong className="text-[#153C47]">"{confirmStatusModal.test?.name}"</strong> to{' '}
              <strong className="uppercase text-[#00BFA6]">{confirmStatusModal.targetStatus}</strong>?
              {confirmStatusModal.targetStatus === 'INACTIVE' &&
                ' When inactive, clinical staff will not be able to prescribe this assessment.'}
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setConfirmStatusModal({ isOpen: false, test: null, targetStatus: null })}
                className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmStatusToggle}
                className="px-5 py-2 bg-[#00BFA6] hover:bg-[#00a892] text-white rounded-xl text-sm font-semibold cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 5: CONFIRM ARCHIVE (MAIN_ADMIN ONLY)              */}
      {/* ======================================================== */}
      {confirmArchiveModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-gray-100 animate-fade-in">
            <div className="flex items-center gap-3 text-red-600 mb-3">
              <div className="p-2 bg-red-50 rounded-xl">
                <Archive className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#153C47]">
                Archive Assessment Application
              </h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Are you sure you want to archive{' '}
              <strong className="text-[#153C47]">"{confirmArchiveModal.test?.name}"</strong>?
              Archived assessments are hidden from active clinical batteries and can only be reviewed by Main Administrators.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setConfirmArchiveModal({ isOpen: false, test: null })}
                className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmArchive}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold cursor-pointer"
              >
                Archive Assessment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTestsPage;
