import { ShieldCheck, Sparkles, Clock } from 'lucide-react';
import { AlertBanner } from '../../components/common/FormField.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export default function RoleHomePage({ title, subtitle, moduleNote }) {
  const { user, ownerProfile } = useAuth();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="card-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-500">
              {user?.role} workspace
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {title}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Protected Route Active
          </span>
        </div>

        {user && !user.isEmailVerified && (
          <AlertBanner variant="warning" className="mt-5">
            Your email address (<strong>{user.email}</strong>) is not verified yet. Check your
            inbox (or server console logs in dev mode) for the verification link.
          </AlertBanner>
        )}

        {user?.role === 'owner' && ownerProfile && ownerProfile.verificationStatus !== 'approved' && (
          <AlertBanner variant="info" className="mt-4">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Clock className="h-4 w-4" />
              Business profile <strong>{ownerProfile.businessName}</strong> is currently{' '}
              <span className="uppercase">{ownerProfile.verificationStatus}</span>. Admin approval
              unlocks workspace publishing and live booking management.
            </span>
          </AlertBanner>
        )}

        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-5 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300">
          <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
            <Sparkles className="h-4 w-4 text-brand-600 dark:text-brand-500" />
            Signed in as {user?.name} ({user?.email})
          </div>
          <p className="mt-1.5">{moduleNote}</p>
        </div>
      </div>
    </div>
  );
}
