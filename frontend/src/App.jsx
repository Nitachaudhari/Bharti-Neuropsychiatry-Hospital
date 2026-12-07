import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/common/Layout';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { initAnalytics } from './utils/analytics';

// Public Landing Pages (fast initial load)
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';

// Secondary Public Pages (Lazy Loaded)
const AboutPage = lazy(() => import('./pages/AboutPage').then(m => ({ default: m.AboutPage })));
const ServicesPage = lazy(() => import('./pages/ServicesPage').then(m => ({ default: m.ServicesPage })));
const DoctorProfilePage = lazy(() => import('./pages/DoctorProfilePage').then(m => ({ default: m.DoctorProfilePage })));
const ConditionDetailPage = lazy(() => import('./pages/ConditionDetailPage').then(m => ({ default: m.ConditionDetailPage })));
const HealthInfoHubPage = lazy(() => import('./pages/HealthInfoHubPage').then(m => ({ default: m.HealthInfoHubPage })));
const HealthArticlePage = lazy(() => import('./pages/HealthArticlePage').then(m => ({ default: m.HealthArticlePage })));
const MarathiClinicPage = lazy(() => import('./pages/MarathiClinicPage').then(m => ({ default: m.MarathiClinicPage })));
const AssessmentsCatalogPreview = lazy(() => import('./pages/AssessmentsCatalogPreview').then(m => ({ default: m.AssessmentsCatalogPreview })));
const PatientInfoPage = lazy(() => import('./pages/PatientInfoPage').then(m => ({ default: m.PatientInfoPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then(m => ({ default: m.ContactPage })));
const UnauthorizedPage = lazy(() => import('./pages/UnauthorizedPage').then(m => ({ default: m.UnauthorizedPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

// Protected Role Portals (Lazy Loaded)
const PatientDashboardPage = lazy(() => import('./pages/PatientDashboardPage').then(m => ({ default: m.PatientDashboardPage })));
const StaffDashboardPage = lazy(() => import('./pages/StaffDashboardPage').then(m => ({ default: m.StaffDashboardPage })));
const SystemStatusPage = lazy(() => import('./pages/SystemStatusPage').then(m => ({ default: m.SystemStatusPage })));

// Admin Dashboard Components & Pages (Lazy Loaded: MAIN_ADMIN only)
const AdminLayout = lazy(() => import('./components/admin/AdminLayout').then(m => ({ default: m.AdminLayout })));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })));
const AdminPatientsPage = lazy(() => import('./pages/admin/AdminPatientsPage').then(m => ({ default: m.AdminPatientsPage })));
const AdminTestsPage = lazy(() => import('./pages/admin/AdminTestsPage').then(m => ({ default: m.AdminTestsPage })));
const AdminAssignmentsPage = lazy(() => import('./pages/admin/AdminAssignmentsPage').then(m => ({ default: m.AdminAssignmentsPage })));
const AdminStaffPage = lazy(() => import('./pages/admin/AdminStaffPage').then(m => ({ default: m.AdminStaffPage })));
const AdminReportsPage = lazy(() => import('./pages/admin/AdminReportsPage').then(m => ({ default: m.AdminReportsPage })));
const AdminAuditLogsPage = lazy(() => import('./pages/admin/AdminAuditLogsPage').then(m => ({ default: m.AdminAuditLogsPage })));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage').then(m => ({ default: m.AdminSettingsPage })));

// Clinical Assessment Modules (Dynamically imported: loaded on-demand ONLY when assessment is started)
const MapsAssessmentRunner = lazy(() => import('./modules/maps/pages/MapsAssessmentRunner').then(m => ({ default: m.MapsAssessmentRunner })));
const MapsSubmissionSuccess = lazy(() => import('./modules/maps/pages/MapsSubmissionSuccess').then(m => ({ default: m.MapsSubmissionSuccess })));
const MapsClinicalReportView = lazy(() => import('./modules/maps/pages/MapsClinicalReportView').then(m => ({ default: m.MapsClinicalReportView })));

const KieiAssessmentRunner = lazy(() => import('./modules/kiei/pages/KieiAssessmentRunner').then(m => ({ default: m.KieiAssessmentRunner })));
const KieiSubmissionSuccess = lazy(() => import('./modules/kiei/pages/KieiSubmissionSuccess').then(m => ({ default: m.KieiSubmissionSuccess })));
const KieiClinicalReportView = lazy(() => import('./modules/kiei/pages/KieiClinicalReportView').then(m => ({ default: m.KieiClinicalReportView })));

const ModuleLoadingFallback = () => (
  <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center">
    <div className="w-10 h-10 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin mb-3" />
    <p className="text-sm font-medium text-slate-500 animate-pulse">Loading clinical module...</p>
  </div>
);

const ScrollToTop = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname, search]);

  return null;
};

