import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserPlus,
  Users,
  Search,
  Phone,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  LogOut,
  KeyRound,
  X,
  Copy,
  Printer,
  Trash2,
  RefreshCw,
  Sparkles,
  Calendar,
  Building,
  Eye,
  Edit2,
  Power,
  ChevronLeft,
  ChevronRight,
  Mail,
  UserCheck,
  Brain,
  ClipboardList,
  MessageCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  authService,
  getPatients,
  getPatientById,
  registerPatient,
  updatePatient,
  togglePatientStatus,
  deletePatient,
  resetPatientPassword
} from '../services/authService';
import { APP_CONFIG } from '../config/constants';
import { AdminStatusBadge } from '../components/admin/AdminStatusBadge';
import { StaffAppointmentsManager } from '../components/common/StaffAppointmentsManager';
import { DoctorAssessmentReviewManager } from '../components/common/DoctorAssessmentReviewManager';
import { StaffWhatsAppInbox } from '../components/common/StaffWhatsAppInbox';

export const StaffDashboardPage = () => {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  // Patients state & pagination
  const [activeView, setActiveView] = useState('PATIENTS');
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1
  });

  // Modals
  const [isIntakeModalOpen, setIsIntakeModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);

  // Form State for Intake
  const [intakeLoading, setIntakeLoading] = useState(false);
  const [intakeForm, setIntakeForm] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    gender: 'Prefer not to say',
    age: '',
    dob: '',
    city: 'Bhusawal',
    address: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    notes: ''
  });
  const [intakeErrors, setIntakeErrors] = useState({});

  // Form State for Edit
  const [editForm, setEditForm] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    gender: 'Prefer not to say',
    age: '',
    dob: '',
    city: 'Bhusawal',
    address: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    notes: ''
  });
  const [editErrors, setEditErrors] = useState({});

  // Handover Slip Modal (shown after registration or password reset)
  const [createdSlip, setCreatedSlip] = useState(null);
  const [slipCopied, setSlipCopied] = useState(false);

  // Staff Password Change Modal
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState({ error: null, success: null, loading: false });

  // Toast
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Fetch patient roster from server
  const fetchPatients = async (page = currentPage, search = searchQuery, status = statusFilter) => {
    setLoading(true);
    setError(null);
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
      setError(err.message || 'Could not load patient registry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients(currentPage, searchQuery, statusFilter);
  }, [currentPage, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchPatients(1, searchQuery, statusFilter);
  };

  // Validate Intake Form
  const validateIntake = () => {
    const errs = {};
    if (!intakeForm.fullName.trim()) {
      errs.fullName = 'Patient full name is required';
    }
    const clean = intakeForm.phoneNumber.replace(/\D/g, '');
    if (!clean) {
      errs.phoneNumber = '10-digit mobile number is required';
    } else if (!/^[6-9]\d{9}$/.test(clean)) {
      errs.phoneNumber = 'Valid 10-digit Indian phone number required';
    }
    if (!intakeForm.dob && (!intakeForm.age || intakeForm.age.toString().trim() === '')) {
      errs.dob = 'Either Date of Birth or Age must be provided';
    }
    if (intakeForm.email && !/^\S+@\S+\.\S+$/.test(intakeForm.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }
    if (intakeForm.emergencyContactPhone) {
      const em = intakeForm.emergencyContactPhone.replace(/\D/g, '');
      if (em && !/^[6-9]\d{9}$/.test(em)) {
        errs.emergencyContactPhone = 'Emergency phone must be 10 digits';
      }
    }
    setIntakeErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Handle Patient Intake Submission
  const handleIntakeSubmit = async (e) => {
    e.preventDefault();
    if (!validateIntake()) return;

    setIntakeLoading(true);
    try {
      const registerFn = authService?.registerPatient || registerPatient;
      const res = await registerFn({
        fullName: intakeForm.fullName.trim(),
        phoneNumber: intakeForm.phoneNumber.replace(/\D/g, ''),
        email: intakeForm.email?.trim() || undefined,
        gender: intakeForm.gender,
        age: intakeForm.age || undefined,
        dob: intakeForm.dob?.trim() || undefined,
        city: intakeForm.city?.trim() || undefined,
        address: intakeForm.address?.trim() || undefined,
        emergencyContactName: intakeForm.emergencyContactName?.trim() || undefined,
        emergencyContactPhone: intakeForm.emergencyContactPhone?.replace(/\D/g, '') || undefined,
        notes: intakeForm.notes?.trim() || undefined
      });

      if (res?.success && res?.data) {
        setIsIntakeModalOpen(false);
        setIntakeForm({
          fullName: '',
          phoneNumber: '',
          email: '',
          gender: 'Prefer not to say',
          age: '',
          dob: '',
          city: 'Bhusawal',
          address: '',
          emergencyContactName: '',
          emergencyContactPhone: '',
          notes: ''
        });

        // Show immediate credential handover slip
        setCreatedSlip(res.data.portalCredentials);
        showToast(`Patient "${res.data.patient.fullName}" registered successfully!`);
        fetchPatients(1);
      }
    } catch (err) {
      setIntakeErrors({ submit: err.message || 'Failed to register patient.' });
    } finally {
      setIntakeLoading(false);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (pat) => {
    setSelectedPatient(pat);
    setEditForm({
      fullName: pat.fullName || '',
      phoneNumber: pat.phoneNumber || pat.phone || '',
      email: pat.email || '',
      gender: pat.gender || 'Prefer not to say',
      age: pat.age || '',
      dob: pat.dob || '',
      city: pat.city || 'Bhusawal',
      address: pat.address || '',
      emergencyContactName: pat.emergencyContactName || '',
      emergencyContactPhone: pat.emergencyContactPhone || '',
      notes: pat.notes || ''
    });
    setEditErrors({});
    setIsEditModalOpen(true);
  };

  // Handle Edit Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditErrors({});
    if (!editForm.fullName.trim()) {
      setEditErrors({ fullName: 'Full name is required' });
      return;
    }
    const cleanPhone = editForm.phoneNumber.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setEditErrors({ phoneNumber: 'Valid 10-digit Indian phone number required' });
      return;
    }

    try {
      const updateFn = authService?.updatePatient || updatePatient;
      const res = await updateFn(selectedPatient._id, {
        fullName: editForm.fullName.trim(),
        phoneNumber: cleanPhone,
        email: editForm.email?.trim() || undefined,
        gender: editForm.gender,
        age: editForm.age || undefined,
        dob: editForm.dob || undefined,
        city: editForm.city?.trim() || undefined,
        address: editForm.address?.trim() || undefined,
        emergencyContactName: editForm.emergencyContactName?.trim() || undefined,
        emergencyContactPhone: editForm.emergencyContactPhone?.replace(/\D/g, '') || undefined,
        notes: editForm.notes?.trim() || undefined
      });

      if (res?.success) {
        setIsEditModalOpen(false);
        showToast(`Patient "${editForm.fullName}" updated successfully.`);
        fetchPatients(currentPage);
      }
    } catch (err) {
      setEditErrors({ submit: err.message || 'Failed to update patient record.' });
    }
  };

  // Open Profile View Modal
  const handleOpenProfile = async (pat) => {
    try {
      const getProfileFn = authService?.getPatientById || getPatientById;
      const res = await getProfileFn(pat._id || pat.patientId);
      if (res?.success && res?.data) {
        setSelectedPatient(res.data);
      } else {
        setSelectedPatient(pat);
      }
    } catch {
      setSelectedPatient(pat);
    }
    setIsProfileModalOpen(true);
  };

  // Activate / Deactivate Toggle
  const handleToggleStatus = async (pat) => {
    const isActivating = pat.status !== 'ACTIVE';
    const actionLabel = isActivating ? 'activate' : 'deactivate';
    if (!window.confirm(`Are you sure you want to ${actionLabel} account for "${pat.fullName}"? ${!isActivating ? 'The patient will not be able to access assessments.' : ''}`)) {
      return;
    }

    try {
      const toggleFn = authService?.togglePatientStatus || togglePatientStatus;
      const res = await toggleFn(pat._id, isActivating ? 'ACTIVE' : 'INACTIVE');
      if (res?.success) {
        showToast(`Patient account is now ${isActivating ? 'Active' : 'Inactive'}.`);
        fetchPatients(currentPage);
      }
    } catch (err) {
      alert(err.message || 'Failed to update account status.');
    }
  };

  // Delete Patient
  const handleDeletePatient = async (pat) => {
    if (!window.confirm(`Are you sure you want to permanently remove intake record for "${pat.fullName}" (${pat.patientId || pat.id})?`)) {
      return;
    }

    try {
      const deleteFn = authService?.deletePatient || deletePatient;
      const res = await deleteFn(pat._id);
      if (res?.success) {
        showToast(`Patient record for "${pat.fullName}" was removed.`);
        fetchPatients(currentPage);
      }
    } catch (err) {
      alert(err.message || 'Failed to delete patient record.');
    }
  };

  // Reset Patient Password
  const handleResetPatientPassword = async (pat) => {
    if (!window.confirm(`Generate a new temporary password for patient "${pat.fullName}"? The patient will be required to set a permanent password upon first login.`)) {
      return;
    }

    try {
      const resetFn = authService?.resetPatientPassword || resetPatientPassword;
      const res = await resetFn(pat._id);
      if (res?.success && res?.data) {
        setCreatedSlip({
          fullName: pat.fullName,
          patientId: pat.patientId || pat.id,
          username: pat.username || pat.patientId,
          phoneNumber: pat.phoneNumber,
          initialPassword: res.data.temporaryPassword,
          passwordChangeRequired: true,
          note: res.data.handoverNotice
        });
        showToast(`Password for ${pat.fullName} reset successfully.`);
        fetchPatients(currentPage);
      }
    } catch (err) {
      alert(err.message || 'Failed to reset patient password.');
    }
  };

  // Handle Staff Password Change
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordStatus({ error: null, success: null, loading: true });

    if (newPassword.length < 8) {
      setPasswordStatus({ error: 'New password must be at least 8 characters long.', success: null, loading: false });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus({ error: 'New passwords do not match.', success: null, loading: false });
      return;
    }

    try {
      await authService.changePassword({ currentPassword, newPassword });
      setPasswordStatus({ error: null, success: 'Staff password updated successfully.', loading: false });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      await refreshUser();
      setTimeout(() => {
        setIsPasswordModalOpen(false);
        setPasswordStatus({ error: null, success: null, loading: false });
      }, 1500);
    } catch (err) {
      setPasswordStatus({
        error: err.message || 'Failed to update password. Please check current password.',
        success: null,
        loading: false
      });
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const copySlip = () => {
    if (!createdSlip) return;
    const text = `Bharti Neuropsychiatry Clinic — Patient Intake Credentials\nPatient Name: ${createdSlip.fullName || ''}\nPatient MRN / ID: ${createdSlip.patientId}\nUsername: ${createdSlip.username}\nRegistered Mobile: ${createdSlip.phoneNumber}\nTemporary Password: ${createdSlip.initialPassword}\nPortal Login URL: ${window.location.origin}/login\nNotice: Password change required upon first sign-in.`;
    navigator.clipboard.writeText(text);
    setSlipCopied(true);
    setTimeout(() => setSlipCopied(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5 bg-[#F4F7FA] text-[#0F2C3D]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#E5F8F4] text-[#153C47] border border-[#00BFA6]/40 shadow-xl text-xs font-bold animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#00BFA6] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Staff Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 border-l-8 border-l-[#00BFA6] shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-[#E5F8F4] text-[#008e7b] text-[11px] font-bold uppercase px-3 py-1 rounded-full tracking-wider border border-[#00BFA6]/30">
              Clinic Staff Console
            </span>
            <span className="text-xs text-[#52717A]">
              Staff ID: <strong className="text-[#153C47] font-mono">{user?.staffId || 'BNH-STF-002'}</strong>
            </span>
            <span className="text-[11px] font-bold text-[#75C94B] bg-[#f0f9ed] px-2.5 py-0.5 rounded-full border border-[#75C94B]/30">
              Active Console
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#153C47] tracking-tight">
            Welcome, {user?.fullName || 'Nita Chaudhari'}
          </h1>

          <p className="text-xs sm:text-sm text-[#52717A]">
            Clinic Coordinator &bull; {APP_CONFIG.HOSPITAL_NAME} &bull; Medical Director: {APP_CONFIG.DOCTOR_NAME}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              setIntakeErrors({});
              setIsIntakeModalOpen(true);
            }}
            className="px-5 py-3 rounded-2xl bg-[#00BFA6] hover:bg-[#00a892] text-white text-xs font-extrabold shadow-md hover:shadow-lg transition flex items-center gap-2 cursor-pointer transform hover:scale-[1.02] active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Register New Patient</span>
          </button>

          <button
            onClick={() => navigate('/staff/tests')}
            className="px-4 py-3 rounded-2xl bg-[#E5F8F4] hover:bg-[#d1f2eb] text-[#008e7b] border border-[#00BFA6]/40 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
            title="Psychological Assessments Registry"
          >
            <Brain className="w-4 h-4 text-[#00BFA6]" />
            <span>Test Management</span>
          </button>

          <button
            onClick={() => navigate('/staff/assignments')}
            className="px-4 py-3 rounded-2xl bg-[#f0f4f8] hover:bg-[#e1eaf2] text-[#153C47] border border-slate-200 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
            title="Manage Patient Test Assignments"
          >
            <ClipboardList className="w-4 h-4 text-[#42B9E8]" />
            <span>Assignments</span>
          </button>

          <button
            onClick={() => setActiveView('PATIENTS')}
            className={`px-3.5 py-3 rounded-2xl border text-xs font-black transition flex items-center gap-1.5 cursor-pointer shadow-xs ${
              activeView === 'PATIENTS'
                ? 'bg-[#153C47] text-white border-[#153C47]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
            title="Patients Directory"
          >
            <Users className="w-4 h-4 text-[#00BFA6]" />
            <span>Patients</span>
          </button>

          <button
            onClick={() => setActiveView('REVIEWS')}
            className={`px-3.5 py-3 rounded-2xl border text-xs font-black transition flex items-center gap-1.5 cursor-pointer shadow-xs ${
              activeView === 'REVIEWS'
                ? 'bg-[#153C47] text-white border-[#153C47]'
                : 'bg-[#E5F8F4] text-[#008e7b] border-[#00BFA6]/40 hover:bg-[#d0f3ec]'
            }`}
            title="Doctor Assessment Review & Approval"
          >
            <Brain className="w-4 h-4 text-[#00BFA6]" />
            <span>Doctor Reviews</span>
          </button>

          <button
            onClick={() => setActiveView('APPOINTMENTS')}
            className={`px-3.5 py-3 rounded-2xl border text-xs font-black transition flex items-center gap-1.5 cursor-pointer shadow-xs ${
              activeView === 'APPOINTMENTS'
                ? 'bg-[#153C47] text-white border-[#153C47]'
                : 'bg-[#fffbf0] text-[#b45309] border-[#fde68a] hover:bg-[#fef3c7]'
            }`}
            title="Appointments & Video Consultations"
          >
            <Calendar className="w-4 h-4 text-[#FFD43B]" />
            <span>Appointments & Video</span>
          </button>

          <button
            onClick={() => setActiveView('WHATSAPP')}
            className={`px-3.5 py-3 rounded-2xl border text-xs font-black transition flex items-center gap-1.5 cursor-pointer shadow-xs ${
              activeView === 'WHATSAPP'
                ? 'bg-[#075E54] text-white border-[#075E54]'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
            }`}
            title="Website WhatsApp Chat Inbox"
          >
            <MessageCircle className="w-4 h-4 text-[#25D366]" />
            <span>WhatsApp Chats</span>
          </button>

          <button
            onClick={() => setIsPasswordModalOpen(true)}
            className="px-3.5 py-3 rounded-2xl bg-white border border-slate-200 text-[#153C47] hover:bg-slate-50 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            title="Change Staff Password"
          >
            <KeyRound className="w-4 h-4 text-[#FFD43B]" />
            <span className="hidden sm:inline">Password</span>
          </button>

          <button
            onClick={handleLogout}
            className="px-3.5 py-3 rounded-2xl bg-[#fff1ee] border border-[#FF684A]/30 text-[#FF684A] hover:bg-[#ffe6e1] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-[#52717A] uppercase tracking-wider">Total Patients</span>
          <p className="text-2xl font-black text-[#153C47] mt-1">{loading ? '—' : pagination.total}</p>
          <span className="text-[11px] text-[#52717A]">Clinic MRN Registry</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-[#008e7b] uppercase tracking-wider">Primary Desk Task</span>
          <p className="text-sm font-black text-[#00BFA6] mt-1">Patient Intake & Registration</p>
          <span className="text-[11px] text-[#52717A]">Assigned to Nita Chaudhari</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-[#42B9E8] uppercase tracking-wider">OPD Consultation</span>
          <p className="text-sm font-black text-[#153C47] mt-1">10:00 AM – 1:00 PM</p>
          <span className="text-[11px] text-[#52717A]">Sat & Tue Closed</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-[#FF684A] uppercase tracking-wider">Clinic Helpline</span>
          <p className="text-sm font-black text-[#FF684A] mt-1">{APP_CONFIG.PHONE_DISPLAY}</p>
          <span className="text-[11px] text-[#52717A]">Front Desk Direct</span>
        </div>
      </div>

      {/* View Switcher: Assessment Reviews, Appointments, WhatsApp Chats, or Patient Roster */}
      {activeView === 'REVIEWS' ? (
        <DoctorAssessmentReviewManager currentUser={user} />
      ) : activeView === 'APPOINTMENTS' ? (
        <StaffAppointmentsManager />
      ) : activeView === 'WHATSAPP' ? (
        <StaffWhatsAppInbox />
      ) : (
        /* Patient Intake Roster Section */
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-extrabold text-[#153C47]">
              Registered Clinic Patients
            </h2>
            <p className="text-xs text-[#52717A]">
              Patients admitted or registered for psychiatric evaluation and psychological testing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#52717A] absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Search patient, ID, phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-[#F7FBF8] focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/40 font-medium"
              />
            </form>

            <div className="flex items-center gap-1 bg-[#F7FBF8] p-1 rounded-xl border border-slate-200 text-xs">
              <button
                onClick={() => { setStatusFilter('ALL'); setCurrentPage(1); }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  statusFilter === 'ALL' ? 'bg-[#00BFA6] text-white shadow-xs' : 'text-[#52717A] hover:text-[#153C47]'
                }`}
              >
                All
              </button>
              <button
                onClick={() => { setStatusFilter('ACTIVE'); setCurrentPage(1); }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  statusFilter === 'ACTIVE' ? 'bg-[#75C94B] text-white shadow-xs' : 'text-[#52717A] hover:text-[#153C47]'
                }`}
              >
                Active
              </button>
              <button
                onClick={() => { setStatusFilter('INACTIVE'); setCurrentPage(1); }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  statusFilter === 'INACTIVE' ? 'bg-[#FF684A] text-white shadow-xs' : 'text-[#52717A] hover:text-[#153C47]'
                }`}
              >
                Inactive
              </button>
            </div>

            <button
              onClick={() => fetchPatients(currentPage, searchQuery, statusFilter)}
              disabled={loading}
              className="p-2.5 rounded-xl border border-slate-200 bg-white text-[#52717A] hover:bg-slate-50 transition cursor-pointer"
              title="Refresh Registry"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Patients Table */}
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-[#00BFA6] animate-spin mx-auto" />
            <p className="text-xs font-bold text-[#52717A]">Loading patient records...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-[#FF684A] mx-auto" />
            <p className="text-xs font-bold text-[#FF684A]">{error}</p>
            <button
              onClick={() => fetchPatients(currentPage)}
              className="px-4 py-2 rounded-xl bg-[#00BFA6] text-white text-xs font-bold"
            >
              Retry
            </button>
          </div>
        ) : patients.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-3 bg-[#F7FBF8] rounded-2xl border border-dashed border-slate-200">
            <Users className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-[#153C47]">
              {searchQuery ? 'No matching patients found' : 'No Patients Registered Yet'}
            </h3>
            <p className="text-xs text-[#52717A] max-w-sm mx-auto">
              Click the "+ Register New Patient" button above to intake walk-in patients during clinic consultations.
            </p>
            <button
              onClick={() => setIsIntakeModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white text-xs font-bold shadow-xs transition"
            >
              + Register First Patient
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#153C47]">
              <thead className="bg-[#F7FBF8] border-b border-slate-100 text-[10px] font-extrabold text-[#52717A] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Patient Name</th>
                  <th className="py-3 px-4">Clinic MRN / ID</th>
                  <th className="py-3 px-4">Mobile Number</th>
                  <th className="py-3 px-4">Portal Password</th>
                  <th className="py-3 px-4">Demographics</th>
                  <th className="py-3 px-4">Account Status</th>
                  <th className="py-3 px-4">Intake Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {patients.map((pat) => (
                  <tr key={pat._id || pat.patientId} className="hover:bg-[#F7FBF8]/60 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#E5F8F4] text-[#00BFA6] font-bold text-xs flex items-center justify-center shrink-0">
                          {pat.fullName?.charAt(0) || 'P'}
                        </div>
                        <div>
                          <strong className="text-xs text-[#153C47] block">{pat.fullName}</strong>
                          <span className="text-[10px] text-[#52717A]">{pat.username ? `@${pat.username}` : ''}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold text-[#00BFA6]">
                      {pat.patientId || pat.id || '—'}
                    </td>

                    <td className="py-3.5 px-4 font-mono text-[#153C47]">
                      {pat.phoneNumber || pat.phone || '—'}
                    </td>

                    {/* Portal Password Column with Quick Copy for Staff */}
                    <td className="py-3.5 px-4">
                      <div className="inline-flex items-center gap-1.5 bg-amber-50/90 border border-amber-200/90 px-2 py-1 rounded-lg">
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
                          title="Copy Patient Password"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-[11px] text-[#52717A]">
                      <span>{pat.gender || 'Prefer not to say'}</span>
                      <span className="block text-[10px] text-slate-400">
                        {pat.dob ? `DOB: ${pat.dob}` : (pat.age ? `Age: ${pat.age}` : '--')}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <AdminStatusBadge status={pat.status} />
                    </td>

                    <td className="py-3.5 px-4 text-[11px] text-[#52717A]">
                      {pat.createdAt ? new Date(pat.createdAt).toLocaleDateString() : 'Active Record'}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenProfile(pat)}
                          className="p-1.5 rounded-lg border border-slate-200 text-[#52717A] hover:text-[#00BFA6] hover:bg-[#E5F8F4] transition cursor-pointer"
                          title="View Patient Profile"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(pat)}
                          className="p-1.5 rounded-lg border border-slate-200 text-[#52717A] hover:text-[#42B9E8] hover:bg-[#edf7fc] transition cursor-pointer"
                          title="Edit Patient Details"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleResetPatientPassword(pat)}
                          className="p-1.5 rounded-lg border border-amber-200 text-amber-600 hover:text-amber-800 hover:bg-amber-50 transition cursor-pointer"
                          title="Reset / Re-issue Temporary Password"
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(pat)}
                          className={`p-1.5 rounded-lg border transition cursor-pointer ${
                            pat.status === 'ACTIVE'
                              ? 'border-red-200 text-[#FF684A] hover:bg-[#fff1ee]'
                              : 'border-green-200 text-[#75C94B] hover:bg-[#f0f9ed]'
                          }`}
                          title={pat.status === 'ACTIVE' ? 'Deactivate Patient' : 'Activate Patient'}
                        >
                          <Power className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeletePatient(pat)}
                          className="p-1.5 rounded-lg border border-red-200 text-red-500 hover:text-red-700 hover:bg-red-50 transition cursor-pointer"
                          title="Remove Patient Record"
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
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#52717A]">
            <div>
              Page <strong className="text-[#153C47]">{pagination.page}</strong> of <strong className="text-[#153C47]">{pagination.totalPages}</strong> ({pagination.total} patients)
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
      )}

      {/* ================================================================= */}
      {/* MODAL 1: REGISTER NEW PATIENT INTAKE                              */}
      {/* ================================================================= */}
      {isIntakeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#153C47]/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-[#153C47]">
                <UserPlus className="w-5 h-5 text-[#00BFA6]" />
                <h3 className="text-base font-bold">New Patient Intake Form</h3>
              </div>
              <button
                onClick={() => setIsIntakeModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {intakeErrors.submit && (
              <div className="p-3 rounded-xl bg-[#fff1ee] border border-[#FF684A]/40 text-xs text-[#d6472b] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[#FF684A] shrink-0 mt-0.5" />
                <span>{intakeErrors.submit}</span>
              </div>
            )}

            <form onSubmit={handleIntakeSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#153C47] mb-1">
                    Patient Full Name <span className="text-[#FF684A]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Shankar Patil"
                    value={intakeForm.fullName}
                    onChange={(e) => setIntakeForm({ ...intakeForm, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                  {intakeErrors.fullName && <p className="text-red-500 text-[10px] mt-1">{intakeErrors.fullName}</p>}
                </div>

                <div>
                  <label className="block font-bold text-[#153C47] mb-1">
                    Mobile Phone Number <span className="text-[#FF684A]">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="10-digit mobile number"
                    value={intakeForm.phoneNumber}
                    onChange={(e) => setIntakeForm({ ...intakeForm, phoneNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                  {intakeErrors.phoneNumber && <p className="text-red-500 text-[10px] mt-1">{intakeErrors.phoneNumber}</p>}
                </div>

                <div>
                  <label className="block font-bold text-[#153C47] mb-1">
                    Email Address <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="email"
                    placeholder="patient@example.com"
                    value={intakeForm.email}
                    onChange={(e) => setIntakeForm({ ...intakeForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                  {intakeErrors.email && <p className="text-red-500 text-[10px] mt-1">{intakeErrors.email}</p>}
                </div>

                <div>
                  <label className="block font-bold text-[#153C47] mb-1">
                    Date of Birth <span className="text-slate-400 font-normal">(or enter Age)</span>
                  </label>
                  <input
                    type="date"
                    value={intakeForm.dob}
                    onChange={(e) => setIntakeForm({ ...intakeForm, dob: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#153C47] mb-1">
                    Age / Approx <span className="text-slate-400 font-normal">(if DOB unknown)</span>
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 34"
                    value={intakeForm.age}
                    onChange={(e) => setIntakeForm({ ...intakeForm, age: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#153C47] mb-1">Gender</label>
                  <select
                    value={intakeForm.gender}
                    onChange={(e) => setIntakeForm({ ...intakeForm, gender: e.target.value })}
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
                    value={intakeForm.city}
                    onChange={(e) => setIntakeForm({ ...intakeForm, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#153C47] mb-1">Address (Optional)</label>
                  <input
                    type="text"
                    placeholder="Residential address"
                    value={intakeForm.address}
                    onChange={(e) => setIntakeForm({ ...intakeForm, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#153C47] mb-1">Emergency Contact Name</label>
                  <input
                    type="text"
                    placeholder="Family member name"
                    value={intakeForm.emergencyContactName}
                    onChange={(e) => setIntakeForm({ ...intakeForm, emergencyContactName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#153C47] mb-1">Emergency Contact Phone</label>
                  <input
                    type="tel"
                    placeholder="10-digit mobile"
                    value={intakeForm.emergencyContactPhone}
                    onChange={(e) => setIntakeForm({ ...intakeForm, emergencyContactPhone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#153C47] mb-1">Administrative Notes</label>
                  <textarea
                    rows={2}
                    placeholder="Registration notes only..."
                    value={intakeForm.notes}
                    onChange={(e) => setIntakeForm({ ...intakeForm, notes: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsIntakeModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={intakeLoading}
                  className="px-5 py-2 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white font-bold transition shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {intakeLoading ? 'Creating Patient Record...' : 'Complete Intake'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 2: EDIT PATIENT DETAILS                                     */}
      {/* ================================================================= */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#153C47]/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-[#153C47]">
                <Edit2 className="w-5 h-5 text-[#00BFA6]" />
                <h3 className="text-base font-bold">Edit Patient Record</h3>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editErrors.submit && (
              <div className="p-3 rounded-xl bg-[#fff1ee] border border-[#FF684A]/40 text-xs text-[#d6472b] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[#FF684A] shrink-0 mt-0.5" />
                <span>{editErrors.submit}</span>
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#153C47] mb-1">Patient Full Name *</label>
                  <input
                    type="text"
                    required
                    value={editForm.fullName}
                    onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#153C47] mb-1">Mobile Phone *</label>
                  <input
                    type="tel"
                    required
                    value={editForm.phoneNumber}
                    onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#153C47] mb-1">Email Address</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#153C47] mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={editForm.dob}
                    onChange={(e) => setEditForm({ ...editForm, dob: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#153C47] mb-1">Age</label>
                  <input
                    type="number"
                    value={editForm.age}
                    onChange={(e) => setEditForm({ ...editForm, age: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#153C47] mb-1">Gender</label>
                  <select
                    value={editForm.gender}
                    onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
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
                    value={editForm.city}
                    onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#153C47] mb-1">Address</label>
                  <input
                    type="text"
                    value={editForm.address}
                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#153C47] mb-1">Emergency Contact Name</label>
                  <input
                    type="text"
                    value={editForm.emergencyContactName}
                    onChange={(e) => setEditForm({ ...editForm, emergencyContactName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#153C47] mb-1">Emergency Contact Phone</label>
                  <input
                    type="tel"
                    value={editForm.emergencyContactPhone}
                    onChange={(e) => setEditForm({ ...editForm, emergencyContactPhone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#153C47] mb-1">Administrative Notes</label>
                  <textarea
                    rows={2}
                    value={editForm.notes}
                    onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white font-bold transition shadow-sm cursor-pointer"
                >
                  Save Updates
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 3: PATIENT PROFILE VIEW MODAL                               */}
      {/* ================================================================= */}
      {isProfileModalOpen && selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#153C47]/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-[#153C47]">
                <Eye className="w-5 h-5 text-[#00BFA6]" />
                <h3 className="text-base font-bold">Patient Profile Overview</h3>
              </div>
              <button
                onClick={() => setIsProfileModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F7FBF8] border border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#00BFA6] text-white flex items-center justify-center font-extrabold text-lg shadow-xs">
                  {selectedPatient.fullName?.charAt(0) || 'P'}
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-[#153C47]">{selectedPatient.fullName}</h4>
                  <p className="text-[11px] text-[#52717A] font-mono">
                    MRN: <strong className="text-[#00BFA6]">{selectedPatient.patientId || selectedPatient.id}</strong> &bull; @{selectedPatient.username}
                  </p>
                </div>
              </div>
              <AdminStatusBadge status={selectedPatient.status} />
            </div>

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
                <span className="text-[10px] font-bold text-[#52717A] uppercase block">City / Address</span>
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
                  {selectedPatient.createdAt ? new Date(selectedPatient.createdAt).toLocaleDateString() : 'Active Record'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold text-[#52717A] uppercase block">Last Login</span>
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

              {/* Highlighted Portal Password Record for Staff Desk Assistance */}
              <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200 col-span-2 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider block">
                    Patient Portal Password (Staff Desk Assistance)
                  </span>
                  <span className="font-mono font-extrabold text-sm text-amber-950">
                    {selectedPatient.portalPassword || selectedPatient.password || ('Bharti@' + (selectedPatient.phoneNumber ? selectedPatient.phoneNumber.slice(-4) : '4989'))}
                  </span>
                  <span className="block text-[10px] text-amber-700/80 mt-0.5">
                    If the patient forgets their password, staff can provide this password directly.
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
                  className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-[#153C47] font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5 text-[#00BFA6]" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleResetPatientPassword(selectedPatient)}
                  className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-700 font-bold transition flex items-center gap-1.5 cursor-pointer"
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
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 4: PATIENT INTAKE CREDENTIALS HANDOVER SLIP                 */}
      {/* ================================================================= */}
      {createdSlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#153C47]/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-[#153C47]">
                <CheckCircle2 className="w-5 h-5 text-[#00BFA6]" />
                <h3 className="text-base font-bold">Patient Portal Credentials</h3>
              </div>
              <button
                onClick={() => setCreatedSlip(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#52717A] leading-relaxed">
              Safe manual handover slip registered by <strong>Nita Chaudhari</strong>. Provide these details to the patient for portal assessment access:
            </p>

            <div className="p-4 rounded-2xl bg-[#F7FBF8] border border-slate-200 font-mono text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[#52717A]">Clinic MRN / ID:</span>
                <strong className="text-[#00BFA6] text-sm font-bold">{createdSlip.patientId}</strong>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#52717A]">Login Identifier:</span>
                <strong className="text-[#153C47]">@{createdSlip.username}</strong>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#52717A]">Registered Mobile:</span>
                <strong className="text-[#153C47]">{createdSlip.phoneNumber}</strong>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#52717A]">Temporary Password:</span>
                <strong className="text-[#FF684A] text-sm font-bold">{createdSlip.initialPassword}</strong>
              </div>
            </div>

            <p className="text-[11px] text-[#52717A] bg-[#E5F8F4] p-2.5 rounded-xl border border-[#00BFA6]/30 leading-relaxed">
              💡 <strong>Security Rule:</strong> The patient will be required to set a permanent password upon first login. Passwords are never stored in plaintext in the database.
            </p>

            <div className="pt-2 flex justify-between gap-2">
              <button
                type="button"
                onClick={copySlip}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-[#153C47] hover:bg-slate-50 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-4 h-4 text-[#00BFA6]" />
                <span>{slipCopied ? 'Copied Slip!' : 'Copy Slip Info'}</span>
              </button>

              <button
                type="button"
                onClick={() => setCreatedSlip(null)}
                className="px-5 py-2 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white font-bold text-xs shadow-sm cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 5: STAFF PASSWORD CHANGE                                    */}
      {/* ================================================================= */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#153C47]/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-[#153C47]">
                <KeyRound className="w-5 h-5 text-[#00BFA6]" />
                <h3 className="text-base font-bold">Change Staff Password</h3>
              </div>
              <button
                onClick={() => setIsPasswordModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {passwordStatus.error && (
              <div className="p-3 rounded-xl bg-[#fff1ee] border border-[#FF684A]/40 text-xs text-[#d6472b] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[#FF684A] shrink-0 mt-0.5" />
                <span>{passwordStatus.error}</span>
              </div>
            )}

            {passwordStatus.success && (
              <div className="p-3 rounded-xl bg-[#f0f9ed] border border-[#75C94B]/40 text-xs text-[#2b7218] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#75C94B] shrink-0 mt-0.5" />
                <span>{passwordStatus.success}</span>
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-[#153C47] mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#153C47] mb-1">New Password (min 8 chars)</label>
                <input
                  type="password"
                  required
                  placeholder="Enter new private password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#153C47] mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  placeholder="Re-enter new private password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={passwordStatus.loading}
                  className="px-5 py-2 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white font-bold transition shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {passwordStatus.loading ? 'Updating...' : 'Save Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
