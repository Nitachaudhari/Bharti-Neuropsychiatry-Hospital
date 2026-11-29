import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Brain,
  Printer,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  Calendar,
  Layers,
  Sparkles,
  Info,
  Globe,
  HeartPulse,
  Compass,
  Check,
  TrendingUp,
  Stethoscope,
  Clock
} from 'lucide-react';
import { kieiApiService } from '../services/kieiApiService';
import {
  REPORT_UI_TRANSLATIONS,
  BLOCK_DIMENSIONS,
  C_SCALE_LOCALIZATION
} from '../data/kieiReportTranslations';

export const KieiClinicalReportView = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [selectedLang, setSelectedLang] = useState('en');

  // Doctor Review & Approval state
  const [approvalActionLoading, setApprovalActionLoading] = useState(false);
  const [approvalMessage, setApprovalMessage] = useState(null);
  const [reviewNoteInput, setReviewNoteInput] = useState('');

  const handleApprove = async () => {
    try {
      setApprovalActionLoading(true);
      setApprovalMessage(null);
      const res = await kieiApiService.approveReport(assignmentId, reviewNoteInput);
      if (res?.success) {
        setReportData(prev => ({
          ...prev,
          approvalStatus: 'APPROVED',
          reviewedByName: res.data?.reviewedByName || 'Doctor',
          reviewedAt: res.data?.reviewedAt || new Date().toISOString()
        }));
        setApprovalMessage({ type: 'success', text: 'Results approved and released! The patient can now view their approved report in their dashboard.' });
      } else {
        setApprovalMessage({ type: 'error', text: res?.error?.message || 'Failed to approve report.' });
      }
    } catch (err) {
      setApprovalMessage({ type: 'error', text: err.message || 'Error executing doctor approval.' });
    } finally {
      setApprovalActionLoading(false);
    }
  };

  const handleReject = async () => {
    try {
      setApprovalActionLoading(true);
      setApprovalMessage(null);
      const res = await kieiApiService.rejectReport(assignmentId, reviewNoteInput);
      if (res?.success) {
        setReportData(prev => ({
          ...prev,
          approvalStatus: 'REJECTED',
          reviewedByName: res.data?.reviewedByName || 'Doctor',
          reviewedAt: res.data?.reviewedAt || new Date().toISOString()
        }));
        setApprovalMessage({ type: 'warning', text: 'Report marked as rejected/held. Patient access remains restricted.' });
      } else {
        setApprovalMessage({ type: 'error', text: res?.error?.message || 'Failed to update report status.' });
      }
    } catch (err) {
      setApprovalMessage({ type: 'error', text: err.message || 'Error rejecting report.' });
    } finally {
      setApprovalActionLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const fetchReport = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await kieiApiService.getReport(assignmentId);
        if (res?.success && isMounted) {
          setReportData(res.data);
          if (res.data?.language && ['en', 'mr', 'hi'].includes(res.data.language)) {
            setSelectedLang(res.data.language);
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error('Failed to load KIEI report:', err);
          setError(err.message || 'Could not load KIEI clinical report.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchReport();
    return () => {
      isMounted = false;
    };
  }, [assignmentId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7FBF8] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-14 h-14 border-4 border-[#00BFA6] border-t-transparent rounded-full animate-spin mb-4"></div>
        <h2 className="text-xl font-bold text-[#153C47]">Generating K.I.E.I. Clinical Report...</h2>
        <p className="text-sm text-gray-500 mt-2">Calculating C-Scale conversion, normative distributions and behavioral guidance</p>
      </div>
    );
  }

  if (error || !reportData) {
    const isPendingApproval = error && (error.includes('pending') || error.includes('awaiting doctor') || error.includes('approval'));
    return (
      <div className="min-h-screen bg-[#F7FBF8] flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-sm text-center space-y-5">
          {isPendingApproval ? (
            <>
              <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
                <Clock className="w-8 h-8" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-300">
                Pending Doctor Approval
              </span>
              <h2 className="text-xl font-extrabold text-[#153C47]">Assessment Submitted Successfully</h2>
              <p className="text-xs text-gray-600 leading-relaxed">
                Your assessment has been submitted and is awaiting doctor review. Your results will become available after approval by the doctor.
              </p>
              <button
                onClick={() => navigate('/patient/dashboard')}
                className="w-full py-3 px-5 bg-[#00BFA6] text-white rounded-xl text-xs font-bold hover:bg-[#00a892] transition cursor-pointer"
              >
                Return to Patient Dashboard
              </button>
            </>
          ) : (
            <>
              <AlertCircle className="w-14 h-14 text-rose-500 mx-auto" />
              <h2 className="text-2xl font-extrabold text-[#153C47]">Report Unavailable</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{error || 'Report could not be found.'}</p>
              <button
                onClick={() => navigate(-1)}
                className="w-full py-3 px-5 bg-[#00BFA6] text-white rounded-xl text-sm font-bold hover:bg-[#00a892] transition cursor-pointer"
              >
                Go Back
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  const {
    patient,
    rawScore,
    cScaleScore = 5,
    classification,
    interpretationText,
    clinicalGuidance,
    blockScores,
    zScore,
    psychologistName,
    completedAt,
    isClinician
  } = reportData;

  const guidance = clinicalGuidance || {};
  const ui = REPORT_UI_TRANSLATIONS[selectedLang] || REPORT_UI_TRANSLATIONS.en;

  // Language display labels
  const langLabels = {
    en: { name: 'English', native: 'English' },
    mr: { name: 'Marathi', native: 'मराठी' },
    hi: { name: 'Hindi', native: 'हिंदी' }
  };

  // Localized C-Scale diagnostic profile
  const cScaleProfile = C_SCALE_LOCALIZATION[cScaleScore] || C_SCALE_LOCALIZATION[4] || {};
  const localizedClassification =
    cScaleProfile.classification?.[selectedLang] ||
    classification ||
    (cScaleScore <= 3 ? ui.extravert : cScaleScore === 4 ? ui.ambivert : ui.introvert);

  const localizedSeverity = cScaleProfile.severityLevel?.[selectedLang] || ui.standardContinuum;
  const localizedExplanation = cScaleProfile.detailedExplanation?.[selectedLang] || guidance.detailedExplanation || interpretationText;
  const localizedDailyLife = cScaleProfile.dailyLifeImpact?.[selectedLang] || guidance.dailyLifeImpact;
  const localizedVulnerabilities = cScaleProfile.potentialVulnerabilities?.[selectedLang] || [];
  const localizedSolutions = cScaleProfile.clinicalSolutions?.[selectedLang] || guidance.clinicalSolutions || [];

  // C-Scale zone badge styling
  const getCScaleColor = (scale) => {
    if (scale <= 3) return 'text-amber-800 bg-amber-50 border-amber-300'; // Extravert
    if (scale === 4) return 'text-emerald-800 bg-emerald-50 border-emerald-300'; // Ambivert
    return 'text-indigo-800 bg-indigo-50 border-indigo-300'; // Introvert
  };

  return (
    <div className="min-h-screen bg-[#F7FBF8] text-[#153C47] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 print:p-0 print:bg-white print:text-black">
      {/* High-Precision A4 Print Optimization Stylesheet */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm 10mm 10mm 10mm;
          }
          html, body {
            background: #ffffff !important;
            font-size: 11px !important;
            color: #0f172a !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print-avoid-break {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
        }
      `}</style>

      <div className="max-w-5xl mx-auto space-y-8 print:space-y-4 print:max-w-none">
        {/* Navigation & Action Bar with Language Switcher */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs print:hidden">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-bold text-slate-700 shadow-xs transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          </div>

          {/* Multilingual Selector: English / Marathi / Hindi */}
          <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80">
            <Globe className="w-4 h-4 text-slate-500 ml-2 shrink-0" />
            <span className="text-xs font-bold text-slate-500 mr-1 hidden sm:inline">Report Language:</span>
            {['en', 'mr', 'hi'].map((l) => (
              <button
                key={l}
                onClick={() => setSelectedLang(l)}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                  selectedLang === l
                    ? 'bg-[#00BFA6] text-white shadow-sm ring-1 ring-[#00BFA6]'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'
                }`}
              >
                {langLabels[l].native}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white text-sm font-extrabold shadow-sm transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Export PDF</span>
            </button>
          </div>
        </div>

        {/* Doctor Review & Approval Action Card (Hidden on Print; Visible to Clinicians) */}
        {isClinician && (
          <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 shadow-sm print:hidden space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#00BFA6]" />
                <div>
                  <h3 className="text-base font-extrabold text-[#153C47]">Doctor Clinical Verification & Approval</h3>
                  <p className="text-xs text-slate-500">Patient cannot view scores or report interpretations until doctor explicitly approves.</p>
                </div>
              </div>
              <div>
                {reportData.approvalStatus === 'APPROVED' ? (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Status: Results Approved & Released
                  </span>
                ) : reportData.approvalStatus === 'REJECTED' ? (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-rose-50 text-rose-800 border border-rose-300">
                    <AlertCircle className="w-4 h-4 text-rose-600" />
                    Status: Results Held / Clinical Follow-Up
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-amber-50 text-amber-900 border border-amber-300 animate-pulse">
                    <Clock className="w-4 h-4 text-amber-600" />
                    Status: Pending Doctor Review & Approval
                  </span>
                )}
              </div>
            </div>

            {approvalMessage && (
              <div className={`p-3 rounded-xl text-xs font-bold border ${
                approvalMessage.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : approvalMessage.type === 'warning'
                  ? 'bg-amber-50 text-amber-900 border-amber-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}>
                {approvalMessage.text}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-8 space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Examiner Review Note / Clinical Recommendations (Optional):
                </label>
                <input
                  type="text"
                  value={reviewNoteInput}
                  onChange={(e) => setReviewNoteInput(e.target.value)}
                  placeholder="e.g., C-Scale disposition verified; proceed with supportive counseling."
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6] focus:border-transparent bg-slate-50/50"
                />
              </div>

              <div className="md:col-span-4 flex items-center gap-2">
                <button
                  type="button"
                  disabled={approvalActionLoading}
                  onClick={handleApprove}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Approve & Release</span>
                </button>
                <button
                  type="button"
                  disabled={approvalActionLoading}
                  onClick={handleReject}
                  className="py-2.5 px-3 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold transition disabled:opacity-50 cursor-pointer"
                >
                  Hold
                </button>
              </div>
            </div>

            {reportData.reviewedByName && (
              <div className="text-[11px] text-slate-500 pt-1">
                Last reviewed by: <strong className="text-slate-700">{reportData.reviewedByName}</strong> {reportData.reviewedAt ? `on ${new Date(reportData.reviewedAt).toLocaleString()}` : ''}
              </div>
            )}
          </div>
        )}

        {/* Clinical Report Sheet */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-12 print:border-none print:shadow-none print:p-0 space-y-8 print:space-y-4">
          {/* Header Banner */}
          <div className="border-b-2 border-slate-100 pb-6 print:pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-6 print:gap-2 print-avoid-break">
            <div className="space-y-1.5 print:space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E5F8F4] text-[#008e7b] border border-[#00BFA6]/30 print:px-2 print:py-0.5 print:text-[10px]">
                  {ui.documentBadge}
                </span>
                <span className="text-gray-300">&bull;</span>
                <span className="text-xs font-semibold text-gray-500 print:text-[10px]">
                  {ui.normBaseline}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#153C47] tracking-tight print:text-2xl">
                Bharti Neuropsychiatry Hospital
              </h1>
              <p className="text-sm sm:text-base text-gray-600 font-medium print:text-xs">
                The Mind Solutions Center & Hospital &bull; Medical Director: <strong className="text-[#153C47]">Dr. Parag Keshav Mahajan (M.D. Psychiatry)</strong>
              </p>
              <p className="text-xs text-gray-500 print:text-[10px]">
                Bhusawal, Jalgaon District, Maharashtra, India &bull; Helpline: +91 91434 30505
              </p>
            </div>

            <div className="text-left sm:text-right sm:border-l sm:pl-8 border-slate-200 space-y-1 print:space-y-0.5 shrink-0 print:border-none print:pl-0">
              <div className="text-base sm:text-lg font-extrabold text-[#153C47] print:text-sm">
                {ui.testTitle}
              </div>
              <div className="text-xs sm:text-sm text-gray-500 font-medium print:text-[10px]">
                {ui.department}
              </div>
              <div className="text-xs sm:text-sm text-[#008e7b] font-bold bg-[#E5F8F4] px-3 py-1 rounded-xl inline-block print:px-2 print:py-0.5 print:text-[10px]">
                {ui.assessmentDate} {completedAt ? new Date(completedAt).toLocaleDateString() : new Date().toLocaleDateString()}
              </div>
            </div>
          </div>

          {/* Patient Details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-[#F7FBF8] border border-slate-200/90 text-sm print:p-2.5 print:gap-2 print:rounded-xl print:text-xs print-avoid-break">
            <div className="space-y-0.5">
              <span className="text-[10px] sm:text-xs uppercase font-bold text-gray-500 tracking-wider block">
                {ui.fullName}
              </span>
              <strong className="text-sm sm:text-base font-extrabold text-[#153C47] block print:text-xs">
                {patient?.fullName || 'N/A'}
              </strong>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] sm:text-xs uppercase font-bold text-gray-500 tracking-wider block">
                {ui.patientId}
              </span>
              <strong className="text-sm sm:text-base font-mono font-extrabold text-[#153C47] block print:text-xs">
                {patient?.patientId || 'N/A'}
              </strong>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] sm:text-xs uppercase font-bold text-gray-500 tracking-wider block">
                {ui.ageGender}
              </span>
              <strong className="text-sm sm:text-base font-extrabold text-[#153C47] block print:text-xs">
                {patient?.age || 'N/A'} {ui.years} / {(patient?.gender || 'N/A').toUpperCase()}
              </strong>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] sm:text-xs uppercase font-bold text-gray-500 tracking-wider block">
                {ui.supervisingDoctor}
              </span>
              <strong className="text-sm sm:text-base font-extrabold text-[#153C47] block print:text-xs">
                {psychologistName || 'Dr. Parag Keshav Mahajan'}
              </strong>
            </div>
          </div>

          {/* ======================================================== */}
          {/* C-SCALE STANDARDIZED DIAGNOSTIC DISPOSITION CARD         */}
          {/* ======================================================== */}
          <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200 bg-linear-to-br from-slate-50 via-white to-[#E5F8F4]/30 space-y-4 sm:space-y-6 shadow-xs print:p-3 print:space-y-2 print:rounded-xl print-avoid-break">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 border-b border-slate-200/80 pb-4 sm:pb-6 print:pb-2">
              <div className="space-y-1">
                <span className="text-[11px] sm:text-sm font-extrabold uppercase tracking-wider text-slate-500 block">
                  {ui.classificationLabel}
                </span>
                <h2 className="text-xl sm:text-3xl font-black text-[#153C47] print:text-lg">
                  {localizedClassification}
                </h2>
                <div className="inline-block text-[11px] sm:text-sm font-bold text-slate-600 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full mt-0.5 print:text-[10px]">
                  {localizedSeverity}
                </div>
              </div>

              <div className="flex items-center gap-3 sm:gap-4">
                <div className={`px-4 sm:px-6 py-2 sm:py-3 rounded-2xl border text-center ${getCScaleColor(cScaleScore)} print:px-3 print:py-1.5`}>
                  <div className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider">{ui.cScaleLabel}</div>
                  <div className="text-2xl sm:text-4xl font-black">{cScaleScore} / 10</div>
                </div>

                {isClinician && (
                  <div className="px-3.5 sm:px-5 py-2 sm:py-3 rounded-2xl border border-slate-200 bg-white text-center font-mono print:px-3 print:py-1.5">
                    <div className="text-[10px] sm:text-xs text-gray-500 uppercase font-sans font-bold">{ui.rawScoreLabel}</div>
                    <div className="text-xl sm:text-2xl font-black text-[#153C47]">{rawScore}</div>
                    {zScore !== undefined && (
                      <div className="text-[10px] text-gray-500 mt-0.5">z: {typeof zScore === 'number' ? zScore.toFixed(2) : zScore}</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Visual 11-Point C-Scale Continuum Strip (0 to 10) */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[11px] sm:text-sm font-bold text-gray-600 px-1 print:text-[9.5px]">
                <span className="text-amber-800">{ui.extravert} (0 - 3)</span>
                <span className="text-emerald-800">{ui.ambivert} (4 - 6)</span>
                <span className="text-indigo-800">{ui.introvert} (7 - 10)</span>
              </div>
              <div className="grid grid-cols-11 gap-1 sm:gap-2">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                  const isCurrent = num === cScaleScore;
                  const zoneColor =
                    num <= 3
                      ? 'bg-amber-100 text-amber-900 border border-amber-200'
                      : num <= 6
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                      : 'bg-indigo-100 text-indigo-900 border border-indigo-200';

                  return (
                    <div
                      key={num}
                      className={`h-8 sm:h-12 rounded-xl sm:rounded-2xl flex flex-col items-center justify-center font-black text-xs sm:text-base transition print:h-7 print:text-xs ${
                        isCurrent
                          ? 'ring-2 sm:ring-4 ring-[#00BFA6] bg-[#00BFA6] text-white shadow-sm scale-105'
                          : zoneColor
                      }`}
                    >
                      <span>{num}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* AI PSYCHOLOGICAL ANALYSIS & CLINICAL DIAGNOSTIC TOOLS    */}
          {/* ======================================================== */}
          <div className="space-y-4 sm:space-y-6 pt-2 print:space-y-2 print:pt-1">
            <div className="border-b-2 border-slate-100 pb-3 print:pb-1.5 flex items-center justify-between print-avoid-break">
              <h3 className="text-base sm:text-2xl font-extrabold text-[#153C47] flex items-center gap-2.5 print:text-sm">
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-[#00BFA6]" />
                <span>{ui.explanationTitle}</span>
              </h3>
              <span className="text-[10px] sm:text-xs font-bold px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-emerald-100 text-emerald-800 print:text-[9.5px]">
                {selectedLang === 'mr' ? 'AI क्लिनिकल विश्लेषण' : selectedLang === 'hi' ? 'AI नैदानिक विश्लेषण' : 'AI Clinical Insights'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 print:grid-cols-2 print:gap-2">
              {/* Detailed Explanation */}
              <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-[#E5F8F4]/40 border border-[#00BFA6]/30 space-y-2 print:p-2.5 print:space-y-1 print:rounded-xl print-avoid-break">
                <span className="font-extrabold text-[#008e7b] text-xs sm:text-sm uppercase tracking-wider flex items-center gap-1.5 print:text-[10px]">
                  <Brain className="w-3.5 h-3.5" />
                  <span>{selectedLang === 'mr' ? 'वर्तन आणि व्यक्तिमत्त्व प्रोफाइल' : selectedLang === 'hi' ? 'व्यवहार एवं व्यक्तित्व प्रोफ़ाइल' : 'Behavioral & Psychological Profile'}</span>
                </span>
                <p className="text-xs sm:text-base text-slate-800 leading-relaxed font-normal print:text-[10px] print:leading-tight">
                  {localizedExplanation}
                </p>
              </div>

              {/* Daily Life Impact */}
              {localizedDailyLife && (
                <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-50 border border-slate-200 space-y-2 print:p-2.5 print:space-y-1 print:rounded-xl print-avoid-break">
                  <span className="font-extrabold text-slate-700 text-xs sm:text-sm uppercase tracking-wider flex items-center gap-1.5 print:text-[10px]">
                    <Compass className="w-3.5 h-3.5 text-slate-600" />
                    <span>{ui.dailyLifeTitle}</span>
                  </span>
                  <p className="text-xs sm:text-base text-slate-800 leading-relaxed font-normal print:text-[10px] print:leading-tight">
                    {localizedDailyLife}
                  </p>
                </div>
              )}
            </div>

            {/* Potential Challenges / Vulnerabilities to Watch For */}
            {Array.isArray(localizedVulnerabilities) && localizedVulnerabilities.length > 0 && (
              <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-amber-50/70 border border-amber-200/90 space-y-2 print:p-2.5 print:space-y-1 print:rounded-xl print-avoid-break">
                <span className="font-extrabold text-amber-900 text-xs sm:text-sm uppercase tracking-wider flex items-center gap-1.5 print:text-[10px]">
                  <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
                  <span>{ui.vulnerabilitiesTitle}</span>
                </span>
                <ul className="space-y-1.5 text-xs sm:text-base text-amber-950 font-medium print:text-[10px] print:space-y-0.5">
                  {localizedVulnerabilities.map((vuln, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0"></span>
                      <span>{vuln}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actionable Clinical Solutions & Behavioral Adaptations */}
            {Array.isArray(localizedSolutions) && localizedSolutions.length > 0 && (
              <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white border border-slate-200 shadow-xs space-y-3 print:p-2.5 print:space-y-1 print:rounded-xl print-avoid-break">
                <span className="font-extrabold text-[#153C47] text-xs sm:text-base uppercase tracking-wider flex items-center gap-1.5 print:text-[10px]">
                  <Stethoscope className="w-4 h-4 text-[#00BFA6]" />
                  <span>{ui.solutionsTitle}</span>
                </span>
                <ul className="space-y-2 text-xs sm:text-base text-slate-800 print:text-[10px] print:space-y-1">
                  {localizedSolutions.map((sol, idx) => (
                    <li key={idx} className="flex items-start gap-2 p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-100 print:p-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#00BFA6] shrink-0 mt-0.5" />
                      <span className="leading-snug">{sol}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* ======================================================== */}
          {/* FIVE-BLOCK CLINICAL SCORING BREAKDOWN (Items 1 to 70)   */}
          {/* ======================================================== */}
          {blockScores && (
            <div className="space-y-3 sm:space-y-4 pt-3 sm:pt-4 print:space-y-1.5 print:pt-1 print-avoid-break">
              <div className="border-b-2 border-slate-100 pb-2 print:pb-1">
                <h3 className="text-base sm:text-2xl font-extrabold text-[#153C47] flex items-center gap-2 print:text-sm">
                  <Layers className="w-5 h-5 text-[#00BFA6]" />
                  <span>{ui.blockTableTitle}</span>
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5 print:text-[10px]">
                  {selectedLang === 'mr' ? '७० प्रश्नांचे ५ क्लिनिकल विभागांनुसार सविस्तर गुण विश्लेषण' : selectedLang === 'hi' ? '७० प्रश्नों का ५ नैदानिक ब्लॉकों के अनुसार विस्तृत स्कोर विश्लेषण' : 'Comprehensive dimensional breakdown across all 70 psychometric inventory items'}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4 text-xs sm:text-sm print:grid-cols-5 print:gap-1.5">
                {/* Block A */}
                <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1 print:p-2 print:rounded-lg print-avoid-break">
                  <div className="text-gray-500 text-[10px] sm:text-xs uppercase font-extrabold tracking-wider">Block A (1-11)</div>
                  <div className="text-lg sm:text-2xl font-black text-[#153C47] print:text-sm">Score: {blockScores.A}</div>
                  <div className="text-[10px] sm:text-xs text-gray-600 font-medium">Objective Situations</div>
                </div>

                {/* Block B */}
                <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1 print:p-2 print:rounded-lg print-avoid-break">
                  <div className="text-gray-500 text-[10px] sm:text-xs uppercase font-extrabold tracking-wider">Block B (12-28)</div>
                  <div className="text-lg sm:text-2xl font-black text-[#153C47] print:text-sm">Score: {blockScores.B}</div>
                  <div className="text-[10px] sm:text-xs text-gray-600 font-medium">Introspection</div>
                </div>

                {/* Block C */}
                <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1 print:p-2 print:rounded-lg print-avoid-break">
                  <div className="text-gray-500 text-[10px] sm:text-xs uppercase font-extrabold tracking-wider">Block C (29-42)</div>
                  <div className="text-lg sm:text-2xl font-black text-[#153C47] print:text-sm">Score: {blockScores.C}</div>
                  <div className="text-[10px] sm:text-xs text-gray-600 font-medium">Activity Pairs</div>
                </div>

                {/* Block D */}
                <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1 print:p-2 print:rounded-lg print-avoid-break">
                  <div className="text-gray-500 text-[10px] sm:text-xs uppercase font-extrabold tracking-wider">Block D (43-56)</div>
                  <div className="text-lg sm:text-2xl font-black text-[#153C47] print:text-sm">Score: {blockScores.D}</div>
                  <div className="text-[10px] sm:text-xs text-gray-600 font-medium">Affective Occurrence</div>
                </div>

                {/* Block E */}
                <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1 print:p-2 print:rounded-lg print-avoid-break">
                  <div className="text-gray-500 text-[10px] sm:text-xs uppercase font-extrabold tracking-wider">Block E (57-70)</div>
                  <div className="text-lg sm:text-2xl font-black text-[#153C47] print:text-sm">Score: {blockScores.E}</div>
                  <div className="text-[10px] sm:text-xs text-gray-600 font-medium">Forced-Choice Habits</div>
                </div>
              </div>
            </div>
          )}

          {/* Clinician Signature Section */}
          <div className="pt-6 sm:pt-10 border-t-2 border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6 text-xs sm:text-sm text-gray-600 print:pt-4 print:gap-2 print-avoid-break">
            <div className="space-y-1.5">
              <div className="font-extrabold text-base text-[#153C47]">Bharti Neuropsychiatry Hospital</div>
              <div className="text-sm">The Mind Solutions Center &bull; Bhusawal, Maharashtra, India</div>
              <div className="text-xs text-gray-500 font-medium">
                {ui.clinicalNotice}
              </div>
            </div>

            <div className="text-left sm:text-right space-y-1.5">
              <div className="text-base font-extrabold text-[#153C47]">
                Dr. Parag Keshav Mahajan
              </div>
              <div className="text-xs sm:text-sm text-gray-600 font-medium">M.D. (Psychiatry) &bull; Medical Director</div>
              <div className="text-xs text-emerald-700 font-bold flex items-center sm:justify-end gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{ui.verifiedApproved}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
