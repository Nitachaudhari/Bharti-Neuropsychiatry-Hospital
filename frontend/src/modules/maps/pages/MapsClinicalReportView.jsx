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
  Award,
  Sparkles,
  Globe,
  Activity,
  HeartPulse,
  Compass,
  Stethoscope,
  TrendingUp,
  Check,
  Clock
} from 'lucide-react';
import { mapsApiService } from '../services/mapsApiService';
import { getStenClassificationLevel } from '../data/mapsPersonalityInterpretations';
import {
  REPORT_UI,
  DIMENSION_TRANSLATIONS,
  getReportUIString,
  getLocalizedDimName,
  getLocalizedDimInterpretation,
  getLocalizedOverallAnalysis
} from '../data/mapsReportTranslations';

export const MapsClinicalReportView = () => {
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
      const res = await mapsApiService.approveReport(assignmentId, reviewNoteInput);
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
      const res = await mapsApiService.rejectReport(assignmentId, reviewNoteInput);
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
        const res = await mapsApiService.getReport(assignmentId);
        if (res?.success && isMounted) {
          setReportData(res.data);
          if (res.data?.language && ['en', 'mr', 'hi'].includes(res.data.language)) {
            setSelectedLang(res.data.language);
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error('Failed to load Personality Test report:', err);
          setError(err.message || 'Could not load Personality Test clinical report.');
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
      <div className="min-h-screen bg-[#F4F7FA] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-14 h-14 border-4 border-[#00BFA6] border-t-transparent rounded-full animate-spin mb-4"></div>
        <h2 className="text-xl font-bold text-[#153C47]">Generating Personality Test Report...</h2>
        <p className="text-sm text-gray-500 mt-2">Retrieving standardized 20-factor psychometric profile and clinical scoring</p>
      </div>
    );
  }

  if (error || !reportData) {
    const isPendingApproval = error && (error.includes('pending') || error.includes('awaiting doctor') || error.includes('approval'));
    return (
      <div className="min-h-screen bg-[#F4F7FA] flex flex-col items-center justify-center p-6">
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

  const { patient, profile, analysis, normGroup, completedAt, isClinician } = reportData;
  const rawOverall = analysis?.overallAnalysis || {};
  const localizedOverall = getLocalizedOverallAnalysis(rawOverall, selectedLang, profile);
  const ui = REPORT_UI[selectedLang] || REPORT_UI.en;

  // Language display labels
  const langLabels = {
    en: { name: 'English', native: 'English' },
    mr: { name: 'Marathi', native: 'मराठी' },
    hi: { name: 'Hindi', native: 'हिंदी' }
  };

  // Helper: compute clinical indicators from sten scores
  const getDimensionSten = (code) => {
    if (!Array.isArray(profile)) return 5;
    const found = profile.find(p => p.code === code);
    return found ? (found.stenScore || 5) : 5;
  };

  // Emotional Vulnerability Index: Average of Tension (Te), Emotional Stability (Es reversed), Apprehension (Ap)
  const teSten = getDimensionSten('Te');
  const esSten = getDimensionSten('Es');
  const apSten = getDimensionSten('Ap');
  const emotionalStrainRaw = ((teSten + (11 - esSten) + apSten) / 3).toFixed(1);

  // Social Boldness & Adaptability: Boldness (Bo), Sociability (So), Adaptability (Ad)
  const boSten = getDimensionSten('Bo');
  const soSten = getDimensionSten('So');
  const adSten = getDimensionSten('Ad');
  const socialAssertivenessRaw = ((boSten + soSten + adSten) / 3).toFixed(1);

  // Conscientiousness & Duty Orientation: Orderliness (Or), Duty Orientation (Du), Achievement (Am)
  const orSten = getDimensionSten('Or');
  const duSten = getDimensionSten('Du');
  const amSten = getDimensionSten('Am');
  const conscientiousnessRaw = ((orSten + duSten + amSten) / 3).toFixed(1);

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-[#153C47] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 print:p-0 print:bg-white print:text-black">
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
          .print-dim-grid {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 6px !important;
          }
          .print-dim-item {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            padding: 6px 8px !important;
            margin-bottom: 4px !important;
            border-radius: 6px !important;
            font-size: 10px !important;
            line-height: 1.35 !important;
            border: 1px solid #cbd5e1 !important;
          }
          .print-compact-card {
            padding: 8px 12px !important;
            margin-bottom: 8px !important;
            border-radius: 8px !important;
          }
        }
      `}</style>

      <div className="max-w-5xl mx-auto space-y-8 print:space-y-4 print:max-w-none">
        {/* Navigation & Action Bar with Language Switcher (Hidden on Print) */}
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
                  placeholder="e.g., Valid Sten profile; suitable for supportive psychotherapy counseling."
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
          {/* Hospital Header Banner */}
          <div className="border-b-2 border-slate-100 pb-6 print:pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-6 print:gap-2 print-avoid-break">
            <div className="space-y-1.5 print:space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E5F8F4] text-[#008e7b] border border-[#00BFA6]/30 print:px-2 print:py-0.5 print:text-[10px]">
                  {selectedLang === 'mr' ? 'अधिकृत मानसशास्त्रीय मूल्यमापन अहवाल' : selectedLang === 'hi' ? 'आधिकारिक मनोवैज्ञानिक मूल्यांकन रिपोर्ट' : 'Official Clinical Psychometry Report'}
                </span>
                <span className="text-gray-300">&bull;</span>
                <span className="text-xs font-semibold text-gray-500 print:text-[10px]">
                  {getReportUIString('normGroup', selectedLang)} {normGroup ? normGroup.toUpperCase() : 'COMBINED'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#153C47] tracking-tight print:text-2xl">
                Bharti Neuropsychiatry Clinic
              </h1>
              <p className="text-sm sm:text-base text-gray-600 font-medium print:text-xs">
                The Mind Solutions Center & Clinic &bull; Medical Director: <strong className="text-[#153C47]">Dr. Parag Keshav Mahajan (M.D. Psychiatry)</strong>
              </p>
              <p className="text-xs text-gray-500 print:text-[10px]">
                Bhusawal, Jalgaon District, Maharashtra, India &bull; Helpline: +91 91434 30505
              </p>
            </div>

            <div className="text-left sm:text-right sm:border-l sm:pl-8 border-slate-200 space-y-1 print:space-y-0.5 shrink-0 print:border-none print:pl-0">
              <div className="text-base sm:text-lg font-extrabold text-[#153C47] print:text-sm">
                {ui.reportTitle}
              </div>
              <div className="text-xs sm:text-sm text-gray-500 font-medium print:text-[10px]">
                147-Item Standardized Adult Inventory
              </div>
              <div className="text-xs sm:text-sm text-[#008e7b] font-bold bg-[#E5F8F4] px-3 py-1 rounded-xl inline-block print:px-2 print:py-0.5 print:text-[10px]">
                {ui.assessmentDate} {completedAt ? new Date(completedAt).toLocaleDateString() : new Date().toLocaleDateString()}
              </div>
            </div>
          </div>

          {/* Patient Demographic Card */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-[#F4F7FA] border border-slate-200/90 text-sm print:p-2.5 print:gap-2 print:rounded-xl print:text-xs print-avoid-break">
            <div className="space-y-0.5">
              <span className="text-[10px] sm:text-xs uppercase font-bold text-gray-500 tracking-wider block">
                {getReportUIString('candidateName', selectedLang)}
              </span>
              <strong className="text-sm sm:text-base font-extrabold text-[#153C47] block print:text-xs">
                {patient?.fullName || 'N/A'}
              </strong>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] sm:text-xs uppercase font-bold text-gray-500 tracking-wider block">
                {getReportUIString('candidateId', selectedLang)}
              </span>
              <strong className="text-sm sm:text-base font-mono font-extrabold text-[#153C47] block print:text-xs">
                {patient?.patientId || 'N/A'}
              </strong>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] sm:text-xs uppercase font-bold text-gray-500 tracking-wider block">
                {getReportUIString('ageSex', selectedLang)}
              </span>
              <strong className="text-sm sm:text-base font-extrabold text-[#153C47] block print:text-xs">
                {patient?.age || 'N/A'} {getReportUIString('years', selectedLang)} / {(patient?.gender || 'N/A').toUpperCase()}
              </strong>
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] sm:text-xs uppercase font-bold text-gray-500 tracking-wider block">
                {selectedLang === 'mr' ? 'मूल्यमापन स्थिती' : selectedLang === 'hi' ? 'मूल्यांकन स्थिति' : 'Assessment Status'}
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-extrabold text-xs sm:text-sm print:text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{selectedLang === 'mr' ? 'सत्यापित पूर्ण' : selectedLang === 'hi' ? 'सत्यापित पूर्ण' : 'Verified Complete'}</span>
              </span>
            </div>
          </div>

          {/* ======================================================== */}
          {/* AI CLINICAL DIAGNOSTIC TOOLS & MULTI-AXIS MATRIX         */}
          {/* ======================================================== */}
          <div className="space-y-4 p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-[#E5F8F4]/30 bg-gradient-to-br from-[#E5F8F4]/40 via-white to-slate-50 border border-[#00BFA6]/30 shadow-sm print:p-2.5 print:space-y-2 print-avoid-break">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#00BFA6]/20 pb-4 print:pb-2">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-[#00BFA6]" />
                <h2 className="text-base sm:text-2xl font-extrabold text-[#153C47] print:text-sm">
                  {selectedLang === 'mr' ? 'AI क्लिनिकल निदान साधने आणि बहु-आयामी विश्लेषण' : selectedLang === 'hi' ? 'AI नैदानिक विश्लेषण उपकरण एवं बहु-आयामी मैट्रिक्स' : 'AI Clinical Diagnostic Tools & Multi-Axis Synthesis'}
                </h2>
              </div>
              <span className="text-[11px] sm:text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 print:text-[10px] print:px-2 print:py-0.5">
                {selectedLang === 'mr' ? 'डॉ. पराग महाजन क्लिनिकल अल्गोरिदम' : selectedLang === 'hi' ? 'डॉ. पराग महाजन नैदानिक एल्गोरिदम' : 'Dr. Parag Mahajan Clinical Engine'}
              </span>
            </div>

            {/* 3 Core Multi-Factor Indices */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-5 pt-1 print:grid-cols-3 print:gap-2">
              {/* Index 1: Emotional Vulnerability & Stress Reactivity */}
              <div className="p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1.5 print:p-2 print:space-y-1 print-avoid-break">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 print:text-[10px]">
                    <HeartPulse className="w-3.5 h-3.5 text-rose-500" />
                    <span>{selectedLang === 'mr' ? 'भावनिक ताण आणि संवेदनशीलता' : selectedLang === 'hi' ? 'भावनात्मक तनाव एवं संवेदनशीलता' : 'Emotional Strain Index'}</span>
                  </span>
                  <span className={`text-[11px] sm:text-xs font-bold px-2 py-0.5 rounded-full ${emotionalStrainRaw >= 7 ? 'bg-rose-100 text-rose-800' : emotionalStrainRaw <= 4 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>
                    {emotionalStrainRaw} / 10
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium print:text-[10px] print:leading-tight">
                  {emotionalStrainRaw >= 7
                    ? (selectedLang === 'mr' ? 'चिंता आणि अंतर्गत ताणाची उच्च संवेदनशीलता दिसून येते. विश्रांती तंत्र आणि समुपदेशन फायदेशीर ठरेल.' : selectedLang === 'hi' ? 'चिंता और आंतरिक तनाव की उच्च संवेदनशीलता दिखाई देती है। विश्राम तकनीक एवं परामर्श लाभकारी होगा।' : 'Elevated emotional sensitivity and stress vulnerability. Mindfulness and clinical stress mitigation recommended.')
                    : emotionalStrainRaw <= 4
                    ? (selectedLang === 'mr' ? 'उत्कृष्ट भावनिक स्थिरता आणि ताण हाताळण्याची संतुलित क्षमता दर्शवते.' : selectedLang === 'hi' ? 'उत्कृष्ट भावनात्मक स्थिरता और तनाव प्रबंधन की संतुलित क्षमता प्रदर्शित होती है।' : 'Resilient emotional baseline with high frustration tolerance and calm disposition.')
                    : (selectedLang === 'mr' ? 'दैनंदिन आव्हानांमध्ये सामान्य आणि संतुलित भावनिक प्रतिसाद दर्शवते.' : selectedLang === 'hi' ? 'दैनिक चुनौतियों में सामान्य और संतुलित भावनात्मक प्रतिक्रिया प्रदर्शित होती है।' : 'Moderate adaptive coping mechanisms across conventional daily pressures.')}
                </p>
              </div>

              {/* Index 2: Social Assertiveness & Boldness */}
              <div className="p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1.5 print:p-2 print:space-y-1 print-avoid-break">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 print:text-[10px]">
                    <Compass className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{selectedLang === 'mr' ? 'सामाजिक आत्मविश्वास आणि धिटाई' : selectedLang === 'hi' ? 'सामाजिक आत्मविश्वास एवं मुखरता' : 'Social Assertiveness'}</span>
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                    {socialAssertivenessRaw} / 10
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium print:text-[10px] print:leading-tight">
                  {socialAssertivenessRaw >= 7
                    ? (selectedLang === 'mr' ? 'सार्वजनिक संवाद आणि मोठ्या समूहात पुढाकार घेण्याची सशक्त क्षमता.' : selectedLang === 'hi' ? 'सार्वजनिक बातचीत और बड़े समूहों में पहल करने की सशक्त क्षमता।' : 'High social confidence, outgoing communication, and proactive group presence.')
                    : socialAssertivenessRaw <= 4
                    ? (selectedLang === 'mr' ? 'मर्यादित आणि निवडक मित्रमंडळात शांतपणे संवाद साधण्यास पसंती.' : selectedLang === 'hi' ? 'सीमित और चुनिंदा दोस्तों के बीच शांत संवाद को प्राथमिकता।' : 'Reflective, guarded interpersonal approach; excels in one-on-one settings.')
                    : (selectedLang === 'mr' ? 'सामाजिक सहभागामध्ये समतोल आणि आवश्यकतेनुसार पुढाकार.' : selectedLang === 'hi' ? 'सामाजिक भागीदारी में संतुलन और आवश्यकतानुसार पहल।' : 'Balanced social adaptability suited for diverse workplace interactions.')}
                </p>
              </div>

              {/* Index 3: Conscientiousness & Duty Orientation */}
              <div className="p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1.5 print:p-2 print:space-y-1 print-avoid-break">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 print:text-[10px]">
                    <Award className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{selectedLang === 'mr' ? 'कर्तव्यदक्षता आणि उद्दिष्ट प्राप्ती' : selectedLang === 'hi' ? 'कर्तव्यनिष्ठा एवं लक्ष्य प्राप्ति' : 'Executive Discipline'}</span>
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {conscientiousnessRaw} / 10
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium print:text-[10px] print:leading-tight">
                  {conscientiousnessRaw >= 7
                    ? (selectedLang === 'mr' ? 'कामात उच्च शिस्त, काटेकोरपणा आणि ध्येयपूर्तीसाठी अथक परिश्रम.' : selectedLang === 'hi' ? 'कार्य में उच्च अनुशासन, सटीकता और लक्ष्य प्राप्ति के लिए निरंतर प्रयास।' : 'Exceptional organizational diligence, methodical execution, and high goal focus.')
                    : conscientiousnessRaw <= 4
                    ? (selectedLang === 'mr' ? 'अति-कडक नियमांपेक्षा लवचिक आणि सहज कार्यपद्धतीला प्राधान्य.' : selectedLang === 'hi' ? 'अत्यधिक कड़े नियमों के बजाय लचीली कार्यशैली को प्राथमिकता।' : 'Flexible, informal work orientation; responds best to spontaneous workflows.')
                    : (selectedLang === 'mr' ? 'नियम पाळणे आणि लवचिकता यांमध्ये योग्य समतोल.' : selectedLang === 'hi' ? 'नियम पालन और लचीलेपन में उचित संतुलन।' : 'Dependable duty adherence with appropriate practical flexibility.')}
                </p>
              </div>
            </div>

            {/* Executive Synthesis Summary */}
            <div className="p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-white border border-slate-200/90 space-y-2 print:p-2.5 print:space-y-1 print-avoid-break">
              <h3 className="text-xs sm:text-base font-extrabold text-[#008e7b] uppercase tracking-wider flex items-center gap-2 print:text-xs">
                <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-[#00BFA6]" />
                <span>{ui.overallSynthesisTitle}</span>
              </h3>
              <p className="text-xs sm:text-base text-slate-700 leading-relaxed font-normal print:text-[10.5px]">
                {localizedOverall?.overallProfile?.summary || localizedOverall?.overallProfile?.description || analysis?.summaryText || (selectedLang === 'mr' ? 'सर्व २० घटकांचे एकत्रित मानसशास्त्रीय मूल्यमापन खालीलप्रमाणे नोंदवले गेले आहे.' : selectedLang === 'hi' ? 'सभी २० आयामों का एकीकृत मनोवैज्ञानिक मूल्यांकन नीचे दर्ज किया गया है।' : 'Comprehensive psychometric summary recorded.')}
              </p>
            </div>

            {/* Key Strengths & Attention Areas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              {/* Strengths */}
              <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-3">
                <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>{ui.strengthsLabel}</span>
                </span>
                <ul className="space-y-2 text-xs sm:text-sm text-emerald-950 font-medium">
                  {(localizedOverall?.keyStrengths || []).slice(0, 5).map((str, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-2 shrink-0"></span>
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Areas for Attention */}
              <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-3">
                <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-amber-600" />
                  <span>{ui.areasForAttentionLabel}</span>
                </span>
                <ul className="space-y-2 text-xs sm:text-sm text-amber-950 font-medium">
                  {(localizedOverall?.areasForAttention || []).slice(0, 5).map((area, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-2 shrink-0"></span>
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* PSYCHOMETRIC STEN PROFILE CHART (1 to 10 Scale)         */}
          {/* ======================================================== */}
          <div className="space-y-6 pt-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-slate-100 pb-4 gap-3">
              <div>
                <h2 className="text-lg sm:text-2xl font-extrabold text-[#153C47] flex items-center gap-2.5">
                  <Layers className="w-6 h-6 text-[#00BFA6]" />
                  <span>{ui.dimensionsTableTitle}</span>
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
                  {ui.scaleNote} &bull; Standardized Personality Test Norms
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs sm:text-sm font-semibold text-gray-600">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-indigo-500"></span> {ui.levelLow} (1-3)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-emerald-500"></span> {ui.levelAverage} (4-7)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-amber-500"></span> {ui.levelHigh} (8-10)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-2.5 pt-2 print:grid-cols-2 print:gap-1.5">
              {Array.isArray(profile) && profile.map((dim) => {
                const sten = dim.stenScore || 5;
                const level = getStenClassificationLevel(sten);
                const localizedName = getLocalizedDimName(dim.code, selectedLang) || dim.name;
                const colorClass =
                  level === 'high'
                    ? 'bg-amber-500'
                    : level === 'low'
                    ? 'bg-indigo-500'
                    : 'bg-emerald-500';

                const levelBadgeClass =
                  level === 'high'
                    ? 'bg-amber-100 text-amber-800 border-amber-300'
                    : level === 'low'
                    ? 'bg-indigo-100 text-indigo-800 border-indigo-300'
                    : 'bg-emerald-100 text-emerald-800 border-emerald-300';

                return (
                  <div
                    key={dim.code}
                    className="p-2 sm:p-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#00BFA6]/40 transition space-y-1.5 shadow-2xs print:p-1.5 print:space-y-1 print:rounded-lg"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[11px] font-mono font-bold text-white bg-[#153C47] px-1.5 py-0.5 rounded shrink-0">
                          {dim.code}
                        </span>
                        <strong className="text-xs sm:text-sm font-bold text-[#153C47] truncate">
                          {localizedName}
                        </strong>
                      </div>

                      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        {isClinician && (
                          <span className="text-[10px] font-mono font-semibold text-gray-500 bg-slate-100 px-1.5 py-0.5 rounded">
                            Raw: {dim.rawScore}
                          </span>
                        )}
                        <span className="text-xs sm:text-sm font-extrabold text-[#153C47]">
                          Sten {sten}/10
                        </span>
                        <span className={`text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded-full border ${levelBadgeClass}`}>
                          {level === 'high' ? ui.levelHigh : level === 'low' ? ui.levelLow : ui.levelAverage}
                        </span>
                      </div>
                    </div>

                    {/* Sten Bar 1-10 */}
                    <div className="w-full bg-slate-100 rounded-full h-2 sm:h-2.5 overflow-hidden relative flex items-center print:h-2">
                      <div
                        className={`h-full ${colorClass} rounded-full transition-all duration-500`}
                        style={{ width: `${Math.max(10, (sten / 10) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ======================================================== */}
          {/* DETAILED 20-DIMENSION CLINICAL INTERPRETATIONS           */}
          {/* ======================================================== */}
          <div className="space-y-4 sm:space-y-6 pt-4 sm:pt-6 print:space-y-2 print:pt-2">
            <div className="border-b-2 border-slate-100 pb-3 print:pb-1.5 print-avoid-break">
              <h3 className="text-base sm:text-2xl font-extrabold text-[#153C47] flex items-center gap-2.5 print:text-sm">
                <Brain className="w-5 h-5 sm:w-6 sm:h-6 text-[#00BFA6]" />
                <span>{ui.detailedInterpretationsHeading}</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5 print:text-[10px]">
                {selectedLang === 'mr' ? 'प्रत्येक घटकाचे मानसशास्त्रीय स्पष्टीकरण, वर्तणूक गुणविशेष आणि सल्ले' : selectedLang === 'hi' ? 'प्रत्येक आयाम का मनोवैज्ञानिक विवरण, व्यवहार संबंधी विशेषताएँ एवं परामर्श' : 'Comprehensive dimension-by-dimension clinical behavioral descriptions'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 print:grid-cols-2 print:gap-2 print-dim-grid">
              {Array.isArray(profile) && profile.map((dim) => {
                const sten = dim.stenScore || 5;
                const level = getStenClassificationLevel(sten);
                const localizedDim = getLocalizedDimInterpretation(dim.code, sten, {
                  name: dim.name,
                  shortMeaning: dim.highScoreDescription,
                  detailedExplanation: dim.highScoreDescription
                }, selectedLang);

                return (
                  <div
                    key={dim.code}
                    className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 bg-white hover:border-[#00BFA6]/50 shadow-xs transition space-y-2.5 sm:space-y-4 text-xs sm:text-sm print:p-2.5 print:space-y-1 print:rounded-lg print-dim-item print-avoid-break"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2 print:pb-1">
                      <div className="font-extrabold text-[#153C47] text-sm sm:text-lg print:text-xs">
                        <span className="text-[#00BFA6] mr-1.5">[{dim.code}]</span>
                        {localizedDim.name || dim.name}
                      </div>
                      <span
                        className={`text-[10px] sm:text-xs font-bold uppercase px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border ${
                          level === 'high'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : level === 'low'
                            ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        Sten {sten} &bull; {level === 'high' ? ui.levelHigh : level === 'low' ? ui.levelLow : ui.levelAverage}
                      </span>
                    </div>

                    {/* Short Meaning */}
                    <div className="space-y-0.5">
                      <span className="text-[10px] sm:text-xs uppercase font-extrabold text-slate-500 tracking-wider">
                        {ui.shortMeaningLabel}
                      </span>
                      <p className="text-xs sm:text-base text-slate-800 font-semibold leading-relaxed print:text-[10.5px] print:leading-snug">
                        {localizedDim.shortMeaning || dim.highScoreDescription || 'Standard dimension profile recorded.'}
                      </p>
                    </div>

                    {/* Detailed Explanation */}
                    {localizedDim.detailedExplanation && (
                      <div className="space-y-0.5 pt-0.5">
                        <span className="text-[10px] sm:text-xs uppercase font-extrabold text-slate-500 tracking-wider">
                          {ui.detailedExplanationLabel}
                        </span>
                        <p className="text-[11px] sm:text-sm text-slate-700 leading-relaxed font-normal print:text-[10px] print:leading-snug">
                          {localizedDim.detailedExplanation}
                        </p>
                      </div>
                    )}

                    {/* Behavioural Characteristics */}
                    {Array.isArray(localizedDim.behaviouralCharacteristics) && localizedDim.behaviouralCharacteristics.length > 0 && (
                      <div className="space-y-1 pt-1.5 border-t border-slate-100 print:pt-1">
                        <span className="text-[10px] sm:text-xs uppercase font-extrabold text-slate-500 tracking-wider">
                          {ui.behaviouralCharacteristicsLabel}
                        </span>
                        <ul className="space-y-0.5 text-[11px] sm:text-sm text-slate-700 print:text-[9.5px]">
                          {localizedDim.behaviouralCharacteristics.map((trait, tIdx) => (
                            <li key={tIdx} className="flex items-start gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#00BFA6] mt-1 shrink-0"></span>
                              <span>{trait}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Clinician Signature Section */}
          <div className="pt-6 sm:pt-10 border-t-2 border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6 text-xs sm:text-sm text-gray-600 print:pt-4 print:gap-2 print-avoid-break">
            <div className="space-y-1.5">
              <div className="font-extrabold text-base text-[#153C47]">Bharti Neuropsychiatry Clinic</div>
              <div className="text-sm">The Mind Solutions Center & Clinic &bull; Bhusawal, Maharashtra, India</div>
              <div className="text-xs text-gray-500 font-medium">
                Official Clinical Psychometry Evaluation Record &bull; Digitally Signed
              </div>
            </div>

            <div className="text-left sm:text-right space-y-1.5">
              <div className="text-base font-extrabold text-[#153C47]">
                Dr. Parag Keshav Mahajan
              </div>
              <div className="text-xs sm:text-sm text-gray-600 font-medium">M.D. (Psychiatry) &bull; Medical Director</div>
              <div className="text-xs text-emerald-700 font-bold flex items-center sm:justify-end gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Digitally Authenticated Clinical Record</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
