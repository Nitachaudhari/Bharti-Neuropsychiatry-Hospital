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
  Sparkles
} from 'lucide-react';
import { mapsApiService } from '../services/mapsApiService';
import { getStenClassificationLevel } from '../data/mapsPersonalityInterpretations';

export const MapsClinicalReportView = () => {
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
        const res = await mapsApiService.getReport(assignmentId);
        if (res?.success && isMounted) {
          setReportData(res.data);
        }
      } catch (err) {
        if (isMounted) {
          console.error('Failed to load MAPS report:', err);
          setError(err.message || 'Could not load MAPS clinical report.');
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
        <h2 className="text-lg font-bold text-[#153C47]">Generating MAPS Clinical Report...</h2>
        <p className="text-xs text-gray-500 mt-1">Retrieving psychometric profile and sten calculations</p>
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

  const { patient, profile, analysis, normGroup, completedAt, isClinician } = reportData;
  const overall = analysis?.overallAnalysis || {};

  return (
    <div className="min-h-screen bg-[#F7FBF8] text-[#153C47] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 print:p-0 print:bg-white">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Navigation & Action Bar (Hidden on Print) */}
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
          {/* Hospital Header Banner */}
          <div className="border-b-2 border-slate-100 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#E5F8F4] text-[#008e7b] border border-[#00BFA6]/30">
                  Clinical Psychometry Report
                </span>
                <span className="text-xs text-gray-400">&bull;</span>
                <span className="text-xs font-medium text-gray-500">
                  Standardized Norm: {normGroup ? normGroup.toUpperCase() : 'COMBINED'}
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
              <div className="font-extrabold text-[#153C47]">MAPS Adult Personality Assessment</div>
              <div className="text-gray-500">147-Item Standardized Psychometric Inventory</div>
              <div className="text-[11px] text-[#00BFA6] font-semibold">
                Completed: {completedAt ? new Date(completedAt).toLocaleDateString() : 'Recorded'}
              </div>
            </div>
          </div>

          {/* Patient Demographic Card */}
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
              <span className="text-gray-500 block text-[11px]">Assessment Status</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verified Complete</span>
              </span>
            </div>
          </div>

          {/* Psychometric Sten Profile Chart (1 to 10 Scale) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 className="text-base font-extrabold text-[#153C47] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#00BFA6]" />
                <span>20-Factor Personality Sten Profile (Standard Ten Score)</span>
              </h2>
              <div className="flex items-center gap-3 text-[11px] text-gray-500">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span> Low (1-3)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Average (4-7)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> High (8-10)
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              {Array.isArray(profile) && profile.map((dim) => {
                const sten = dim.stenScore || 5;
                const level = getStenClassificationLevel(sten);
                const colorClass =
                  level === 'high'
                    ? 'bg-amber-500'
                    : level === 'low'
                    ? 'bg-indigo-500'
                    : 'bg-emerald-500';

                return (
                  <div key={dim.code} className="flex items-center gap-3 text-xs">
                    <div className="w-36 sm:w-48 shrink-0 font-medium text-gray-700 truncate" title={dim.name}>
                      <span className="font-bold text-[#153C47] mr-1.5">{dim.code}</span>
                      <span>{dim.name}</span>
                    </div>

                    {isClinician && (
                      <div className="w-12 text-center font-mono text-[11px] text-gray-500 shrink-0">
                        Raw: {dim.rawScore}
                      </div>
                    )}

                    {/* Sten Bar 1-10 */}
                    <div className="flex-1 bg-slate-100 rounded-full h-4 overflow-hidden relative flex items-center">
                      <div
                        className={`h-full ${colorClass} rounded-full transition-all duration-500`}
                        style={{ width: `${Math.max(10, (sten / 10) * 100)}%` }}
                      ></div>
                    </div>

                    <div className="w-10 text-right font-extrabold text-[#153C47] text-xs shrink-0">
                      Sten {sten}
                    </div>

                    <div className="w-20 text-center shrink-0">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          level === 'high'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : level === 'low'
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {level}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Clinical Analysis Narrative (Overall Profile & Synthesis) */}
          {overall?.overallProfile && (
            <div className="p-6 rounded-2xl bg-[#E5F8F4]/30 border border-[#00BFA6]/20 space-y-3">
              <h3 className="text-sm font-extrabold text-[#008e7b] uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>Executive Clinical Synthesis</span>
              </h3>
              <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-line">
                {overall.overallProfile.summary || overall.overallProfile.description || 'Comprehensive psychometric summary recorded.'}
              </p>
            </div>
          )}

          {/* Key Dimensions Interpretation Breakdown */}
          <div className="space-y-4 pt-4">
            <h3 className="text-base font-extrabold text-[#153C47] border-b border-slate-100 pb-2">
              Detailed Dimension Interpretations
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.isArray(profile) && profile.map((dim) => {
                const sten = dim.stenScore || 5;
                const level = getStenClassificationLevel(sten);

                return (
                  <div
                    key={dim.code}
                    className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-[#00BFA6]/40 transition space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-[#153C47]">
                        <span className="text-[#00BFA6] mr-1">[{dim.code}]</span>
                        {dim.name}
                      </div>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          level === 'high'
                            ? 'bg-amber-50 text-amber-700'
                            : level === 'low'
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        Sten {sten} &bull; {level}
                      </span>
                    </div>
                    <p className="text-gray-600 leading-relaxed text-[11px]">
                      {dim.highScoreDescription || 'Standard dimension profile recorded.'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Clinician Signature Section */}
          <div className="pt-8 border-t-2 border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-gray-600">
            <div className="space-y-1">
              <div className="font-bold text-[#153C47]">Bharti Neuropsychiatry Hospital</div>
              <div>Bhusawal, Jalgaon District, Maharashtra, India</div>
              <div className="text-[11px] text-gray-400">
                Official Clinical Psychometry Evaluation Record &bull; Confidential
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
