import { Loader2, ShieldAlert } from 'lucide-react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { VERIFICATION_STATUS } from '../constants/index.js';
import { getRoleHomePath, useAuth } from '../hooks/useAuth.js';

function FullPageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Loader2 className="h-7 w-7 animate-spin text-brand-600" aria-label="Loading session" />
    </div>
  );
}

export function ProtectedRoute() {
  const { isAuthenticated, isInitialized } = useAuth();
  const location = useLocation();

  if (!isInitialized) return <FullPageLoader />;
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <Outlet />;
}

export function GuestRoute() {
  const { isAuthenticated, isInitialized, user } = useAuth();

  if (!isInitialized) return <FullPageLoader />;
  if (isAuthenticated && user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }
  return <Outlet />;
}

export function RoleRoute({ allowedRoles = [] }) {
  const { isAuthenticated, isInitialized, user } = useAuth();
  const location = useLocation();

  if (!isInitialized) return <FullPageLoader />;
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
          <ShieldAlert className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Access Denied</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Your account role ({user.role}) does not have permission to view this area.
        </p>
        <Link
          to={getRoleHomePath(user.role)}
          className="mt-5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Go to Your Dashboard
        </Link>
      </div>
    );
  }

  return <Outlet />;
}

export function VerifiedOwnerRoute() {
  const { ownerProfile, isInitialized } = useAuth();

  if (!isInitialized) return <FullPageLoader />;
  if (ownerProfile?.verificationStatus !== VERIFICATION_STATUS.APPROVED) {
    return <Navigate to="/owner/dashboard" replace />;
  }
  return <Outlet />;
}
