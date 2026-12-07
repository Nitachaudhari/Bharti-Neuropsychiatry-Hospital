import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Activity } from 'lucide-react';
import { SeoHead } from '../seo/SeoHead';

export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  const privateSeo = (
    <SeoHead
      title="Clinic Portal | Bharti Neuropsychiatry Clinic"
      description="Private authenticated clinical portal — not for public indexing."
      path={location.pathname}
      robots="noindex, nofollow"
    />
  );

  if (loading) {
    return (
      <>
        {privateSeo}
        <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
          <Activity className="w-8 h-8 text-[#00BFA6] animate-spin" />
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Verifying Clinical Authentication...
          </p>
        </div>
      </>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0) {
    const userRole = (user?.role || '').toUpperCase();
    const normalizedAllowed = allowedRoles.map((r) => r.toUpperCase());

    if (!normalizedAllowed.includes(userRole)) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return (
    <>
      {privateSeo}
      {children}
    </>
  );
};
