import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Brain,
  Clock,
  FileText,
  ShieldCheck,
  Calendar,
  Sparkles,
  LogOut,
  AlertCircle,
  CheckCircle2,
  Layers,
  Info,
  RefreshCw,
  Play,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { APP_CONFIG } from '../config/constants';
import { getMyAssignedTests, launchAssignment } from '../services/assignmentService';
import { sanitizeTestDescription } from '../utils/testDisplay';

export const PatientDashboardPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Assigned Tests State
  const [assignedTests, setAssignedTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [launchingId, setLaunchingId] = useState(null);
  const [launchError, setLaunchError] = useState(null);

  const fetchMyTests = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getMyAssignedTests();
      if (res?.success && Array.isArray(res.data)) {
        setAssignedTests(res.data);
      } else {
        setAssignedTests([]);
      }
    } catch (err) {
      console.error('Failed to load assigned assessments:', err);
      setError(err.message || 'Could not load your assigned tests.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to reliably distinguish KIEI from MAPS assessments
  const getAssessmentType = (test) => {
    const code = (test?.code || '').toUpperCase();
    const name = (test?.name || '').toLowerCase();

    // KIEI / Introvert-Extrovert check takes strict priority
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

    // MAPS Adult Personality check
    if (
      code.includes('MAPS') ||
      name.includes('maps') ||
      name.includes('personality')
    ) {
      return 'MAPS';
    }

    return 'OTHER';
  };

  const getFriendlyTestName = (test) => {
    const type = getAssessmentType(test);
    if (type === 'KIEI') return 'Introvert-Extrovert Test';
    if (type === 'MAPS') return 'Personality Test';
    return test?.name || 'Psychological Assessment';
  };

  const getFriendlyTestCode = (test) => {
    const type = getAssessmentType(test);
    if (type === 'KIEI') return 'INTRO-EXTRO-TEST';
    if (type === 'MAPS') return 'PERSONALITY-TEST';
    return test?.code || 'TEST';
  };

  const handleStartTest = async (test) => {
    const assignmentId = test.assignmentId;
    const type = getAssessmentType(test);

    // Route directly to Internal Integrated Psychometric Modules (Phase 8 Unified Migration)
    if (type === 'KIEI') {
      navigate(`/portal/assessments/kiei/${assignmentId}`);
      return;
    }

    if (type === 'MAPS') {
      navigate(`/portal/assessments/maps/${assignmentId}`);
      return;
    }

    // Fallback for external legacy links
    setLaunchingId(assignmentId);
    setLaunchError(null);
    try {
      const res = await launchAssignment(assignmentId);
      if (res?.success && res.data?.launchUrl) {
        window.open(res.data.launchUrl, '_blank', 'noopener,noreferrer');
        fetchMyTests();
      } else {
        setLaunchError(res?.error?.message || res?.message || 'Could not authorize test launch.');
      }
    } catch (err) {
      console.error('Failed to launch assessment:', err);
      setLaunchError(err.message || 'Failed to start assessment. Please try again.');
    } finally {
      setLaunchingId(null);
    }
  };

  useEffect(() => {
    fetchMyTests();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 bg-[#F4F7FA] text-[#0F2C3D]">
      {/* Patient Header Banner */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 border-l-4 border-l-[#0D7A7E] shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-[#E5F8F4] text-[#008e7b] text-[11px] font-bold uppercase px-3 py-1 rounded-full tracking-wider border border-[#00BFA6]/30">
                Patient Portal
              </span>
              <span className="text-xs text-[#52717A]">
                Patient ID: <strong className="text-[#153C47] font-mono">{user?.patientId || user?.staffId || 'BNH-PAT-PENDING'}</strong>
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#75C94B] bg-[#f0f9ed] px-2.5 py-0.5 rounded-full border border-[#75C94B]/30">
                <span className="w-1.5 h-1.5 rounded-full bg-[#75C94B]"></span>
                <span>Active Patient</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#153C47] tracking-tight">
              Welcome, {user?.fullName || 'Patient'}
            </h1>
            <p className="text-xs sm:text-sm text-[#52717A]">
              Bharti Neuropsychiatry Clinic &bull; Medical Director: {APP_CONFIG.DOCTOR_NAME}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleLogout}
              className="px-4 py-2.5 rounded-xl bg-[#fff1ee] border border-[#FF684A]/30 text-[#FF684A] hover:bg-[#ffe6e1] text-xs font-bold shadow-xs transition flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Patient Details & Assessments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Assigned Assessments */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E5F8F4] text-[#00BFA6] flex items-center justify-center">
                  <Brain className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#153C47]">
                    My Assigned Assessments
                  </h2>
                  <p className="text-xs text-[#52717A]">
                    Psychological evaluation batteries prescribed for your clinical record
                  </p>
                </div>
              </div>

              <button
                onClick={fetchMyTests}
                title="Refresh Assigned Assessments"
                className="p-2 border border-gray-200 text-gray-500 hover:text-[#153C47] hover:bg-gray-50 rounded-xl transition cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {/* Launch Error Notice */}
            {launchError && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{launchError}</span>
                </div>
                <button onClick={() => setLaunchError(null)} className="text-xs font-bold underline cursor-pointer">
                  Dismiss
                </button>
              </div>
            )}

            {/* Content: Loading / Error / Empty State / List */}
            {loading ? (
              <div className="py-16 text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#00BFA6] border-t-transparent mb-3"></div>
                <p className="text-xs text-gray-500 font-medium">Loading your prescribed assessments...</p>
              </div>
            ) : error ? (
              <div className="py-12 px-4 text-center space-y-2 bg-red-50/60 rounded-2xl border border-red-200">
                <AlertCircle className="w-8 h-8 mx-auto text-red-500 mb-1" />
                <p className="text-xs font-semibold text-red-700">{error}</p>
                <button
                  onClick={fetchMyTests}
                  className="px-4 py-1.5 bg-[#00BFA6] text-white rounded-lg text-xs font-bold"
                >
                  Retry
                </button>
              </div>
            ) : assignedTests.length === 0 ? (
              /* Required Empty State */
              <div className="py-12 px-4 text-center space-y-3 bg-[#F7FBF8] rounded-2xl border border-dashed border-slate-200">
                <div className="w-14 h-14 rounded-2xl bg-[#E5F8F4] text-[#00BFA6] flex items-center justify-center mx-auto border border-[#00BFA6]/20">
                  <Brain className="w-7 h-7" />
                </div>
                <h3 className="font-extrabold text-[#153C47] text-base">
                  No assessments have been assigned yet. Please contact clinic staff.
                </h3>
                <p className="text-xs text-[#52717A] max-w-md mx-auto leading-relaxed font-medium">
                  Please contact clinic staff (Nita Chaudhari) or attending psychiatrist Dr. Parag Mahajan to have your psychological test battery prescribed.
                </p>
              </div>
            ) : (
              /* Assigned Tests List */
              <div className="space-y-4">
                {assignedTests.map((test) => (
                  <div
                    key={test.assignmentId}
                    className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-[#00BFA6]/40 transition shadow-xs space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                            {getFriendlyTestCode(test)}
                          </span>
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#E5F8F4] text-[#008e7b] font-medium">
                            {test.category}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded bg-gray-50 border border-gray-200 text-gray-600">
                            ⏱ {test.estimatedDuration || '25-30 mins'}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-[#153C47]">{getFriendlyTestName(test)}</h3>
                      </div>

                      {/* Status Badge */}
                      {test.status === 'COMPLETED' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0 self-start">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Submitted</span>
                        </span>
                      ) : test.status === 'IN_PROGRESS' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 shrink-0 self-start">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          <span>In Progress</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E5F8F4] text-[#008e7b] border border-[#00BFA6]/20 shrink-0 self-start">
                          <span className="w-2 h-2 rounded-full bg-[#00BFA6] animate-pulse"></span>
                          <span>Assigned</span>
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-gray-600 leading-relaxed">
                      {sanitizeTestDescription(test.shortDescription)}
                    </p>

                    {test.instructions && (
                      <div className="p-3 bg-[#E5F8F4]/40 rounded-xl border border-[#00BFA6]/20 text-xs text-gray-700 space-y-1">
                        <span className="font-bold text-[#008e7b] flex items-center gap-1 text-[11px] uppercase tracking-wider">
                          <Info className="w-3.5 h-3.5" /> Instructions for Patient:
                        </span>
                        <p className="whitespace-pre-line text-[#153C47]">{sanitizeTestDescription(test.instructions)}</p>
                      </div>
                    )}

                    {/* Card Action & Footer Area */}
                    {test.status === 'COMPLETED' ? (
                      <div className="pt-3 border-t border-slate-100 space-y-3">
                        {test.approvalStatus === 'APPROVED' ? (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span>Results Approved &bull; {test.completedAt ? new Date(test.completedAt).toLocaleDateString() : 'Released'}</span>
                            </div>

                            <button
                              onClick={() => {
                                const type = getAssessmentType(test);
                                if (type === 'KIEI') {
                                  navigate(`/portal/assessments/kiei/report/${test.assignmentId}`);
                                } else if (type === 'MAPS') {
                                  navigate(`/portal/assessments/maps/report/${test.assignmentId}`);
                                }
                              }}
                              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-emerald-500/40 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold transition shadow-xs cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>View Approved Report</span>
                            </button>
                          </div>
                        ) : test.approvalStatus === 'REJECTED' ? (
                          <div className="p-3.5 bg-rose-50/80 rounded-2xl border border-rose-200 text-xs space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-rose-800 flex items-center gap-1.5 text-xs">
                                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                                Doctor Review: Follow-Up Required
                              </span>
                              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                                Doctor Review Complete
                              </span>
                            </div>
                            <p className="text-rose-700 leading-relaxed text-[11px] pt-1">
                              Your attending doctor has reviewed this assessment. Please attend your scheduled OPD consultation with Dr. Parag Mahajan to discuss these findings.
                            </p>
                          </div>
                        ) : (
                          /* PENDING_DOCTOR_APPROVAL (Strictly hides summary/results until doctor approval) */
                          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                Assessment Submitted Successfully
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-300">
                                <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                Pending Doctor Approval
                              </span>
                            </div>
                            <p className="text-[11.5px] text-slate-600 leading-relaxed">
                              Your assessment has been submitted and is awaiting doctor review. Your results will become available after approval by the doctor.
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                        <div className="text-[11px] text-gray-500">
                          Assigned: <strong className="text-[#153C47]">{test.assignedAt ? new Date(test.assignedAt).toLocaleDateString() : '--'}</strong>
                          {test.expiresAt && (
                            <span className="ml-3">
                              Valid Until: <strong className="text-[#153C47]">{new Date(test.expiresAt).toLocaleDateString()}</strong>
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => handleStartTest(test)}
                          disabled={launchingId === test.assignmentId}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white text-xs font-bold shadow-sm transition disabled:opacity-50 cursor-pointer"
                        >
                          {launchingId === test.assignmentId ? (
                            <>
                              <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              <span>Opening Assessment...</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5 fill-current" />
                              <span>{test.status === 'IN_PROGRESS' ? 'Resume Assessment' : 'Start Assessment'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Clinical Instructions Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#00BFA6]" />
              <h3 className="text-base font-bold text-[#153C47]">
                Assessment Protocol & Confidentiality
              </h3>
            </div>
            <p className="text-xs text-[#52717A] leading-relaxed">
              Assessments are conducted under medical supervision. Tests become accessible only once authorized and assigned by clinic staff during OPD consultations. Results are verified by Dr. Parag Mahajan prior to clinical interpretation.
            </p>
          </div>
        </div>

        {/* Right Column: Profile Summary */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-xl bg-[#fff1ee] text-[#FF684A] flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#153C47]">
                  Patient Profile Summary
                </h3>
                <p className="text-xs text-[#52717A]">
                  Confidential clinic intake record
                </p>
              </div>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-[#52717A] font-medium">Full Name</span>
                <strong className="text-[#153C47] font-semibold">{user?.fullName || '—'}</strong>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-[#52717A] font-medium">Patient ID / MRN</span>
                <strong className="text-[#00BFA6] font-mono font-bold">{user?.patientId || user?.staffId || '—'}</strong>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-[#52717A] font-medium">Registered Phone</span>
                <strong className="text-[#153C47] font-mono">{user?.phoneNumber || '—'}</strong>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-[#52717A] font-medium">Username</span>
                <strong className="text-[#153C47]">@{user?.username || '—'}</strong>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-[#52717A] font-medium">Password Management</span>
                <span className="font-bold text-[#008e7b] text-[10px] bg-[#E5F8F4] px-2 py-0.5 rounded-full border border-[#00BFA6]/30">
                  Assigned by Staff
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#52717A] font-medium">Account Status</span>
                <span className="font-bold text-[#75C94B] uppercase text-[10px] bg-[#f0f9ed] px-2 py-0.5 rounded-full border border-[#75C94B]/30">
                  {user?.status || 'Active'}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="text-[11px] text-[#52717A] space-y-1">
                <span className="font-bold text-[#153C47] block">Clinic Contact:</span>
                <p>{APP_CONFIG.HOSPITAL_NAME}</p>
                <p>Phone: <a href={`tel:${APP_CONFIG.PHONE}`} className="text-[#00BFA6] font-bold hover:underline">{APP_CONFIG.PHONE_DISPLAY}</a></p>
                <p>OPD: 10:00 AM – 1:00 PM (Sat & Tue Closed)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboardPage;
