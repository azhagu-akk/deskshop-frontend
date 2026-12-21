import { Route, Routes } from 'react-router-dom';
import { ROLES } from '../constants/index.js';
import AuthLayout from '../layouts/AuthLayout.jsx';
import PublicLayout from '../layouts/PublicLayout.jsx';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage.jsx';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage.jsx';
import VerifyEmailPage from '../pages/auth/VerifyEmailPage.jsx';
import OwnerDashboardPage from '../pages/owner/OwnerDashboardPage.jsx';
import OwnerOnboardingPage from '../pages/owner/OwnerOnboardingPage.jsx';
import DiscoveryPage from '../pages/public/DiscoveryPage.jsx';
import LandingPage from '../pages/public/LandingPage.jsx';
import NotFoundPage from '../pages/public/NotFoundPage.jsx';
import WorkspaceDetailsPage from '../pages/public/WorkspaceDetailsPage.jsx';
import NotificationsPage from '../pages/user/NotificationsPage.jsx';
import UserDashboardPage from '../pages/user/UserDashboardPage.jsx';
import UserProfilePage from '../pages/user/UserProfilePage.jsx';
import { GuestRoute, ProtectedRoute, RoleRoute } from './ProtectedRoute.jsx';

export default function AppRoutes() {
  return (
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
  );
}
