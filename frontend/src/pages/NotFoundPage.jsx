import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';

export const NotFoundPage = () => {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-6">
      <SeoHead
        title="404 Page Not Found | Bharti Neuropsychiatry Clinic"
        description="The requested page could not be found."
        path="/404"
        robots="noindex, nofollow"
      />
      <div className="w-16 h-16 rounded-2xl bg-[#fff1ee] text-[#FF684A] flex items-center justify-center mx-auto border border-[#FF684A]/30 shadow-fresh">
        <ShieldAlert className="w-8 h-8" />
      </div>
      <h1 className="text-3xl font-extrabold text-[#153C47] tracking-tight">
        404 — Page Not Found
      </h1>
      <p className="text-sm text-[#52717A] leading-relaxed">
        The requested portal page or clinical assessment route does not exist. Please return to the portal homepage.
      </p>
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#00BFA6] text-white text-xs font-bold hover:bg-[#00a892] transition-all shadow-teal-glow hover:scale-105 transform"
        >
          <ArrowLeft className="w-4 h-4 text-[#FFD43B]" />
          <span>Return to Homepage</span>
        </Link>
      </div>
    </div>
  );
};
