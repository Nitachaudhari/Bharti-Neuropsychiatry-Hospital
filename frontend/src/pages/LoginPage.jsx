import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  User,
  Stethoscope,
  Lock,
  Phone,
  Mail,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Info,
  ChevronLeft,
  CheckCircle2,
  KeyRound,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { APP_CONFIG } from '../config/constants';
import { SeoHead } from '../components/seo/SeoHead';

export const LoginPage = () => {
  const [selectedPortal, setSelectedPortal] = useState(null); // null, 'patient', or 'staff'
  const [patientIdentifier, setPatientIdentifier] = useState('');
  const [patientPassword, setPatientPassword] = useState('');
  const [staffIdentifier, setStaffIdentifier] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // First-time login / password change modal state
  const [showPasswordChangeModal, setShowPasswordChangeModal] = useState(false);
  const [pendingUser, setPendingUser] = useState(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changePasswordError, setChangePasswordError] = useState(null);
  const [changingPassword, setChangingPassword] = useState(false);

  const { user, isAuthenticated, login, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from?.pathname;

  // Auto-redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'MAIN_ADMIN') {
        navigate(redirectPath || '/admin/dashboard', { replace: true });
      } else if (user.role === 'STAFF') {
        navigate(redirectPath || '/staff/dashboard', { replace: true });
      } else if (user.role === 'PATIENT') {
        navigate(redirectPath || '/patient/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate, redirectPath]);

  const handlePatientSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await authService.patientLogin({
        identifier: patientIdentifier.trim(),
        password: patientPassword
      });

      if (response?.success && response?.data?.user) {
        const authenticatedUser = response.data.user;

        // Patient credentials are assigned and managed exclusively by clinic staff (no forced self-change)
        login(authenticatedUser);
        navigate(redirectPath || '/patient/dashboard', { replace: true });
      } else {
        throw new Error('Authentication response was incomplete.');
      }
    } catch (err) {
      setError(
        err.message || 'Invalid credentials. Please verify your registered Patient ID / Phone and password.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStaffSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await authService.staffLogin({
        identifier: staffIdentifier.trim(),
        password: staffPassword
      });

      if (response?.success && response?.data?.user) {
        const authenticatedUser = response.data.user;

        if (authenticatedUser.passwordChangeRequired) {
          setPendingUser(authenticatedUser);
          setCurrentPassword(staffPassword);
          setShowPasswordChangeModal(true);
        } else {
          login(authenticatedUser);
          if (authenticatedUser.role === 'MAIN_ADMIN') {
            navigate(redirectPath || '/admin/dashboard', { replace: true });
          } else {
            navigate(redirectPath || '/staff/dashboard', { replace: true });
          }
        }
      } else {
        throw new Error('Authentication response was incomplete.');
      }
    } catch (err) {
      setError(
        err.message || 'Invalid credentials or inactive account. Please verify your Staff ID / Email and password.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChangeSubmit = async (e) => {
    e.preventDefault();
    setChangePasswordError(null);

    if (newPassword.length < 8) {
      setChangePasswordError('New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setChangePasswordError('Passwords do not match. Please re-enter.');
      return;
    }

    setChangingPassword(true);

    try {
      await authService.changePassword({
        currentPassword,
        newPassword
      });

      const updatedProfile = await refreshUser();
      setShowPasswordChangeModal(false);

      const targetRole = updatedProfile?.role || pendingUser?.role;
      if (targetRole === 'MAIN_ADMIN') {
        navigate(redirectPath || '/admin/dashboard', { replace: true });
      } else if (targetRole === 'STAFF') {
        navigate(redirectPath || '/staff/dashboard', { replace: true });
      } else {
        navigate(redirectPath || '/patient/dashboard', { replace: true });
      }
    } catch (err) {
      setChangePasswordError(err.message || 'Failed to update password. Please try again.');
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 flex flex-col justify-center bg-[#F4F7FA] text-[#0F2C3D]">
      <SeoHead
        title="Clinic Portal Sign-In | Bharti Neuropsychiatry Clinic"
        description="Authorized patient and staff portal sign-in for Bharti Neuropsychiatry Clinic, Bhusawal."
        path="/login"
        robots="noindex, nofollow"
      />
      {/* Brand Header */}
      <div className="flex flex-col items-center text-center max-w-xl mx-auto mb-7">
        <div className="p-2 bg-white rounded-2xl shadow-sm border border-slate-200/80 mb-3">
          <img
            src="/logo.png"
            alt="Bharti Neuropsychiatry Clinic"
            className="h-14 sm:h-16 w-auto object-contain rounded-xl mx-auto"
          />
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E6F4F4] border border-[#0D7A7E]/25 text-[#0D7A7E] text-xs font-bold tracking-wide mb-2">
          <Sparkles className="w-3.5 h-3.5 text-[#0D7A7E]" />
          <span>{APP_CONFIG.CLINIC_NAME}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F2C3D] tracking-tight">
          Secure Clinic Portal Sign-In
        </h1>
        <p className="text-slate-600 text-xs sm:text-sm font-medium mt-1.5 max-w-md leading-relaxed">
          Select your authorized access area. Credentials and roles are verified server-side.
        </p>
      </div>

      {/* Mode 1: Dual Choice Cards (Landing State) */}
      {!selectedPortal && (
        <div className="max-w-4xl mx-auto w-full space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Card 1: Patient Login */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 border-t-4 border-t-[#0D7A7E] shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-5 group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#E6F4F4] border border-[#0D7A7E]/20 text-[#0D7A7E] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                  <User className="w-6 h-6" />
                </div>

                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#0D7A7E]">
                    Prescribed Testing Portal
                  </span>
                  <h2 className="text-xl font-extrabold text-[#0F2C3D] mt-0.5">
                    Patient Login
                  </h2>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                  For patients with credentials issued in-person during clinical consultation at Bharti Neuropsychiatry Clinic.
                </p>

                <ul className="space-y-2 text-xs text-[#0F2C3D] pt-1 font-medium">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0D7A7E] shrink-0" />
                    <span>Access doctor-assigned psychological assessments</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0D7A7E] shrink-0 mt-0.5" />
                    <span>Credentials issued in-person by clinic staff</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0D7A7E] shrink-0" />
                    <span>Protected under clinical privacy safeguards</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPortal('patient');
                    setError(null);
                  }}
                  className="w-full py-3 px-5 rounded-full bg-[#0D7A7E] hover:bg-[#0A6266] text-white text-xs sm:text-sm font-bold transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Continue to Patient Login</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Card 2: Staff / Admin Login */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 border-t-4 border-t-[#0F2C3D] shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-5 group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-[#0F2C3D] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                  <Stethoscope className="w-6 h-6" />
                </div>

                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Clinic Staff & Leadership
                  </span>
                  <h2 className="text-xl font-extrabold text-[#0F2C3D] mt-0.5">
                    Staff / Admin Login
                  </h2>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                  For Medical Director Dr. Parag Mahajan, clinical psychologists, receptionists, and authorized clinic staff.
                </p>

                <ul className="space-y-2 text-xs text-[#0F2C3D] pt-1 font-medium">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0F2C3D] shrink-0" />
                    <span>Role automatically resolved from database</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0F2C3D] shrink-0" />
                    <span>Clinic administration & clinical management</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0F2C3D] shrink-0" />
                    <span>Tamper-evident audit logging on all actions</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPortal('staff');
                    setError(null);
                  }}
                  className="w-full py-3 px-5 rounded-full bg-[#0F2C3D] hover:bg-[#163d54] text-white text-xs sm:text-sm font-bold transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Staff / Admin Login</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Policy Notice */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 text-center text-xs text-[#52717A] max-w-2xl mx-auto flex items-center justify-center gap-2 shadow-sm">
            <Info className="w-4 h-4 text-[#00BFA6] shrink-0" />
            <span className="font-medium">
              Patients cannot self-register online. Accounts are provisioned exclusively by clinic staff during in-person intake.
            </span>
          </div>
        </div>
      )}

      {/* Mode 2: Specific Patient Login Form */}
      {selectedPortal === 'patient' && (
        <div className="max-w-md mx-auto w-full bg-white rounded-3xl shadow-lg border-2 border-[#FF684A]/30 p-8 space-y-6">
          <button
            type="button"
            onClick={() => {
              setSelectedPortal(null);
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs text-[#52717A] hover:text-[#FF684A] transition font-bold cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Portal Selection</span>
          </button>

          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#fff1ee] text-[#FF684A] text-[10px] font-bold border border-[#FF684A]/30">
              <User className="w-3 h-3" />
              <span>Patient Assessment Portal</span>
            </div>
            <h2 className="text-2xl font-extrabold text-[#153C47]">
              Patient Sign-In
            </h2>
            <p className="text-xs text-[#52717A] font-medium">
              Enter your Patient ID, Registered Phone Number, or Username.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-[#fff1ee] border border-[#FF684A]/40 flex items-start gap-2.5 text-xs text-[#d6472b]">
              <AlertCircle className="w-4 h-4 text-[#FF684A] shrink-0 mt-0.5" />
              <span className="leading-relaxed font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handlePatientSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#153C47] mb-1.5">
                Patient ID, Mobile Phone, or Username
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#52717A] absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  required
                  placeholder="e.g. BNH-PAT-001 or 9823000000"
                  value={patientIdentifier}
                  onChange={(e) => setPatientIdentifier(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-3 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#FF684A]/50 bg-[#F7FBF8] text-[#153C47] transition font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#153C47] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#52717A] absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="password"
                  required
                  placeholder="Enter your confidential password"
                  value={patientPassword}
                  onChange={(e) => setPatientPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-3 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#FF684A]/50 bg-[#F7FBF8] text-[#153C47] transition font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-4 rounded-full bg-[#FF684A] hover:bg-[#e85538] text-white text-xs font-extrabold transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50 mt-2 hover:scale-[1.02] transform active:scale-95 cursor-pointer"
            >
              <span>{loading ? 'Authenticating Patient...' : 'Sign In as Patient'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center space-y-2">
            <p className="text-[11px] text-[#52717A] leading-relaxed">
              Don't have credentials yet? Patient accounts are issued directly by clinic staff during your consultation with Dr. Parag Mahajan.
            </p>
            <Link to="/patient" className="text-xs font-bold text-[#FF684A] hover:underline inline-block">
              Learn about the patient intake process &rarr;
            </Link>
          </div>
        </div>
      )}

      {/* Mode 3: Staff / Admin Login Form */}
      {selectedPortal === 'staff' && (
        <div className="max-w-md mx-auto w-full bg-white rounded-3xl shadow-lg border-2 border-[#00BFA6]/30 p-8 space-y-6">
          <button
            type="button"
            onClick={() => {
              setSelectedPortal(null);
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs text-[#52717A] hover:text-[#00BFA6] transition font-bold cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Portal Selection</span>
          </button>

          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E5F8F4] text-[#008e7b] text-[10px] font-bold border border-[#00BFA6]/30">
              <Stethoscope className="w-3 h-3 text-[#00BFA6]" />
              <span>Clinic Staff & Administration</span>
            </div>
            <h2 className="text-2xl font-extrabold text-[#153C47]">
              Staff & Admin Sign-In
            </h2>
            <p className="text-xs text-[#52717A] font-medium">
              For Medical Director Dr. Parag Mahajan and Clinic Staff Nita Chaudhari.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-[#fff1ee] border border-[#FF684A]/40 flex items-start gap-2.5 text-xs text-[#d6472b]">
              <AlertCircle className="w-4 h-4 text-[#FF684A] shrink-0 mt-0.5" />
              <span className="leading-relaxed font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleStaffSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#153C47] mb-1.5">
                Username, Staff ID, or Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#52717A] absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  required
                  placeholder="e.g. dr.parag or nita.chaudhari"
                  value={staffIdentifier}
                  onChange={(e) => setStaffIdentifier(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-3 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8] text-[#153C47] transition font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#153C47] mb-1.5">
                Staff Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#52717A] absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-3 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8] text-[#153C47] transition font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-4 rounded-full bg-[#00BFA6] hover:bg-[#00a892] text-white text-xs font-extrabold transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50 mt-2 hover:scale-[1.02] transform active:scale-95 cursor-pointer"
            >
              <span>{loading ? 'Verifying Credentials...' : 'Sign In to Console'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center space-y-2">
            <span className="text-[11px] text-[#52717A] font-medium block">
              Internal access strictly restricted to registered clinic personnel.
            </span>
            <span className="text-[11px] text-[#52717A] font-medium block">
              Sessions are persisted via encrypted HttpOnly cookies with CSRF defense.
            </span>
          </div>
        </div>
      )}

      {/* First-Time Password Change Modal */}
      {showPasswordChangeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#153C47]/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFD43B]/20 text-[#996500] text-xs font-bold">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Security Notice: Password Change Required</span>
              </div>
              <h3 className="text-xl font-extrabold text-[#153C47]">
                Set Your Personal Password
              </h3>
              <p className="text-xs text-[#52717A] leading-relaxed">
                Clinic security policy requires changing your temporary password upon first login.
              </p>
            </div>

            {changePasswordError && (
              <div className="p-3 rounded-xl bg-[#fff1ee] border border-[#FF684A]/40 text-xs text-[#d6472b] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[#FF684A] shrink-0 mt-0.5" />
                <span>{changePasswordError}</span>
              </div>
            )}

            <form onSubmit={handlePasswordChangeSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#153C47] mb-1">
                  New Password (min 8 characters)
                </label>
                <input
                  type="password"
                  required
                  placeholder="Enter new secure password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#153C47] mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Re-enter new secure password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#00BFA6]/50 bg-[#F7FBF8]"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="w-full py-3 px-4 rounded-full bg-[#00BFA6] hover:bg-[#00a892] text-white text-xs font-bold transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{changingPassword ? 'Updating Security Credentials...' : 'Save & Continue'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