export default function App() {
  useEffect(() => {
    initAnalytics();
  }, []);

  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<ModuleLoadingFallback />}>
            <Routes>
              {/* ======================================================== */}
              {/* PUBLIC WEBSITE ROUTES (Wrapped in Public Layout)         */}
              {/* ======================================================== */}
              <Route element={<Layout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/doctor/dr-parag-keshav-mahajan" element={<DoctorProfilePage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/services/:slug" element={<ConditionDetailPage />} />
                <Route path="/health-info" element={<HealthInfoHubPage />} />
                <Route path="/health-info/:slug" element={<HealthArticlePage />} />
                <Route path="/assessments" element={<AssessmentsCatalogPreview />} />
                <Route path="/patient" element={<PatientInfoPage />} />
                <Route path="/patient-info" element={<PatientInfoPage />} />
                <Route path="/contact" element={<ContactPage />} />

                {/* Dedicated Marathi SEO Routes */}
                <Route path="/mr" element={<MarathiClinicPage section="home" />} />
                <Route path="/mr/services" element={<MarathiClinicPage section="services" />} />
                <Route path="/mr/doctor/dr-parag-keshav-mahajan" element={<MarathiClinicPage section="doctor" />} />
                <Route path="/mr/contact" element={<MarathiClinicPage section="contact" />} />

                <Route path="/login" element={<LoginPage />} />
                <Route path="/unauthorized" element={<UnauthorizedPage />} />

                {/* Protected Patient Portal: PATIENT role only */}
                <Route
                  path="/patient/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['PATIENT']}>
                      <PatientDashboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* Protected Staff & Clinical Console: STAFF or MAIN_ADMIN */}
                <Route
                  path="/staff/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['STAFF', 'MAIN_ADMIN']}>
                      <StaffDashboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* Test Management Module for Staff & Clinical Coordinators */}
                <Route
                  path="/staff/tests"
                  element={
                    <ProtectedRoute allowedRoles={['STAFF', 'MAIN_ADMIN']}>
                      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        <AdminTestsPage />
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* Test Assignment Module for Staff & Clinical Coordinators */}
                <Route
                  path="/staff/assignments"
                  element={
                    <ProtectedRoute allowedRoles={['STAFF', 'MAIN_ADMIN']}>
                      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        <AdminAssignmentsPage />
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* Diagnostics: MAIN_ADMIN only */}
                <Route
                  path="/admin/diagnostics"
                  element={
                    <ProtectedRoute allowedRoles={['MAIN_ADMIN']}>
                      <SystemStatusPage />
                    </ProtectedRoute>
                  }
                />

                {/* Catch-All 404 */}
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* ======================================================== */}
              {/* PSYCHOLOGICAL ASSESSMENT RUNNERS (Unified Internal Modules) */}
              {/* ======================================================== */}
              <Route
                path="/portal/assessments/maps/:assignmentId"
                element={
                  <ProtectedRoute allowedRoles={['PATIENT', 'STAFF', 'MAIN_ADMIN']}>
                    <MapsAssessmentRunner />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/assessments/maps/success/:assignmentId"
                element={
                  <ProtectedRoute allowedRoles={['PATIENT', 'STAFF', 'MAIN_ADMIN']}>
                    <MapsSubmissionSuccess />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/assessments/maps/report/:assignmentId"
                element={
                  <ProtectedRoute allowedRoles={['PATIENT', 'STAFF', 'MAIN_ADMIN']}>
                    <MapsClinicalReportView />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/staff/assessments/maps/report/:assignmentId"
                element={
                  <ProtectedRoute allowedRoles={['STAFF', 'MAIN_ADMIN']}>
                    <MapsClinicalReportView />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/portal/assessments/kiei/:assignmentId"
                element={
                  <ProtectedRoute allowedRoles={['PATIENT', 'STAFF', 'MAIN_ADMIN']}>
                    <KieiAssessmentRunner />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/assessments/kiei/success/:assignmentId"
                element={
                  <ProtectedRoute allowedRoles={['PATIENT', 'STAFF', 'MAIN_ADMIN']}>
                    <KieiSubmissionSuccess />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/portal/assessments/kiei/report/:assignmentId"
                element={
                  <ProtectedRoute allowedRoles={['PATIENT', 'STAFF', 'MAIN_ADMIN']}>
                    <KieiClinicalReportView />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/staff/assessments/kiei/report/:assignmentId"
                element={
                  <ProtectedRoute allowedRoles={['STAFF', 'MAIN_ADMIN']}>
                    <KieiClinicalReportView />
                  </ProtectedRoute>
                }
              />

              {/* ======================================================== */}
              {/* ADMIN DASHBOARD (Strictly protected: MAIN_ADMIN only)    */}
              {/* ======================================================== */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={['MAIN_ADMIN']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                <Route path="/admin/patients" element={<AdminPatientsPage />} />
                <Route path="/admin/tests" element={<AdminTestsPage />} />
                <Route path="/admin/assignments" element={<AdminAssignmentsPage />} />
                <Route path="/admin/staff" element={<AdminStaffPage />} />
                <Route path="/admin/reports" element={<AdminReportsPage />} />
                <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
                <Route path="/admin/settings" element={<AdminSettingsPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
