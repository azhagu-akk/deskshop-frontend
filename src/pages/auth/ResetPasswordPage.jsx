import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertBanner, FormField, inputClassName } from '../../components/common/FormField.jsx';
import { authService } from '../../services/authService.js';
import { parseApiError } from '../../utils/format.js';
import { resetPasswordSchema } from '../../validations/authSchemas.js';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  const onSubmit = async ({ newPassword }) => {
    setServerError('');
    setSuccessMsg('');
    if (!token) {
      setServerError('Reset token is missing from the link.');
      return;
    }
    try {
      const res = await authService.resetPassword({ token, newPassword });
      setSuccessMsg(res.message);
    } catch (err) {
      setServerError(parseApiError(err));
    }
  };

  return (
    <div className="card-surface p-7 sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Set a new password
      </h1>
      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
        Choose a strong password to secure your account.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        {!token && <AlertBanner variant="warning">Missing reset token in URL.</AlertBanner>}
        <AlertBanner variant="error">{serverError}</AlertBanner>
        <AlertBanner variant="success">{successMsg}</AlertBanner>

        <FormField
          label="New password"
          htmlFor="reset-password"
          error={errors.newPassword?.message}
          hint="Min 8 chars, upper, lower, number"
        >
          <div className="relative">
            <input
              id="reset-password"
              type={showNew ? 'text' : 'password'}
              className={`${inputClassName} pr-10`}
              {...register('newPassword')}
            />
            <button
              type="button"
              onClick={() => setShowNew((v) => !v)}
              aria-label={showNew ? 'Hide new password' : 'Show new password'}
              title={showNew ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
            >
              {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </FormField>

        <FormField
          label="Confirm new password"
          htmlFor="reset-confirm"
          error={errors.confirmPassword?.message}
        >
          <div className="relative">
            <input
              id="reset-confirm"
              type={showConfirm ? 'text' : 'password'}
              className={`${inputClassName} pr-10`}
              {...register('confirmPassword')}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
              title={showConfirm ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </FormField>

        <button
          type="submit"
          disabled={isSubmitting || !token || Boolean(successMsg)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSubmitting ? 'Updating…' : 'Update Password'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-500">
          Return to sign in
        </Link>
      </p>
    </div>
  );
}
