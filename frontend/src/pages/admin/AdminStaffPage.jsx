import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  UserPlus,
  Shield,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  KeyRound,
  Lock,
  Mail,
  Phone,
  Briefcase,
  Building,
  Calendar,
  X,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Copy,
  RefreshCw,
  Trash2,
  Edit2
} from 'lucide-react';
import { AdminModal } from '../../components/admin/AdminModal';
import { AdminEmptyState } from '../../components/admin/AdminEmptyState';
import { AdminStatusBadge } from '../../components/admin/AdminStatusBadge';
import { authService } from '../../services/authService';

export const AdminStaffPage = () => {
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);

  const [editStaffData, setEditStaffData] = useState({
    _id: '',
    fullName: '',
    email: '',
    phone: '',
    department: '',
    title: '',
    status: 'ACTIVE',
    isMainAdmin: false
  });

  // Temporary credentials display modal (after staff creation or password reset)
  const [tempCredsModal, setTempCredsModal] = useState({
    isOpen: false,
    title: '',
    staffName: '',
    username: '',
    temporaryPassword: '',
    copied: false
  });

  // New staff form state
  const [newStaff, setNewStaff] = useState({
    fullName: '',
    title: '',
    department: 'Psychological Assessment',
    email: '',
    phone: '',
    role: 'STAFF'
  });

  const [formErrors, setFormErrors] = useState({});
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setFeedbackToast({ message, type });
    setTimeout(() => setFeedbackToast(null), 4000);
  };

  // Fetch staff list from backend API
  const fetchStaff = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.getStaffList();
      const list = Array.isArray(res?.data?.staff)
        ? res.data.staff
        : Array.isArray(res?.data)
        ? res.data
        : [];
      setStaffList(list);
    } catch (err) {
      console.error('Error fetching staff roster:', err);
      setError(err.message || 'Failed to load staff roster from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  // Filtered staff records
  const filteredStaff = staffList.filter((staff) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (staff.fullName || '').toLowerCase().includes(q) ||
      (staff.staffId || '').toLowerCase().includes(q) ||
      (staff.email || '').toLowerCase().includes(q) ||
      (staff.username || '').toLowerCase().includes(q) ||
      (staff.phoneNumber || '').includes(q);

    const matchesRole = roleFilter === 'ALL' || (staff.role || '').toUpperCase() === roleFilter.toUpperCase();
    const matchesStatus = statusFilter === 'ALL' || (staff.status || '').toUpperCase() === statusFilter.toUpperCase();

    return matchesSearch && matchesRole && matchesStatus;
  });

  // Form Validation
  const validateNewStaff = () => {
    const errors = {};
    if (!newStaff.fullName.trim()) errors.fullName = 'Staff member full name is required';
    if (!newStaff.email.trim()) {
      errors.email = 'Staff email address is required';
    } else if (!/\S+@\S+\.\S+/.test(newStaff.email)) {
      errors.email = 'Valid email address format required';
    }
    if (newStaff.phone && !/^\d{10}$/.test(newStaff.phone.replace(/\D/g, ''))) {
      errors.phone = 'Phone number must be exactly 10 digits';
    }
    return errors;
  };

  // Handle Add Staff
  const handleAddStaffSubmit = async (e) => {
    e.preventDefault();
    const errors = validateNewStaff();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setActionLoading(true);
    try {
      const payload = {
        fullName: newStaff.fullName.trim(),
        email: newStaff.email.trim(),
        phoneNumber: newStaff.phone.trim() || undefined,
        department: newStaff.department.trim(),
        title: newStaff.title.trim() || 'Staff Clinical Member',
        role: 'STAFF'
      };

      const res = await authService.createStaff(payload);
      if (res?.success) {
        setIsAddModalOpen(false);
        setNewStaff({
          fullName: '',
          title: '',
          department: 'Psychological Assessment',
          email: '',
          phone: '',
          role: 'STAFF'
        });
        setFormErrors({});

        // Show Temporary Credentials Modal
        setTempCredsModal({
          isOpen: true,
          title: 'Staff Account Created Successfully',
          staffName: res.data.staffMember.fullName,
          username: res.data.staffMember.username || res.data.staffMember.email,
          temporaryPassword: res.data.temporaryPassword,
          copied: false
        });

        fetchStaff();
      }
    } catch (err) {
      setFormErrors({ submit: err.message || 'Failed to create staff account.' });
    } finally {
      setActionLoading(false);
    }
  };

  // Toggle Staff Status (Active <-> Inactive)
  const handleToggleStatus = async (staff) => {
    if (staff.role === 'MAIN_ADMIN') {
      alert('The Medical Director / Main Admin account cannot be deactivated.');
      return;
    }

    try {
      const res = await authService.toggleStaffStatus(staff._id);
      if (res?.success) {
        showToast(res.data.message || 'Staff status updated.', 'info');
        fetchStaff();
      }
    } catch (err) {
      alert(err.message || 'Failed to update staff status.');
    }
  };

  // Reset Staff Password
  const handleResetPassword = async (staff) => {
    if (!window.confirm(`Reset password for "${staff.fullName}"? A new temporary password will be generated.`)) {
      return;
    }

    try {
      const res = await authService.resetStaffPassword(staff._id);
      if (res?.success) {
        setTempCredsModal({
          isOpen: true,
          title: 'Staff Password Reset Complete',
          staffName: staff.fullName,
          username: staff.username || staff.email,
          temporaryPassword: res.data.temporaryPassword,
          copied: false
        });
        fetchStaff();
      }
    } catch (err) {
      alert(err.message || 'Failed to reset staff password.');
    }
  };

  // Open Edit Staff Modal
  const handleOpenEdit = (staff) => {
    setEditStaffData({
      _id: staff._id,
      fullName: staff.fullName || '',
      email: staff.email || '',
      phone: staff.phoneNumber || '',
      department: staff.department || 'Clinic Administration & Patient Intake',
      title: staff.designation || staff.title || 'Clinic Staff Member',
      status: staff.status || 'ACTIVE',
      isMainAdmin: staff.role === 'MAIN_ADMIN'
    });
    setFormErrors({});
    setIsEditModalOpen(true);
  };

  // Submit Edited Staff Details
  const handleEditStaffSubmit = async (e) => {
    e.preventDefault();
    if (!editStaffData.fullName.trim()) {
      setFormErrors({ editFullName: 'Staff full name is required' });
      return;
    }
    if (!editStaffData.email.trim()) {
      setFormErrors({ editEmail: 'Staff email address is required' });
      return;
    }

    setActionLoading(true);
    try {
      const res = await authService.updateStaff(editStaffData._id, {
        fullName: editStaffData.fullName.trim(),
        email: editStaffData.email.trim(),
        phoneNumber: editStaffData.phone ? editStaffData.phone.trim() : undefined,
        department: editStaffData.department ? editStaffData.department.trim() : undefined,
        designation: editStaffData.title ? editStaffData.title.trim() : undefined,
        status: editStaffData.status
      });

      if (res?.success) {
        setIsEditModalOpen(false);
        showToast(`Staff details for "${editStaffData.fullName}" updated successfully.`);
        fetchStaff();
      }
    } catch (err) {
      setFormErrors({ editSubmit: err.message || 'Failed to update staff details.' });
    } finally {
      setActionLoading(false);
    }
  };

  // Delete Staff Account Permanently
  const handleDeleteStaff = async (staff) => {
    if (staff.role === 'MAIN_ADMIN') {
      alert('Security Protection: The Medical Director / Main Admin account cannot be deleted.');
      return;
    }

    if (!window.confirm(`Are you sure you want to permanently delete staff account for "${staff.fullName}"? This action will immediately remove their access.`)) {
      return;
    }

    try {
      const res = await authService.deleteStaff(staff._id);
      if (res?.success) {
        showToast(`Staff member "${staff.fullName}" was deleted successfully.`, 'info');
        fetchStaff();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete staff account.');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setTempCredsModal((prev) => ({ ...prev, copied: true }));
    setTimeout(() => {
      setTempCredsModal((prev) => ({ ...prev, copied: false }));
    }, 3000);
  };

  // Counts
  const totalStaff = staffList.length;
  const adminCount = staffList.filter((s) => s.role === 'MAIN_ADMIN').length;
  const regularStaffCount = staffList.filter((s) => s.role === 'STAFF').length;
  const activeCount = staffList.filter((s) => s.status === 'ACTIVE').length;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {feedbackToast && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all ${feedbackToast.type === 'info'
              ? 'bg-[#E5F8F4] text-[#153C47] border-[#00BFA6]/40'
              : 'bg-[#F7FBF8] text-[#153C47] border-[#75C94B]/50'
            }`}
        >
          <CheckCircle2 className="w-5 h-5 text-[#00BFA6] shrink-0" />
          <span>{feedbackToast.message}</span>
        </div>
      )}

      {/* Header and Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#153C47] tracking-tight">
              Staff & Team Management
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E5F8F4] text-[#00BFA6] border border-[#00BFA6]/30">
              Main Admin Control
            </span>
          </div>
          <p className="text-sm text-[#52717A] mt-1">
            Manage authorized hospital personnel, provision accounts, and reset credentials with database audit logging.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchStaff}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 bg-white text-[#52717A] hover:text-[#153C47] hover:bg-slate-50 transition cursor-pointer"
            title="Refresh Staff List"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => {
              setFormErrors({});
              setIsAddModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-white bg-[#00BFA6] hover:bg-[#009b86] shadow-sm shadow-[#00BFA6]/30 transition-all hover:shadow-md cursor-pointer text-sm"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Staff Member</span>
          </button>
        </div>
      </div>

      {/* RBAC Notice Banner */}
      <div className="p-4 rounded-2xl bg-white border border-[#00BFA6]/30 shadow-xs flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-[#E5F8F4] text-[#00BFA6] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#008e7b]">
              Phase 4 Role-Based Security Notice
            </h4>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#f0f9ed] text-[#75C94B] border border-[#75C94B]/30">
              Enforced Server-Side
            </span>
          </div>
          <p className="text-xs text-[#52717A] leading-relaxed">
            Staff creation and credential resets are strictly restricted to the <strong>Main Admin</strong>. All generated passwords are encrypted with bcrypt salt factor 12, temporary credentials enforce first-login password rotation, and every action is recorded to the MongoDB audit log.
          </p>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-[#52717A] uppercase tracking-wider">Total Staff</span>
          <p className="text-2xl font-black text-[#153C47] mt-1">{loading ? '—' : totalStaff}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-[#008e7b] uppercase tracking-wider">Active Staff</span>
          <p className="text-2xl font-black text-[#00BFA6] mt-1">{loading ? '—' : activeCount}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-[#FF684A] uppercase tracking-wider">Main Admin</span>
          <p className="text-2xl font-black text-[#FF684A] mt-1">{loading ? '—' : adminCount}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-[#42B9E8] uppercase tracking-wider">Staff Members</span>
          <p className="text-2xl font-black text-[#42B9E8] mt-1">{loading ? '—' : regularStaffCount}</p>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-[#52717A] absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by name, staff ID, username, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-[#F7FBF8] focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/30 font-medium"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#52717A]">Role:</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/30 font-medium"
            >
              <option value="ALL">All Roles</option>
              <option value="MAIN_ADMIN">Main Admin</option>
              <option value="STAFF">Staff</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#52717A]">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/30 font-medium"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="LOCKED">Locked</option>
            </select>
          </div>
        </div>
      </div>

      {/* Staff Records Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-[#00BFA6] animate-spin mx-auto" />
            <p className="text-xs font-bold text-[#52717A]">Loading verified hospital staff roster...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-[#FF684A] mx-auto" />
            <p className="text-sm font-bold text-[#FF684A]">{error}</p>
            <button
              onClick={fetchStaff}
              className="px-4 py-2 rounded-xl bg-[#00BFA6] text-white text-xs font-bold hover:bg-[#009b86] transition cursor-pointer"
            >
              Retry Loading Roster
            </button>
          </div>
        ) : filteredStaff.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Users className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-[#153C47]">No matching staff records found</h3>
            <p className="text-xs text-[#52717A]">Try adjusting your search query or role filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-[#F7FBF8] text-[#52717A] uppercase tracking-wider text-[10px] font-extrabold">
                  <th className="py-3.5 px-4">Staff Member</th>
                  <th className="py-3.5 px-4">Staff ID</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-[#153C47]">
                {filteredStaff.map((staff) => {
                  const isMainAdmin = staff.role === 'MAIN_ADMIN';
                  const isActive = staff.status === 'ACTIVE';

                  return (
                    <tr key={staff._id || staff.staffId} className="hover:bg-[#F7FBF8]/60 transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${isMainAdmin
                              ? 'bg-[#E5F8F4] text-[#00BFA6] border border-[#00BFA6]/30'
                              : 'bg-slate-100 text-[#52717A]'
                            }`}>
                            {staff.fullName.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-[#153C47]">{staff.fullName}</span>
                              {isMainAdmin && (
                                <span className="px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase bg-[#FFD43B]/25 text-[#996500] border border-[#FFD43B]/40">
                                  Medical Director
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-[#52717A]">
                              {staff.department || 'Clinical Department'} {staff.username ? `• @${staff.username}` : ''}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-[#00BFA6]">
                        {staff.staffId || '—'}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${isMainAdmin
                            ? 'bg-[#E5F8F4] text-[#008e7b] border border-[#00BFA6]/30'
                            : 'bg-blue-50 text-blue-600 border border-blue-200'
                          }`}>
                          <Shield className="w-3 h-3" />
                          <span>{isMainAdmin ? 'Main Admin' : 'Staff'}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5 text-[11px]">
                          <div className="flex items-center gap-1.5 text-[#52717A]">
                            <Mail className="w-3 h-3" />
                            <span>{staff.email}</span>
                          </div>
                          {staff.phoneNumber && (
                            <div className="flex items-center gap-1.5 text-[#52717A]">
                              <Phone className="w-3 h-3" />
                              <span>{staff.phoneNumber}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${isActive
                            ? 'bg-[#f0f9ed] text-[#75C94B] border border-[#75C94B]/30'
                            : 'bg-red-50 text-red-500 border border-red-200'
                          }`}>
                          {staff.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Edit Staff Details */}
                          <button
                            onClick={() => handleOpenEdit(staff)}
                            className="p-1.5 rounded-lg border border-slate-200 text-[#52717A] hover:text-[#00BFA6] hover:bg-slate-50 transition cursor-pointer"
                            title="Edit Staff Details"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          {/* Toggle Status (Disabled for Medical Director) */}
                          {!isMainAdmin && (
                            <button
                              onClick={() => handleToggleStatus(staff)}
                              className={`p-1.5 rounded-lg border text-xs font-bold transition cursor-pointer ${isActive
                                  ? 'border-red-200 text-red-600 hover:bg-red-50'
                                  : 'border-green-200 text-green-600 hover:bg-green-50'
                                }`}
                              title={isActive ? 'Deactivate Account' : 'Activate Account'}
                            >
                              {isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                            </button>
                          )}

                          {/* Reset Password (Staff only) */}
                          {!isMainAdmin && (
                            <button
                              onClick={() => handleResetPassword(staff)}
                              className="p-1.5 rounded-lg border border-slate-200 text-[#52717A] hover:text-[#00BFA6] hover:bg-slate-50 transition cursor-pointer"
                              title="Reset Password (Generates Temporary Credential)"
                            >
                              <KeyRound className="w-4 h-4" />
                            </button>
                          )}

                          {/* Delete Staff Member (Staff only) */}
                          {!isMainAdmin && (
                            <button
                              onClick={() => handleDeleteStaff(staff)}
                              className="p-1.5 rounded-lg border border-red-200 text-red-500 hover:text-red-700 hover:bg-red-50 transition cursor-pointer"
                              title="Delete Staff Account"
                            >
                              <Trash2 className="w-4 h-4" />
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
      </div>

      {/* ================================================================= */}
      {/* MODAL 1: ADD STAFF MEMBER */}
      {/* ================================================================= */}
      <AdminModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Register New Hospital Staff Account"
      >
        <form onSubmit={handleAddStaffSubmit} className="space-y-4 text-xs">
          <div className="p-3 rounded-xl bg-[#E5F8F4] border border-[#00BFA6]/30 text-[#153C47]">
            <p className="font-semibold text-[11px] leading-relaxed">
              New staff accounts receive an auto-generated temporary password and will be required to choose a private password on their first login.
            </p>
          </div>

          {formErrors.submit && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formErrors.submit}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-[#153C47] mb-1">
              Full Name <span className="text-[#FF684A]">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Dr. Ananya Sharma"
              value={newStaff.fullName}
              onChange={(e) => setNewStaff({ ...newStaff, fullName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
            />
            {formErrors.fullName && <p className="text-red-500 text-[10px] mt-1">{formErrors.fullName}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#153C47] mb-1">
                Official Email <span className="text-[#FF684A]">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="staff@bhartineuro.com"
                value={newStaff.email}
                onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
              {formErrors.email && <p className="text-red-500 text-[10px] mt-1">{formErrors.email}</p>}
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">
                Phone Number (10 digits)
              </label>
              <input
                type="tel"
                placeholder="9823000000"
                value={newStaff.phone}
                onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
              {formErrors.phone && <p className="text-red-500 text-[10px] mt-1">{formErrors.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#153C47] mb-1">
                Department
              </label>
              <select
                value={newStaff.department}
                onChange={(e) => setNewStaff({ ...newStaff, department: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              >
                <option value="Psychological Assessment">Psychological Assessment</option>
                <option value="Front Desk & Reception">Front Desk & Reception</option>
                <option value="Clinical Psychiatry">Clinical Psychiatry</option>
                <option value="Nursing & OPD">Nursing & OPD</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">
                Designation / Title
              </label>
              <input
                type="text"
                placeholder="e.g. Clinical Psychologist"
                value={newStaff.title}
                onChange={(e) => setNewStaff({ ...newStaff, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-5 py-2 rounded-xl bg-[#00BFA6] hover:bg-[#009b86] text-white font-bold transition shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {actionLoading ? 'Creating Staff Account...' : 'Register Account'}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* ================================================================= */}
      {/* MODAL 2: EDIT STAFF DETAILS                                       */}
      {/* ================================================================= */}
      <AdminModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Staff Member Details"
      >
        <form onSubmit={handleEditStaffSubmit} className="space-y-4 text-xs">
          {formErrors.editSubmit && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formErrors.editSubmit}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-[#153C47] mb-1">
              Full Name <span className="text-[#FF684A]">*</span>
            </label>
            <input
              type="text"
              required
              value={editStaffData.fullName}
              onChange={(e) => setEditStaffData({ ...editStaffData, fullName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
            />
            {formErrors.editFullName && <p className="text-red-500 text-[10px] mt-1">{formErrors.editFullName}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#153C47] mb-1">
                Official Email <span className="text-[#FF684A]">*</span>
              </label>
              <input
                type="email"
                required
                value={editStaffData.email}
                onChange={(e) => setEditStaffData({ ...editStaffData, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
              {formErrors.editEmail && <p className="text-red-500 text-[10px] mt-1">{formErrors.editEmail}</p>}
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={editStaffData.phone}
                onChange={(e) => setEditStaffData({ ...editStaffData, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#153C47] mb-1">
                Department
              </label>
              <input
                type="text"
                value={editStaffData.department}
                onChange={(e) => setEditStaffData({ ...editStaffData, department: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#153C47] mb-1">
                Designation / Title
              </label>
              <input
                type="text"
                value={editStaffData.title}
                onChange={(e) => setEditStaffData({ ...editStaffData, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              />
            </div>
          </div>

          {!editStaffData.isMainAdmin && (
            <div>
              <label className="block font-bold text-[#153C47] mb-1">
                Account Status
              </label>
              <select
                value={editStaffData.status}
                onChange={(e) => setEditStaffData({ ...editStaffData, status: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          )}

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
              disabled={actionLoading}
              className="px-5 py-2 rounded-xl bg-[#00BFA6] hover:bg-[#009b86] text-white font-bold transition shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {actionLoading ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* ================================================================= */}
      {/* MODAL 3: TEMPORARY CREDENTIALS DISPLAY (SECURE MODAL)             */}
      {/* ================================================================= */}
      {tempCredsModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#153C47]/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-[#153C47]">
                <KeyRound className="w-5 h-5 text-[#00BFA6]" />
                <h3 className="text-base font-bold">{tempCredsModal.title}</h3>
              </div>
              <button
                onClick={() => setTempCredsModal((prev) => ({ ...prev, isOpen: false }))}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p className="text-[#52717A]">
                Secure temporary credentials for <strong>{tempCredsModal.staffName}</strong>. Please safely provide these to the staff member:
              </p>

              <div className="p-4 rounded-2xl bg-[#F7FBF8] border border-slate-200 space-y-2 font-mono text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-[#52717A]">Username / ID:</span>
                  <strong className="text-[#153C47]">{tempCredsModal.username}</strong>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#52717A]">Temporary Password:</span>
                  <strong className="text-[#00BFA6] font-bold text-sm bg-white px-2 py-0.5 rounded-md border border-[#00BFA6]/30">
                    {tempCredsModal.temporaryPassword}
                  </strong>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#FFD43B]/20 text-[#855900] text-[11px] leading-relaxed">
                <strong>First-Login Enforcement:</strong> The staff member will be prompted to change this temporary password immediately upon their first sign-in.
              </div>
            </div>

            <div className="pt-2 flex justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  copyToClipboard(
                    `Bharti Hospital Staff Portal Credentials\nUsername: ${tempCredsModal.username}\nTemporary Password: ${tempCredsModal.temporaryPassword}\nLogin URL: ${window.location.origin}/login`
                  )
                }
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-[#153C47] hover:bg-slate-50 font-bold flex items-center gap-2 cursor-pointer"
              >
                <Copy className="w-4 h-4 text-[#00BFA6]" />
                <span>{tempCredsModal.copied ? 'Copied!' : 'Copy Credentials'}</span>
              </button>

              <button
                type="button"
                onClick={() => setTempCredsModal((prev) => ({ ...prev, isOpen: false }))}
                className="px-5 py-2 rounded-xl bg-[#00BFA6] hover:bg-[#009b86] text-white font-bold transition shadow-sm cursor-pointer"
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
