import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SeoHead } from '../components/seo/SeoHead';

export const UnauthorizedPage = () => {
  const { user } = useAuth();

  const getFallbackDashboard = () => {
    if (user?.role === 'patient') return '/patient/dashboard';
    if (user?.role) return '/staff/dashboard';
    return '/login';
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
      <SeoHead
        title="Access Restricted | Bharti Neuropsychiatry Clinic"
        description="Private clinical area requiring authorization."
        path="/unauthorized"
        robots="noindex, nofollow"
      />
      <div className="w-16 h-16 rounded-2xl bg-[#fff1ee] text-[#FF684A] flex items-center justify-center mx-auto border border-[#FF684A]/30 shadow-fresh">
        <ShieldAlert className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#FF684A] bg-[#fff1ee] px-3 py-1 rounded-full border border-[#FF684A]/30">
          HTTP 403 Forbidden
        </span>
        <h1 className="text-2xl font-extrabold text-[#153C47] tracking-tight">
          Clinical Access Restricted
        </h1>
        <p className="text-xs text-[#52717A] leading-relaxed max-w-sm mx-auto">
          Your current account role <strong className="font-mono text-[#008e7b] font-bold">[{user?.role || 'Guest'}]</strong> does not possess the permissions required to view this clinic portal section.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Link
          to={getFallbackDashboard()}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#00BFA6] text-white text-xs font-bold hover:bg-[#00a892] transition shadow-teal-glow hover:scale-105 transform"
        >
          <ArrowLeft className="w-4 h-4 text-[#FFD43B]" />
          <span>Return to Your Dashboard</span>
        </Link>
        <Link
          to="/"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-white border border-slate-200 text-[#153C47] text-xs font-bold hover:bg-[#F7FBF8] transition shadow-fresh"
        >
          <span>Portal Home</span>
        </Link>
      </div>
    </div>
  );
};
