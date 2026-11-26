import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, ArrowRight, Home, Brain, UserCheck } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

export const MapsSubmissionSuccess = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const isStaffOrAdmin = user?.role === 'MAIN_ADMIN' || user?.role === 'STAFF';

  return (
    <div className="min-h-screen bg-[#F7FBF8] flex flex-col justify-between text-[#153C47]">
      <div className="max-w-xl mx-auto px-4 py-16 sm:py-24 w-full flex-1 flex flex-col justify-center">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm text-center space-y-6">
          <div className="w-20 h-20 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E5F8F4] text-[#008e7b] border border-[#00BFA6]/30">
              Psychometric Battery Completed
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#153C47]">
              Assessment Submitted Successfully
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Your responses for the <strong>MAPS Adult Personality Assessment</strong> have been securely recorded into the Bharti Neuropsychiatry Hospital clinical registry.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F7FBF8] border border-slate-200 text-left space-y-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-[#153C47]">
              <ShieldCheck className="w-4 h-4 text-[#00BFA6]" />
              <span>Confidential Clinical Record</span>
            </div>
            <p className="text-gray-600 leading-relaxed text-[11px]">
              Attending psychiatrist <strong>Dr. Parag Keshav Mahajan</strong> and Clinic Coordinator <strong>Nita Chaudhari</strong> will analyze your Sten profile scores during your clinical consultation.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => navigate('/patient/dashboard')}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#00BFA6] hover:bg-[#00a892] text-white text-xs font-extrabold shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Return to Dashboard</span>
            </button>

            {isStaffOrAdmin && (
              <button
                onClick={() => navigate(`/staff/assessments/maps/report/${assignmentId}`)}
                className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Brain className="w-4 h-4 text-[#00BFA6]" />
                <span>View Clinical Report</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <footer className="bg-white border-t border-slate-100 py-4 text-center text-xs text-gray-500">
        Bharti Neuropsychiatry Hospital &bull; Medical Director: Dr. Parag Keshav Mahajan
      </footer>
    </div>
  );
};
