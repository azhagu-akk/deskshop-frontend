import { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { Route, Routes } from 'react-router-dom';
import { ROLES } from '../constants/index.js';
import AuthLayout from '../layouts/AuthLayout.jsx';
import PublicLayout from '../layouts/PublicLayout.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import LandingPage from '../pages/public/LandingPage.jsx';
import { GuestRoute, ProtectedRoute, RoleRoute } from './ProtectedRoute.jsx';

const RegisterPage = lazy(() => import('../pages/auth/RegisterPage.jsx'));
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage.jsx'));
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage.jsx'));
const VerifyEmailPage = lazy(() => import('../pages/auth/VerifyEmailPage.jsx'));
const DiscoveryPage = lazy(() => import('../pages/public/DiscoveryPage.jsx'));
const WorkspaceDetailsPage = lazy(() => import('../pages/public/WorkspaceDetailsPage.jsx'));
const NotFoundPage = lazy(() => import('../pages/public/NotFoundPage.jsx'));
const NotificationsPage = lazy(() => import('../pages/user/NotificationsPage.jsx'));
const UserDashboardPage = lazy(() => import('../pages/user/UserDashboardPage.jsx'));
const UserProfilePage = lazy(() => import('../pages/user/UserProfilePage.jsx'));
const OwnerDashboardPage = lazy(() => import('../pages/owner/OwnerDashboardPage.jsx'));
const OwnerOnboardingPage = lazy(() => import('../pages/owner/OwnerOnboardingPage.jsx'));
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage.jsx'));

function RouteLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Loader2 className="h-7 w-7 animate-spin text-brand-600" aria-label="Loading page" />
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        {/* Auth pages */}
        <Route element={<AuthLayout />}>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>
          <Route path="/verify-email" element={<VerifyEmailPage />} />
        </Route>

        {/* Public & protected routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/discover" element={<DiscoveryPage />} />
          <Route path="/search" element={<DiscoveryPage />} />
          <Route path="/workspaces/:idOrSlug" element={<WorkspaceDetailsPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<UserProfilePage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={[ROLES.USER]} />}>
            <Route path="/dashboard" element={<UserDashboardPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={[ROLES.OWNER]} />}>
            <Route path="/owner/onboarding" element={<OwnerOnboardingPage />} />
            <Route path="/owner/dashboard" element={<OwnerDashboardPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={[ROLES.ADMIN]} />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
