import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { authService } from '../../services/authService.js';
import { parseApiError } from '../../utils/format.js';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [status, setStatus] = useState(token ? 'verifying' : 'error');
  const [message, setMessage] = useState(token ? '' : 'Verification token is missing.');

  useEffect(() => {
    if (!token) return;
    let active = true;
    authService
      .verifyEmail(token)
      .then((res) => {
        if (!active) return;
        setStatus('success');
        setMessage(res.message || 'Email verified successfully.');
      })
      .catch((err) => {
        if (!active) return;
        setStatus('error');
        setMessage(parseApiError(err, 'Verification link is invalid or expired.'));
      });
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="card-surface p-8 text-center">
      {status === 'verifying' && (
        <>
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-brand-600" />
          <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
            Verifying your email…
          </h1>
        </>
      )}

      {status === 'success' && (
        <>
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
            Email Verified
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{message}</p>
          <Link
            to="/login"
            className="mt-6 inline-flex rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Continue to Sign In
          </Link>
        </>
      )}

      {status === 'error' && (
        <>
          <XCircle className="mx-auto h-12 w-12 text-rose-500" />
          <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
            Verification Failed
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{message}</p>
          <Link
            to="/login"
            className="mt-6 inline-flex rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Back to Sign In
          </Link>
        </>
      )}
    </div>
  );
}
