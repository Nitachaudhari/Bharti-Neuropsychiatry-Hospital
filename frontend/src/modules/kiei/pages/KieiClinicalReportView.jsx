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
  Info
} from 'lucide-react';
import { kieiApiService } from '../services/kieiApiService';

export const KieiClinicalReportView = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reportData, setReportData] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchReport = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await kieiApiService.getReport(assignmentId);
        if (res?.success && isMounted) {
          setReportData(res.data);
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
        <div className="w-12 h-12 border-4 border-[#00BFA6] border-t-transparent rounded-full animate-spin mb-4"></div>
        <h2 className="text-lg font-bold text-[#153C47]">Generating K.I.E.I. Clinical Report...</h2>
        <p className="text-xs text-gray-500 mt-1">Calculating C-Scale conversion and behavioral guidance</p>
      </div>
    );
  }

  if (error || !reportData) {
    return (
      <div className="min-h-screen bg-[#F7FBF8] flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-red-200 shadow-sm text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-xl font-extrabold text-[#153C47]">Report Unavailable</h2>
          <p className="text-xs text-gray-600 leading-relaxed">{error || 'Report could not be found.'}</p>
          <button
            onClick={() => navigate(-1)}
            className="w-full py-2.5 px-4 bg-[#00BFA6] text-white rounded-xl text-xs font-bold hover:bg-[#00a892] transition cursor-pointer"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const {
    patient,
    rawScore,
    cScaleScore,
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

  // C-Scale zone color helper
  const getCScaleColor = (scale) => {
    if (scale <= 3) return 'text-amber-600 bg-amber-50 border-amber-200'; // Extravert
    if (scale === 4) return 'text-emerald-700 bg-emerald-50 border-emerald-200'; // Ambivert
    return 'text-indigo-600 bg-indigo-50 border-indigo-200'; // Introvert
  };

  return (
    <div className="min-h-screen bg-[#F7FBF8] text-[#153C47] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 print:p-0 print:bg-white">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Navigation & Action Bar */}
        <div className="flex items-center justify-between gap-4 print:hidden">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-xs transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white text-xs font-extrabold shadow-sm transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Export PDF</span>
            </button>
          </div>
        </div>

        {/* Clinical Report Sheet */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-12 print:border-none print:shadow-none space-y-8">
          {/* Header Banner */}
          <div className="border-b-2 border-slate-100 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#E5F8F4] text-[#008e7b] border border-[#00BFA6]/30">
                  Psychometric Assessment Report
                </span>
                <span className="text-xs text-gray-400">&bull;</span>
                <span className="text-xs font-medium text-gray-500">
                  Calcutta University Standardization Norms (1976)
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#153C47] tracking-tight">
                Bharti Neuropsychiatry Hospital
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">
                The Mind Solutions Center &bull; Medical Director: <strong>Dr. Parag Keshav Mahajan (M.D. Psychiatry)</strong>
              </p>
            </div>

            <div className="text-right sm:border-l sm:pl-6 border-slate-200 text-xs space-y-1">
              <div className="font-extrabold text-[#153C47]">Kundu Introversion Extraversion Inventory (K.I.E.I.)</div>
              <div className="text-gray-500">70-Item Authoritative Psychometric Battery</div>
              <div className="text-[11px] text-[#00BFA6] font-semibold">
                Completed: {completedAt ? new Date(completedAt).toLocaleDateString() : 'Recorded'}
              </div>
            </div>
          </div>

          {/* Patient Details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-2xl bg-[#F7FBF8] border border-slate-200/80 text-xs">
            <div>
              <span className="text-gray-500 block text-[11px]">Patient Name</span>
              <strong className="text-sm font-bold text-[#153C47]">{patient?.fullName || 'N/A'}</strong>
            </div>
            <div>
              <span className="text-gray-500 block text-[11px]">Patient Hospital ID</span>
              <strong className="text-sm font-mono font-bold text-[#153C47]">{patient?.patientId || 'N/A'}</strong>
            </div>
            <div>
              <span className="text-gray-500 block text-[11px]">Age / Biological Sex</span>
              <strong className="text-sm font-bold text-[#153C47]">
                {patient?.age || 'N/A'} yrs / {(patient?.gender || 'N/A').toUpperCase()}
              </strong>
            </div>
            <div>
              <span className="text-gray-500 block text-[11px]">Supervising Psychiatrist</span>
              <strong className="text-sm font-bold text-[#153C47]">
                {psychologistName || 'Dr. Parag Mahajan'}
              </strong>
            </div>
          </div>

          {/* C-Scale Highlight Card */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  Standardized Disposition
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#153C47] mt-0.5">
                  {classification}
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <div className={`px-4 py-2 rounded-2xl border text-center font-extrabold text-sm ${getCScaleColor(cScaleScore)}`}>
                  <div className="text-[10px] font-semibold uppercase">C-Scale Score</div>
                  <div className="text-xl">{cScaleScore} / 10</div>
                </div>

                {isClinician && (
                  <div className="px-4 py-2 rounded-2xl border border-slate-200 bg-white text-center font-mono text-sm text-[#153C47]">
                    <div className="text-[10px] text-gray-500 uppercase font-sans">Raw Score</div>
                    <div className="text-xl font-bold">{rawScore}</div>
                  </div>
                )}
              </div>
            </div>

            {/* C-Scale Visual Strip (0 to 10) */}
            <div className="space-y-1.5 pt-2">
              <div className="flex items-center justify-between text-[10px] font-bold text-gray-500">
                <span>Extravert (0 - 3)</span>
                <span>Ambivert (4)</span>
                <span>Introvert (5 - 10)</span>
              </div>
              <div className="grid grid-cols-11 gap-1">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                  const isCurrent = num === cScaleScore;
                  const zoneColor =
                    num <= 3
                      ? 'bg-amber-100 text-amber-800'
                      : num === 4
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-indigo-100 text-indigo-800';

                  return (
                    <div
                      key={num}
                      className={`h-9 rounded-xl flex items-center justify-center font-bold text-xs transition ${
                        isCurrent
                          ? 'ring-2 ring-[#00BFA6] bg-[#00BFA6] text-white shadow-sm'
                          : zoneColor
                      }`}
                    >
                      {num}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Clinical Interpretation Text */}
            <p className="text-xs text-gray-700 leading-relaxed pt-2">
              {interpretationText}
            </p>
          </div>

          {/* Block Breakdown (Clinician Only) */}
          {isClinician && blockScores && (
            <div className="space-y-3">
              <h3 className="text-sm font-extrabold text-[#153C47] border-b border-slate-100 pb-2 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#00BFA6]" />
                <span>Five-Block Clinical Scoring Breakdown (Items 1 to 70)</span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-gray-500 text-[10px] uppercase font-bold">Block A (1-11)</div>
                  <div className="text-sm font-extrabold text-[#153C47] mt-0.5">Score: {blockScores.A}</div>
                  <div className="text-[10px] text-gray-500">Objective situations</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-gray-500 text-[10px] uppercase font-bold">Block B (12-28)</div>
                  <div className="text-sm font-extrabold text-[#153C47] mt-0.5">Score: {blockScores.B}</div>
                  <div className="text-[10px] text-gray-500">Introspection</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-gray-500 text-[10px] uppercase font-bold">Block C (29-42)</div>
                  <div className="text-sm font-extrabold text-[#153C47] mt-0.5">Score: {blockScores.C}</div>
                  <div className="text-[10px] text-gray-500">Activity pairs</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-gray-500 text-[10px] uppercase font-bold">Block D (43-56)</div>
                  <div className="text-sm font-extrabold text-[#153C47] mt-0.5">Score: {blockScores.D}</div>
                  <div className="text-[10px] text-gray-500">Feeling occurrence</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-gray-500 text-[10px] uppercase font-bold">Block E (57-70)</div>
                  <div className="text-sm font-extrabold text-[#153C47] mt-0.5">Score: {blockScores.E}</div>
                  <div className="text-[10px] text-gray-500">Forced-choice habits</div>
                </div>
              </div>
            </div>
          )}

          {/* Clinical Guidance Sections */}
          {guidance.detailedExplanation && (
            <div className="space-y-4 pt-2">
              <h3 className="text-base font-extrabold text-[#153C47] border-b border-slate-100 pb-2">
                Psychological Analysis & Clinical Guidance
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Detailed Explanation */}
                <div className="p-5 rounded-2xl bg-[#E5F8F4]/30 border border-[#00BFA6]/20 space-y-2">
                  <span className="font-extrabold text-[#008e7b] text-[11px] uppercase tracking-wider block">
                    Behavioral Profile
                  </span>
                  <p className="text-gray-700 leading-relaxed text-xs">
                    {guidance.detailedExplanation}
                  </p>
                </div>

                {/* Daily Life Impact */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="font-extrabold text-slate-700 text-[11px] uppercase tracking-wider block">
                    Daily Life & Social Dynamics
                  </span>
                  <p className="text-gray-700 leading-relaxed text-xs">
                    {guidance.dailyLifeImpact}
                  </p>
                </div>
              </div>

              {/* Actionable Clinical Solutions */}
              {Array.isArray(guidance.clinicalSolutions) && (
                <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
                  <span className="font-extrabold text-[#153C47] text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#00BFA6]" />
                    <span>Recommended Behavioral Adaptations</span>
                  </span>
                  <ul className="space-y-2 text-xs text-gray-700">
                    {guidance.clinicalSolutions.map((sol, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#00BFA6] shrink-0 mt-0.5" />
                        <span>{sol}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Clinician Signature Section */}
          <div className="pt-8 border-t-2 border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-gray-600">
            <div className="space-y-1">
              <div className="font-bold text-[#153C47]">Bharti Neuropsychiatry Hospital</div>
              <div>Bhusawal, Jalgaon District, Maharashtra, India</div>
              <div className="text-[11px] text-gray-400">
                Standardized Psychometric Record &bull; Confidential
              </div>
            </div>

            <div className="text-right space-y-1">
              <div className="text-xs font-bold text-[#153C47]">
                Dr. Parag Keshav Mahajan
              </div>
              <div className="text-[11px] text-gray-500">M.D. (Psychiatry) &bull; Medical Director</div>
              <div className="text-[10px] text-emerald-700 font-semibold flex items-center justify-end gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Digitally Authenticated Clinical Record</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
