import { useEffect, useState } from 'react';
import { Building2, LogOut, Menu, X } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import NotificationBell from '../components/common/NotificationBell.jsx';
import ThemeToggle from '../components/common/ThemeToggle.jsx';
import ConfirmModal from '../components/modals/ConfirmModal.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function PublicLayout() {
  const socketConnected = useSelector((state) => state.ui.socketConnected);
  const { isAuthenticated, user, roleHomePath, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // Close mobile menu on route change or Escape key
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleConfirmLogout = async () => {
    setSigningOut(true);
    try {
      await signOut();
      setShowSignOutModal(false);
      navigate('/login', { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-6">
            <Link to="/" className="flex shrink-0 items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
                <Building2 className="h-5 w-5" />
              </span>
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                DeskShop
              </span>
            </Link>
            {/* <Link
              to="/discover"
              className="hidden text-sm font-medium text-slate-600 transition hover:text-brand-600 md:inline dark:text-slate-300"
            >
              Explore Spaces
            </Link> */}
          </div>

          {/* Desktop & Tablet Navigation */}
          <nav className="hidden items-center gap-2 md:flex lg:gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              title="Real-time Socket.IO connection status"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  socketConnected ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
              {socketConnected ? 'Live' : 'Offline'}
            </span>

            <ThemeToggle />

            {isAuthenticated && user ? (
              <>
                <NotificationBell />
                <Link
                  to="/profile"
                  className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Profile
                </Link>
                {user.role === 'owner' && (
                  <Link
                    to="/owner/onboarding"
                    className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Business
                  </Link>
                )}
                <Link
                  to={roleHomePath}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => setShowSignOutModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
                >
                  Get Started
                </Link>
              </>
            )}
          </nav>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            {isAuthenticated && user && <NotificationBell />}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-3 shadow-lg md:hidden dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
              <span className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                {isAuthenticated && user ? user.email : 'Menu'}
              </span>
              <span
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    socketConnected ? 'bg-emerald-500' : 'bg-amber-400'
                  }`}
                />
                {socketConnected ? 'Live' : 'Offline'}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              {/* <Link
                to="/discover"
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Explore Spaces
              </Link> */}

              {isAuthenticated && user ? (
                <>
                  <Link
                    to={roleHomePath}
                    className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Profile
                  </Link>
                  {user.role === 'owner' && (
                    <Link
                      to="/owner/onboarding"
                      className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Business Profile &amp; KYC
                    </Link>
                  )}
                  <Link
                    to="/notifications"
                    className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Notifications
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setShowSignOutModal(true);
                    }}
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-xl bg-brand-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-brand-700"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="min-w-0 flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-slate-500 sm:flex-row sm:px-6 sm:text-left lg:px-8 dark:text-slate-400">
          <p>© {new Date().getFullYear()} DeskShop · Co-Working Space Platform</p>
          <p>Live seat &amp; reservation availability</p>
        </div>
      </footer>

      <ConfirmModal
        isOpen={showSignOutModal}
        onClose={() => setShowSignOutModal(false)}
        onConfirm={handleConfirmLogout}
        title="Sign out of DeskShop?"
        description={
          user?.email
            ? `You are signed in as ${user.email}. You will need to sign in again to access your dashboard and bookings.`
            : 'You will need to sign in again to access your dashboard and bookings.'
        }
        confirmLabel="Sign Out"
        cancelLabel="Stay Signed In"
        variant="danger"
        icon={LogOut}
        isLoading={signingOut}
      />
    </div>
  );
}
