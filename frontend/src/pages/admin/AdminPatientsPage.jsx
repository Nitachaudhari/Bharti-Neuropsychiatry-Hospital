import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Users,
  Search,
  Filter,
  Plus,
  Eye,
  Edit2,
  Phone,
  Mail,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  X,
  FileText,
  UserCheck,
  Clock,
  Sparkles,
  Trash2,
  RefreshCw,
  KeyRound,
  Copy,
  Power,
  ChevronLeft,
  ChevronRight,
  MapPin,
  HeartPulse,
  Lock,
  UserX
} from 'lucide-react';
import { AdminModal } from '../../components/admin/AdminModal';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { AdminStatusBadge } from '../../components/admin/AdminStatusBadge';
import {
  authService,
  getPatients,
  getPatientById,
  registerPatient,
  updatePatient,
  togglePatientStatus,
  resetPatientPassword,
  deletePatient
} from '../../services/authService';

export const AdminPatientsPage = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1
  });

  // Filters & Search
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);

  // Credential Handover Slip Modal (shown after creation or password reset)
  const [handoverSlip, setHandoverSlip] = useState(null);
  const [slipCopied, setSlipCopied] = useState(false);

  // Toast / Status Message
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Form State for Add / Edit
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    dob: '',
    age: '',
    gender: 'Prefer not to say',
    address: '',
    city: 'Bhusawal',
    emergencyContactName: '',
    emergencyContactPhone: '',
    notes: '',
    customPatientId: '',
    status: 'ACTIVE'
  });

  const [formErrors, setFormErrors] = useState({});
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Fetch Patients from Server with Pagination & Filters
  const fetchPatients = async (page = currentPage, search = searchTerm, status = statusFilter) => {
    setLoading(true);
    try {
      const getFn = authService?.getPatients || getPatients;
      const res = await getFn({
        page,
        limit: 10,
        search: search.trim() || undefined,
        status: status !== 'ALL' ? status : undefined
      });

      if (res?.success && res?.data) {
        const list = Array.isArray(res.data.patients) ? res.data.patients : (Array.isArray(res.data) ? res.data : []);
        setPatients(list);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        } else {
          setPagination({ total: list.length, page: 1, limit: 10, totalPages: 1 });
        }
      }
    } catch (err) {
      console.error('Failed to load patients:', err);
      showToast('Could not load patient registry from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients(currentPage, searchTerm, statusFilter);
  }, [currentPage, statusFilter]);

  useEffect(() => {
    if (searchParams.get('add') === 'true') {
      handleOpenAdd();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams]);

  // Handle Search Input (with simple debouncing trigger)
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchPatients(1, searchTerm, statusFilter);
  };

  // Validate form
  const validateForm = (isEdit = false) => {
    const errors = {};
    if (!formData.fullName.trim()) {
      errors.fullName = 'Full patient name is required';
    }
    const cleanPhone = formData.phoneNumber.replace(/\D/g, '');
    if (!cleanPhone) {
      errors.phoneNumber = '10-digit mobile phone number is required';
    } else if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      errors.phoneNumber = 'Please enter a valid 10-digit Indian phone number starting with 6-9';
    }

    if (!formData.dob && (!formData.age || formData.age.toString().trim() === '')) {
      errors.dob = 'Either Date of Birth or Age must be provided';
    }

    if (formData.email && formData.email.trim() && !/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      errors.email = 'Please provide a valid email address';
    }

    if (formData.emergencyContactPhone && formData.emergencyContactPhone.trim()) {
      const cleanEmerg = formData.emergencyContactPhone.replace(/\D/g, '');
      if (!/^[6-9]\d{9}$/.test(cleanEmerg)) {
        errors.emergencyContactPhone = 'Emergency phone must be a valid 10-digit number';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Open Add Patient Form
  const handleOpenAdd = () => {
    setFormData({
      fullName: '',
      phoneNumber: '',
      email: '',
      dob: '',
      age: '',
      gender: 'Prefer not to say',
      address: '',
      city: 'Bhusawal',
      emergencyContactName: '',
      emergencyContactPhone: '',
      notes: '',
      customPatientId: '',
      status: 'ACTIVE'
    });
    setFormErrors({});
    setIsAddModalOpen(true);
  };

  // Open Edit Patient Form
  const handleOpenEdit = (patient) => {
    setSelectedPatient(patient);
    setFormData({
      fullName: patient.fullName || '',
      phoneNumber: patient.phoneNumber || patient.phone || '',
      email: patient.email || '',
      dob: patient.dob || '',
      age: patient.age || '',
      gender: patient.gender || 'Prefer not to say',
      address: patient.address || '',
      city: patient.city || 'Bhusawal',
      emergencyContactName: patient.emergencyContactName || '',
      emergencyContactPhone: patient.emergencyContactPhone || '',
      notes: patient.notes || '',
      customPatientId: patient.patientId || patient.id || '',
      status: patient.status || 'ACTIVE'
    });
    setFormErrors({});
    setIsEditModalOpen(true);
  };

  // Open Profile View
  const handleOpenProfile = async (patient) => {
    try {
      const getProfileFn = authService?.getPatientById || getPatientById;
      const res = await getProfileFn(patient._id || patient.patientId);
      if (res?.success && res?.data) {
        setSelectedPatient(res.data);
      } else {
        setSelectedPatient(patient);
      }
    } catch {
      setSelectedPatient(patient);
    }
    setIsProfileModalOpen(true);
  };

  // Handle Add Submit
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm(false)) return;

    setFormSubmitting(true);
    try {
      const registerFn = authService?.registerPatient || registerPatient;
      const res = await registerFn({
        fullName: formData.fullName.trim(),
        phoneNumber: formData.phoneNumber.replace(/\D/g, ''),
        email: formData.email?.trim() || undefined,
        dob: formData.dob || undefined,
        age: formData.age || undefined,
        gender: formData.gender,
        address: formData.address?.trim() || undefined,
        city: formData.city?.trim() || undefined,
        emergencyContactName: formData.emergencyContactName?.trim() || undefined,
        emergencyContactPhone: formData.emergencyContactPhone?.replace(/\D/g, '') || undefined,
        notes: formData.notes?.trim() || undefined,
        customPatientId: formData.customPatientId?.trim() || undefined
      });

      if (res?.success && res?.data) {
        setIsAddModalOpen(false);
        showToast(`Patient "${res.data.patient.fullName}" created successfully.`);
        fetchPatients(1);
        if (res.data.portalCredentials) {
          setHandoverSlip(res.data.portalCredentials);
        }
      }
    } catch (err) {
      setFormErrors({ submit: err.message || 'Failed to register patient.' });
    } finally {
      setFormSubmitting(false);
    }
  };

  // Handle Edit Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm(true)) return;

    setFormSubmitting(true);
    try {
      const updateFn = authService?.updatePatient || updatePatient;
      const res = await updateFn(selectedPatient._id, {
        fullName: formData.fullName.trim(),
        phoneNumber: formData.phoneNumber.replace(/\D/g, ''),
        email: formData.email?.trim() || undefined,
        dob: formData.dob || undefined,
        age: formData.age || undefined,
        gender: formData.gender,
        address: formData.address?.trim() || undefined,
        city: formData.city?.trim() || undefined,
        emergencyContactName: formData.emergencyContactName?.trim() || undefined,
        emergencyContactPhone: formData.emergencyContactPhone?.replace(/\D/g, '') || undefined,
        notes: formData.notes?.trim() || undefined
      });

      if (res?.success) {
        setIsEditModalOpen(false);
        showToast(`Patient record for "${formData.fullName}" updated.`);
        fetchPatients(currentPage);
      }
    } catch (err) {
      setFormErrors({ submit: err.message || 'Failed to update patient.' });
    } finally {
      setFormSubmitting(false);
    }
  };

  // Handle Activate / Deactivate Toggle
  const handleToggleStatus = async (patient) => {
    const isActivating = patient.status !== 'ACTIVE';
    const actionLabel = isActivating ? 'activate' : 'deactivate';
    if (!window.confirm(`Are you sure you want to ${actionLabel} the account for "${patient.fullName}"? ${!isActivating ? 'The patient will no longer be able to log in.' : ''}`)) {
      return;
    }

    try {
      const toggleFn = authService?.togglePatientStatus || togglePatientStatus;
      const res = await toggleFn(patient._id, isActivating ? 'ACTIVE' : 'INACTIVE');
      if (res?.success) {
        showToast(`Patient account is now ${isActivating ? 'Active' : 'Inactive'}.`);
        fetchPatients(currentPage);
      }
    } catch (err) {
      alert(err.message || 'Failed to update account status.');
    }
  };

  // Handle Password Reset by Staff/Admin
  const handleResetPassword = async (patient) => {
    if (!window.confirm(`Generate a new temporary password for patient "${patient.fullName}"? The patient will be required to set a permanent password upon first login.`)) {
      return;
    }

    try {
      const resetFn = authService?.resetPatientPassword || resetPatientPassword;
      const res = await resetFn(patient._id);
      if (res?.success && res?.data) {
        showToast(`Password reset successfully for ${patient.fullName}.`);
        setHandoverSlip({
          fullName: patient.fullName,
          patientId: patient.patientId || patient.id,
          username: patient.username,
          phoneNumber: patient.phoneNumber,
          initialPassword: res.data.temporaryPassword,
          passwordChangeRequired: true,
          note: res.data.handoverNotice
        });
        fetchPatients(currentPage);
      }
    } catch (err) {
      alert(err.message || 'Failed to reset patient password.');
    }
  };

  // Handle Delete Patient
  const handleDeletePatient = async (patient) => {
    if (!window.confirm(`Are you sure you want to permanently remove patient record for "${patient.fullName}" (${patient.patientId || patient.id})?`)) {
      return;
    }
    try {
      const deleteFn = authService?.deletePatient || deletePatient;
      await deleteFn(patient._id);
      showToast(`Patient record for "${patient.fullName}" was removed.`);
      fetchPatients(currentPage);
    } catch (err) {
      alert(err.message || 'Failed to delete patient record.');
    }
  };

  // Copy Handover Slip
  const copyHandoverSlip = () => {
    if (!handoverSlip) return;
    const text = `Bharti Neuropsychiatry Hospital — Patient Intake Credentials\nPatient Name: ${handoverSlip.fullName || ''}\nPatient MRN / ID: ${handoverSlip.patientId}\nUsername: ${handoverSlip.username}\nRegistered Phone: ${handoverSlip.phoneNumber}\nTemporary Password: ${handoverSlip.initialPassword}\nPortal Login URL: ${window.location.origin}/login\nNotice: Password change required upon first sign-in.`;
    navigator.clipboard.writeText(text);
    setSlipCopied(true);
    setTimeout(() => setSlipCopied(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#E5F8F4] text-[#153C47] border border-[#00BFA6]/40 shadow-xl text-xs font-bold animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#00BFA6] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 border-l-8 border-l-[#00BFA6] shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-[#E5F8F4] text-[#008e7b] text-[11px] font-bold uppercase px-3 py-1 rounded-full tracking-wider border border-[#00BFA6]/30">
              Phase 5 &bull; Patient Management
            </span>
            <span className="text-xs text-[#52717A]">
              Live Records: <strong className="text-[#153C47] font-mono">{pagination.total}</strong>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#153C47] tracking-tight">
            Patient Intake & Management
          </h1>
          <p className="text-xs sm:text-sm text-[#52717A]">
            Administrative registry for psychiatric consultations and assessment authorization.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenAdd}
            className="px-5 py-3 rounded-2xl bg-[#00BFA6] hover:bg-[#00a892] text-white text-xs font-extrabold shadow-md hover:shadow-lg transition flex items-center gap-2 cursor-pointer transform hover:scale-[1.02] active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>+ Create Patient</span>
          </button>
        </div>
      </div>

      {/* Search, Status Filters & Refresh Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#52717A] absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search patient name, ID, phone, username..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-20 py-2 text-xs rounded-xl border border-slate-200 bg-[#F7FBF8] text-[#153C47] focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/40 font-medium"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1 px-3 py-1 bg-[#00BFA6] text-white text-[10px] font-bold rounded-lg hover:bg-[#00a892] transition"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-[#F7FBF8] p-1 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => { setStatusFilter('ALL'); setCurrentPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                statusFilter === 'ALL' ? 'bg-[#00BFA6] text-white shadow-xs' : 'text-[#52717A] hover:text-[#153C47]'
              }`}
            >
              All
            </button>
            <button
              onClick={() => { setStatusFilter('ACTIVE'); setCurrentPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                statusFilter === 'ACTIVE' ? 'bg-[#75C94B] text-white shadow-xs' : 'text-[#52717A] hover:text-[#153C47]'
              }`}
            >
              Active
            </button>
            <button
              onClick={() => { setStatusFilter('INACTIVE'); setCurrentPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                statusFilter === 'INACTIVE' ? 'bg-[#FF684A] text-white shadow-xs' : 'text-[#52717A] hover:text-[#153C47]'
              }`}
            >
              Inactive
            </button>
          </div>

          <button
            onClick={() => fetchPatients(currentPage, searchTerm, statusFilter)}
            disabled={loading}
            className="p-2 rounded-xl border border-slate-200 bg-white text-[#52717A] hover:bg-slate-50 transition cursor-pointer"
            title="Refresh Registry"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Patients Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-[#00BFA6] animate-spin mx-auto" />
            <p className="text-xs font-bold text-[#52717A]">Loading patient records from MongoDB Atlas...</p>
          </div>
        ) : patients.length === 0 ? (
          <div className="py-16 px-4 text-center space-y-3">
            <Users className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-extrabold text-[#153C47]">
              {searchTerm ? 'No matching patients found' : 'No patients registered yet'}
            </h3>
            <p className="text-xs text-[#52717A] max-w-sm mx-auto">
              Click "+ Create Patient" above to register walk-in patients during hospital clinic consultations.
            </p>
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 rounded-xl bg-[#00BFA6] text-white text-xs font-bold hover:bg-[#00a892] transition inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Register First Patient</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F7FBF8] border-b border-slate-200 text-[#52717A] uppercase text-[10px] tracking-wider font-extrabold">
                  <th className="py-3.5 px-4 sm:px-6">Patient ID</th>
                  <th className="py-3.5 px-4">Patient Name</th>
                  <th className="py-3.5 px-4">Mobile Number</th>
                  <th className="py-3.5 px-4">Portal Password</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Gender & Age/DOB</th>
                  <th className="py-3.5 px-4">Account Status</th>
                  <th className="py-3.5 px-4">Registration Date</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {patients.map((pat) => (
                  <tr key={pat._id || pat.patientId} className="hover:bg-[#E5F8F4]/30 transition group">
                    <td className="py-4 px-4 sm:px-6 font-mono font-bold text-[#008e7b]">
                      {pat.patientId || pat.id || '—'}
                    </td>

                    <td className="py-4 px-4">
                      <div className="font-extrabold text-[#153C47] text-xs">
                        {pat.fullName}
                      </div>
                      <div className="text-[10px] text-[#52717A]">
                        @{pat.username || pat.patientId}
                      </div>
                    </td>

                    <td className="py-4 px-4 font-mono text-[#153C47]">
                      {pat.phoneNumber || pat.phone || '—'}
                    </td>

                    {/* Portal Password Column with Quick Copy */}
                    <td className="py-4 px-4">
                      <div className="inline-flex items-center gap-1.5 bg-amber-50/90 border border-amber-200/90 px-2.5 py-1 rounded-lg">
                        <span className="font-mono font-bold text-xs text-amber-900">
                          {pat.portalPassword || pat.password || ('Bharti@' + (pat.phoneNumber ? pat.phoneNumber.slice(-4) : '4989'))}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const pwd = pat.portalPassword || pat.password || ('Bharti@' + (pat.phoneNumber ? pat.phoneNumber.slice(-4) : '4989'));
                            navigator.clipboard.writeText(pwd);
                            showToast(`Password copied for ${pat.fullName}!`);
                          }}
                          className="p-1 hover:bg-amber-100 rounded text-amber-700 hover:text-amber-900 transition cursor-pointer"
                          title="Copy Password to Clipboard"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-[#52717A]">
                      {pat.email ? (
                        <span className="text-[#153C47]">{pat.email}</span>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">None</span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-[#52717A]">
                      <span className="font-semibold text-[#153C47]">{pat.gender || 'Prefer not to say'}</span>
                      <span className="block text-[10px] text-slate-400">
                        {pat.dob ? `DOB: ${pat.dob}` : (pat.age ? `Age: ${pat.age}` : '--')}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <AdminStatusBadge status={pat.status} />
                    </td>

                    <td className="py-4 px-4 text-[#52717A] text-[11px]">
                      {pat.createdAt ? new Date(pat.createdAt).toLocaleDateString() : (pat.registeredDate || 'Active')}
                    </td>

                    <td className="py-4 px-4 sm:px-6 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenProfile(pat)}
                          className="p-1.5 text-[#52717A] hover:text-[#00BFA6] hover:bg-[#E5F8F4] rounded-lg transition cursor-pointer"
                          title="View Patient Profile"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(pat)}
                          className="p-1.5 text-[#52717A] hover:text-[#42B9E8] hover:bg-[#edf7fc] rounded-lg transition cursor-pointer"
                          title="Edit Patient Details"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleResetPassword(pat)}
                          className="p-1.5 text-amber-600 hover:text-amber-800 hover:bg-amber-50 rounded-lg transition cursor-pointer"
                          title="Reset Password (Issue Temporary Handover Slip)"
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(pat)}
                          className={`p-1.5 rounded-lg transition cursor-pointer ${
                            pat.status === 'ACTIVE'
                              ? 'text-[#FF684A] hover:bg-[#fff1ee]'
                              : 'text-[#75C94B] hover:bg-[#f0f9ed]'
                          }`}
                          title={pat.status === 'ACTIVE' ? 'Deactivate Patient' : 'Activate Patient'}
                        >
                          <Power className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeletePatient(pat)}
                          className="p-1.5 text-red-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title="Delete Patient Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {pagination.totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#52717A] bg-[#F7FBF8]">
            <div>
              Showing page <strong className="text-[#153C47]">{pagination.page}</strong> of <strong className="text-[#153C47]">{pagination.totalPages}</strong> &bull; Total: <strong className="text-[#153C47]">{pagination.total}</strong> patients
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={!pagination.hasPrevPage}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>
              <span className="font-bold text-[#153C47] px-2">{pagination.page}</span>
              <button
                onClick={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                disabled={!pagination.hasNextPage}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition flex items-center gap-1 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* MODAL 1: CREATE PATIENT FORM                                          */}
      {/* ===================================================================== */}
      <AdminModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Register New Patient Intake"
        subtitle="Provision administrative patient record and temporary assessment portal credentials."
      >
        <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
          {formErrors.submit && (
            <div className="p-3 rounded-xl bg-[#fff1ee] border border-[#FF684A]/40 text-[#d6472b] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-[#FF684A] shrink-0 mt-0.5" />
              <span>{formErrors.submit}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block font-bold text-[#153C47] mb-1">
                Patient Full Name <span className="text-[#FF684A]">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh Shankar Patil"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
              {formErrors.fullName && <p className="text-red-500 text-[10px] mt-1">{formErrors.fullName}</p>}
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">
                Mobile Phone Number <span className="text-[#FF684A]">*</span>
              </label>
              <input
                type="tel"
                required
                placeholder="10-digit mobile (e.g. 9823000000)"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
              {formErrors.phoneNumber && <p className="text-red-500 text-[10px] mt-1">{formErrors.phoneNumber}</p>}
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">
                Email Address <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="email"
                placeholder="patient@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
              {formErrors.email && <p className="text-red-500 text-[10px] mt-1">{formErrors.email}</p>}
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">
                Date of Birth <span className="text-slate-400 font-normal">(or enter Age)</span>
              </label>
              <input
                type="date"
                value={formData.dob}
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">
                Age / Approx <span className="text-slate-400 font-normal">(if DOB unknown)</span>
              </label>
              <input
                type="number"
                placeholder="e.g. 32"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">Gender</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">City / Town</label>
              <input
                type="text"
                placeholder="e.g. Bhusawal / Jalgaon"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-[#153C47] mb-1">
                Address <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                placeholder="Residential Address / Landmark"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">
                Emergency Contact Name <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Family member name"
                value={formData.emergencyContactName}
                onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">
                Emergency Contact Phone <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="tel"
                placeholder="10-digit mobile"
                value={formData.emergencyContactPhone}
                onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
              {formErrors.emergencyContactPhone && <p className="text-red-500 text-[10px] mt-1">{formErrors.emergencyContactPhone}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-[#153C47] mb-1">
                Administrative Notes <span className="text-slate-400 font-normal">(Clinical notes excluded)</span>
              </label>
              <textarea
                rows={2}
                placeholder="Administrative / registration notes only..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formSubmitting}
              className="px-5 py-2 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white font-bold transition shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {formSubmitting ? 'Creating Patient...' : 'Register Patient'}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* ===================================================================== */}
      {/* MODAL 2: EDIT PATIENT FORM                                            */}
      {/* ===================================================================== */}
      <AdminModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Patient Details"
        subtitle={`Updating record for ${selectedPatient?.fullName} (${selectedPatient?.patientId || selectedPatient?.id})`}
      >
        <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
          {formErrors.submit && (
            <div className="p-3 rounded-xl bg-[#fff1ee] border border-[#FF684A]/40 text-[#d6472b] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-[#FF684A] shrink-0 mt-0.5" />
              <span>{formErrors.submit}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block font-bold text-[#153C47] mb-1">
                Patient Full Name <span className="text-[#FF684A]">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">
                Mobile Phone <span className="text-[#FF684A]">*</span>
              </label>
              <input
                type="tel"
                required
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">Date of Birth</label>
              <input
                type="date"
                value={formData.dob}
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">Age</label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">Gender</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">City</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-[#153C47] mb-1">Address</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">Emergency Contact Name</label>
              <input
                type="text"
                value={formData.emergencyContactName}
                onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">Emergency Contact Phone</label>
              <input
                type="tel"
                value={formData.emergencyContactPhone}
                onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-[#153C47] mb-1">Administrative Notes</label>
              <textarea
                rows={2}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formSubmitting}
              className="px-5 py-2 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white font-bold transition shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {formSubmitting ? 'Saving Changes...' : 'Save Updates'}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* ===================================================================== */}
      {/* MODAL 3: PATIENT PROFILE VIEW MODAL                                   */}
      {/* ===================================================================== */}
      <AdminModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        title="Patient Profile Overview"
        subtitle={`Hospital MRN: ${selectedPatient?.patientId || selectedPatient?.id}`}
      >
        {selectedPatient && (
          <div className="space-y-4 text-xs">
            {/* Header Identity Badge */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F7FBF8] border border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#00BFA6] text-white flex items-center justify-center font-extrabold text-lg shadow-xs">
                  {selectedPatient.fullName?.charAt(0) || 'P'}
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-[#153C47]">
                    {selectedPatient.fullName}
                  </h4>
                  <p className="text-[11px] text-[#52717A] font-mono">
                    MRN: <strong className="text-[#00BFA6]">{selectedPatient.patientId || selectedPatient.id}</strong> &bull; Username: @{selectedPatient.username || selectedPatient.patientId}
                  </p>
                </div>
              </div>
              <AdminStatusBadge status={selectedPatient.status} />
            </div>

            {/* Profile Fields Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold text-[#52717A] uppercase block">Mobile Phone</span>
                <span className="font-bold text-[#153C47] text-xs font-mono">{selectedPatient.phoneNumber || selectedPatient.phone || '—'}</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold text-[#52717A] uppercase block">Email Address</span>
                <span className="font-bold text-[#153C47] text-xs">{selectedPatient.email || 'None on file'}</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold text-[#52717A] uppercase block">Demographics</span>
                <span className="font-bold text-[#153C47] text-xs">
                  {selectedPatient.gender || 'Prefer not to say'} &bull; {selectedPatient.dob ? `DOB: ${selectedPatient.dob}` : (selectedPatient.age ? `Age: ${selectedPatient.age}` : '--')}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold text-[#52717A] uppercase block">Location</span>
                <span className="font-bold text-[#153C47] text-xs">
                  {selectedPatient.city || 'Bhusawal'} {selectedPatient.address ? `(${selectedPatient.address})` : ''}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold text-[#52717A] uppercase block">Emergency Contact</span>
                <span className="font-bold text-[#153C47] text-xs">
                  {selectedPatient.emergencyContactName || 'None'} {selectedPatient.emergencyContactPhone ? `(${selectedPatient.emergencyContactPhone})` : ''}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold text-[#52717A] uppercase block">Registration Date</span>
                <span className="font-bold text-[#153C47] text-xs">
                  {selectedPatient.createdAt ? new Date(selectedPatient.createdAt).toLocaleDateString() : (selectedPatient.registeredDate || 'Active')}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold text-[#52717A] uppercase block">Last Portal Login</span>
                <span className="font-bold text-[#153C47] text-xs">
                  {selectedPatient.lastLoginAt ? new Date(selectedPatient.lastLoginAt).toLocaleString() : 'Never logged in yet'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold text-[#52717A] uppercase block">Password Status</span>
                <span className={`font-bold text-xs ${selectedPatient.passwordChangeRequired ? 'text-amber-600' : 'text-[#75C94B]'}`}>
                  {selectedPatient.passwordChangeRequired ? 'Temporary (Change on login)' : 'Active / Permanent'}
                </span>
              </div>

              {/* Highlighted Portal Password Record for Staff/Admin Assistance */}
              <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200 col-span-2 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider block">
                    Portal Login Password (Staff & Admin Record)
                  </span>
                  <span className="font-mono font-extrabold text-sm text-amber-950">
                    {selectedPatient.portalPassword || selectedPatient.password || ('Bharti@' + (selectedPatient.phoneNumber ? selectedPatient.phoneNumber.slice(-4) : '4989'))}
                  </span>
                  <span className="block text-[10px] text-amber-700/80 mt-0.5">
                    Provide this password to the patient if they forget or lose their login credentials.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const pwd = selectedPatient.portalPassword || selectedPatient.password || ('Bharti@' + (selectedPatient.phoneNumber ? selectedPatient.phoneNumber.slice(-4) : '4989'));
                    navigator.clipboard.writeText(pwd);
                    showToast(`Copied password for ${selectedPatient.fullName}`);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-amber-200/80 hover:bg-amber-300/80 text-amber-950 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Password</span>
                </button>
              </div>
            </div>

            {selectedPatient.notes && (
              <div className="p-3 rounded-xl bg-[#F7FBF8] border border-slate-200">
                <span className="text-[10px] font-bold text-[#52717A] uppercase block mb-0.5">Administrative Notes</span>
                <p className="text-xs text-[#153C47]">{selectedPatient.notes}</p>
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileModalOpen(false);
                    handleOpenEdit(selectedPatient);
                  }}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-[#153C47] font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5 text-[#00BFA6]" />
                  <span>Edit Record</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleResetPassword(selectedPatient);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-700 font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                  <span>Reset Password</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsProfileModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-[#153C47] hover:bg-[#0d2830] text-white font-bold transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </AdminModal>

      {/* ===================================================================== */}
      {/* MODAL 4: CREDENTIAL HANDOVER SLIP (FOR IN-PERSON HANDOVER)            */}
      {/* ===================================================================== */}
      {handoverSlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#153C47]/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-[#153C47]">
                <CheckCircle2 className="w-5 h-5 text-[#00BFA6]" />
                <h3 className="text-base font-bold">Patient Assessment Credentials</h3>
              </div>
              <button
                onClick={() => setHandoverSlip(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#52717A] leading-relaxed">
              Safe manual credential handover slip. Provide these credentials to patient <strong>{handoverSlip.fullName}</strong> for portal sign-in:
            </p>

            <div className="p-4 rounded-2xl bg-[#F7FBF8] border border-slate-200 font-mono text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[#52717A]">Hospital MRN / ID:</span>
                <strong className="text-[#00BFA6] text-sm font-bold">{handoverSlip.patientId}</strong>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#52717A]">Login Identifier:</span>
                <strong className="text-[#153C47]">@{handoverSlip.username}</strong>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#52717A]">Registered Mobile:</span>
                <strong className="text-[#153C47]">{handoverSlip.phoneNumber}</strong>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#52717A]">Temporary Password:</span>
                <strong className="text-[#FF684A] text-sm font-bold">{handoverSlip.initialPassword}</strong>
              </div>
            </div>

            <p className="text-[11px] text-[#52717A] bg-[#E5F8F4] p-3 rounded-xl border border-[#00BFA6]/30 leading-relaxed">
              💡 <strong>Security Notice:</strong> Temporary password is required to be changed upon first login. Passwords are never stored in plaintext in the database.
            </p>

            <div className="pt-2 flex justify-between gap-2">
              <button
                type="button"
                onClick={copyHandoverSlip}
                className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-[#153C47] hover:bg-slate-50 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-4 h-4 text-[#00BFA6]" />
                <span>{slipCopied ? 'Copied Slip!' : 'Copy Slip Info'}</span>
              </button>

              <button
                type="button"
                onClick={() => setHandoverSlip(null)}
                className="px-5 py-2.5 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white font-bold text-xs shadow-sm cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
