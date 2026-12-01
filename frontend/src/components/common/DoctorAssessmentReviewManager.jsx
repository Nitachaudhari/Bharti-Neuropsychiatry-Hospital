import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardCheck,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  FileText,
  User,
  Calendar,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  Check,
  X,
  Stethoscope,
  ChevronRight
} from 'lucide-react';
import {
  listPendingApprovals,
  approveAssignmentReport,
  rejectAssignmentReport
} from '../../services/assignmentService';
import { getFriendlyTestName, getFriendlyTestCode } from '../../utils/testDisplay';

export const DoctorAssessmentReviewManager = ({ currentUser }) => {
  const navigate = useNavigate();

  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Approval modal state
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [actionType, setActionType] = useState('APPROVE'); // 'APPROVE' | 'REJECT'
  const [reviewNote, setReviewNote] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  // Check if current user has doctor approval authority
  const canApprove = useMemo(() => {
    if (!currentUser) return false;
    if (currentUser.role === 'MAIN_ADMIN') return true;
    if (currentUser.role === 'STAFF') {
      const perms = currentUser.permissions || [];
      const des = (currentUser.designation || '').toLowerCase();
      return (
        perms.includes('ASSESSMENT_REPORT_APPROVE') ||
        des.includes('doctor') ||
        des.includes('psychiatrist') ||
        des.includes('dr.') ||
        des.includes('physician')
      );
    }
    return false;
  }, [currentUser]);

  const fetchAssessments = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listPendingApprovals('ALL');
      if (res?.success && Array.isArray(res.data)) {
        setAssessments(res.data);
      } else {
        setAssessments([]);
      }
    } catch (err) {
      console.error('Failed to load pending assessments for review:', err);
      setError(err.message || 'Could not load completed assessments for review.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssessments();
  }, []);

  // Filtered assessments
  const filteredAssessments = useMemo(() => {
    return assessments.filter((asg) => {
      // Status filter
      const currentStatus = asg.approvalStatus || 'PENDING_DOCTOR_APPROVAL';
      if (statusFilter !== 'ALL' && currentStatus !== statusFilter) {
        return false;
      }

      // Search filter
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const pName = (asg.patientId?.fullName || '').toLowerCase();
        const pId = (asg.patientId?.patientId || '').toLowerCase();
        const phone = (asg.patientId?.phoneNumber || '').toLowerCase();
        const tName = (asg.testId?.name || '').toLowerCase();
        const tCode = (asg.testId?.code || '').toLowerCase();

        return (
          pName.includes(query) ||
          pId.includes(query) ||
          phone.includes(query) ||
          tName.includes(query) ||
          tCode.includes(query)
        );
      }

      return true;
    });
  }, [assessments, statusFilter, searchTerm]);

  // Counts for tabs
  const pendingCount = useMemo(() => {
    return assessments.filter(
      (a) => (a.approvalStatus || 'PENDING_DOCTOR_APPROVAL') === 'PENDING_DOCTOR_APPROVAL'
    ).length;
  }, [assessments]);

  const approvedCount = useMemo(() => {
    return assessments.filter((a) => a.approvalStatus === 'APPROVED').length;
  }, [assessments]);

  const rejectedCount = useMemo(() => {
    return assessments.filter((a) => a.approvalStatus === 'REJECTED').length;
  }, [assessments]);

  const handleOpenActionModal = (assignment, type) => {
    setSelectedAssignment(assignment);
    setActionType(type);
    setReviewNote(assignment.reviewNote || '');
    setActionError(null);
    setActionSuccess(null);
  };

  const handleExecuteApprovalAction = async () => {
    if (!selectedAssignment) return;
    try {
      setActionLoading(true);
      setActionError(null);
      let res;
      if (actionType === 'APPROVE') {
        res = await approveAssignmentReport(selectedAssignment._id, reviewNote);
      } else {
        res = await rejectAssignmentReport(selectedAssignment._id, reviewNote);
      }

      if (res?.success) {
        setActionSuccess(
          actionType === 'APPROVE'
            ? 'Assessment approved and released to patient.'
            : 'Assessment marked as held/rejected.'
        );
        setTimeout(() => {
          setSelectedAssignment(null);
          setActionSuccess(null);
          fetchAssessments();
        }, 1200);
      } else {
        setActionError(res?.error?.message || 'Operation failed.');
      }
    } catch (err) {
      setActionError(err.message || 'Error executing review action.');
    } finally {
      setActionLoading(false);
    }
  };

  const openReport = (asg) => {
    const code = (asg.testId?.code || '').toUpperCase();
    const name = (asg.testId?.name || '').toLowerCase();

    if (
      code.includes('KIEI') ||
      name.includes('introvert') ||
      name.includes('extrovert') ||
      name.includes('kundu')
    ) {
      navigate(`/staff/assessments/kiei/report/${asg._id}`);
    } else {
      navigate(`/staff/assessments/maps/report/${asg._id}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#E5F8F4] text-[#00BFA6] flex items-center justify-center shrink-0">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#153C47]">
                Clinical Assessment Verification & Approval
              </h2>
              <p className="text-xs text-slate-500">
                Doctor clinical gatekeeping: Patients cannot access scores, interpretations, or PDF reports until an authorized doctor approves.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchAssessments}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Doctor Permission Status Pill */}
        <div className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
          canApprove
            ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
            : 'bg-amber-50/80 border-amber-200 text-amber-900'
        }`}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>
              {canApprove
                ? `Authorized Clinician Mode: Logged in as ${currentUser?.fullName || 'Clinician'}. You have clinical authorization to approve & release assessment results.`
                : `Read-Only Staff Mode: Logged in as ${currentUser?.fullName || 'Staff'}. Only authorized doctors can approve results to release to patients.`}
            </span>
          </div>
          <span className="font-mono font-bold text-[11px] px-2.5 py-0.5 rounded-full bg-white/80 border border-slate-200">
            {canApprove ? 'APPROVAL_AUTHORIZED' : 'READ_ONLY_STAFF'}
          </span>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              statusFilter === 'ALL'
                ? 'bg-white text-[#153C47] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Submissions ({assessments.length})
          </button>
          <button
            onClick={() => setStatusFilter('PENDING_DOCTOR_APPROVAL')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 ${
              statusFilter === 'PENDING_DOCTOR_APPROVAL'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-amber-800 hover:bg-amber-50'
            }`}
          >
            <span>Pending Review</span>
            <span className="px-1.5 py-0.2 bg-white/20 rounded-full text-[10px]">{pendingCount}</span>
          </button>
          <button
            onClick={() => setStatusFilter('APPROVED')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 ${
              statusFilter === 'APPROVED'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-emerald-800 hover:bg-emerald-50'
            }`}
          >
            <span>Approved</span>
            <span className="px-1.5 py-0.2 bg-emerald-100 rounded-full text-[10px] text-emerald-800">{approvedCount}</span>
          </button>
          <button
            onClick={() => setStatusFilter('REJECTED')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 ${
              statusFilter === 'REJECTED'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-rose-800 hover:bg-rose-50'
            }`}
          >
            <span>Held / Follow-Up</span>
            <span className="px-1.5 py-0.2 bg-rose-100 rounded-full text-[10px] text-rose-800">{rejectedCount}</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search patient, MRN, test..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#00BFA6] focus:border-transparent"
          />
        </div>
      </div>

      {/* Submissions List Table / Cards */}
      {loading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm">
          <div className="w-10 h-10 border-4 border-[#00BFA6] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-slate-500">Loading assessments for review...</p>
        </div>
      ) : error ? (
        <div className="bg-rose-50 rounded-3xl p-8 border border-rose-200 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
          <p className="text-xs font-bold text-rose-800">{error}</p>
        </div>
      ) : filteredAssessments.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto opacity-70" />
          <h3 className="text-base font-bold text-[#153C47]">No Assessments Found</h3>
          <p className="text-xs text-slate-500">
            {statusFilter === 'PENDING_DOCTOR_APPROVAL'
              ? 'All submitted assessments have been reviewed and approved!'
              : 'No assessments match the selected filter criteria.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-extrabold text-[10.5px] tracking-wider">
                  <th className="py-3.5 px-4">Patient Information</th>
                  <th className="py-3.5 px-4">Assessment Test</th>
                  <th className="py-3.5 px-4">Submission Date</th>
                  <th className="py-3.5 px-4">Approval Status</th>
                  <th className="py-3.5 px-4">Review Details</th>
                  <th className="py-3.5 px-4 text-right">Clinical Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAssessments.map((asg) => {
                  const status = asg.approvalStatus || 'PENDING_DOCTOR_APPROVAL';
                  const isApproved = status === 'APPROVED';
                  const isRejected = status === 'REJECTED';
                  const isPending = status === 'PENDING_DOCTOR_APPROVAL';

                  return (
                    <tr key={asg._id} className="hover:bg-slate-50/70 transition">
                      {/* Patient Info */}
                      <td className="py-3.5 px-4">
                        <div className="font-extrabold text-slate-900">{asg.patientId?.fullName || 'Unknown Patient'}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          MRN: {asg.patientId?.patientId || '—'} &bull; Phone: {asg.patientId?.phoneNumber || '—'}
                        </div>
                      </td>

                      {/* Assessment Test */}
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-[#153C47] block">{getFriendlyTestName(asg.testId)}</span>
                        <span className="inline-block mt-0.5 text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold border border-slate-200">
                          {getFriendlyTestCode(asg.testId)}
                        </span>
                      </td>

                      {/* Completed At */}
                      <td className="py-3.5 px-4 text-slate-600 font-medium">
                        {asg.completedAt ? (
                          <>
                            <div>{new Date(asg.completedAt).toLocaleDateString()}</div>
                            <div className="text-[10.5px] text-slate-400">{new Date(asg.completedAt).toLocaleTimeString()}</div>
                          </>
                        ) : (
                          '—'
                        )}
                      </td>

                      {/* Approval Status */}
                      <td className="py-3.5 px-4">
                        {isApproved ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            Approved
                          </span>
                        ) : isRejected ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-rose-50 text-rose-800 border border-rose-300">
                            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                            Held / Rejected
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-50 text-amber-900 border border-amber-300">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            Pending Doctor Review
                          </span>
                        )}
                      </td>

                      {/* Review Details */}
                      <td className="py-3.5 px-4 text-[11px] text-slate-600 max-w-xs">
                        {asg.reviewedByName ? (
                          <div>
                            <div className="font-bold text-slate-800">By: {asg.reviewedByName}</div>
                            {asg.reviewNote && <div className="text-slate-500 italic truncate">&quot;{asg.reviewNote}&quot;</div>}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Awaiting review</span>
                        )}
                      </td>

                      {/* Clinical Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openReport(asg)}
                            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition flex items-center gap-1 shadow-2xs cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#00BFA6]" />
                            <span>Review</span>
                          </button>

                          {canApprove && (
                            <>
                              {!isApproved && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenActionModal(asg, 'APPROVE')}
                                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1 shadow-2xs cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Approve</span>
                                </button>
                              )}

                              {!isRejected && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenActionModal(asg, 'REJECT')}
                                  className="px-2.5 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>Hold</span>
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Doctor Action Modal (Approve or Reject) */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 font-extrabold text-[#153C47] text-base">
                {actionType === 'APPROVE' ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>Approve & Release Assessment Results</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-5 h-5 text-rose-600" />
                    <span>Hold / Restrict Assessment Results</span>
                  </>
                )}
              </div>
              <button
                onClick={() => setSelectedAssignment(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="text-xs space-y-2 text-slate-600">
              <p>
                Patient: <strong className="text-slate-900">{selectedAssignment.patientId?.fullName}</strong> (MRN: {selectedAssignment.patientId?.patientId})
              </p>
              <p>
                Assessment: <strong className="text-slate-900">{getFriendlyTestName(selectedAssignment.testId)}</strong>
              </p>
              <p className="text-[11px] text-slate-500 pt-1 leading-relaxed">
                {actionType === 'APPROVE'
                  ? 'Once approved, the patient will immediately be able to view their assessment report, Sten/C-Scale scores, interpretations, and PDF download in their patient portal.'
                  : 'Holding this report will restrict patient access. Results will not be visible on the patient dashboard.'}
              </p>
            </div>

            {actionError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold">
                {actionError}
              </div>
            )}

            {actionSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold">
                {actionSuccess}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Doctor Review Notes (Optional):
              </label>
              <textarea
                rows={3}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="e.g., Results verified. Clinically suitable for counseling review."
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00BFA6] focus:border-transparent bg-slate-50/50"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedAssignment(null)}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleExecuteApprovalAction}
                disabled={actionLoading}
                className={`px-5 py-2 rounded-xl text-white text-xs font-bold shadow-sm transition disabled:opacity-50 cursor-pointer ${
                  actionType === 'APPROVE'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {actionLoading ? 'Processing...' : actionType === 'APPROVE' ? 'Confirm Approval' : 'Confirm Hold'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
