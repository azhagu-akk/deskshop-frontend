import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AlertBanner, FormField, inputClassName } from '../../components/common/FormField.jsx';
import { authService } from '../../services/authService.js';
import { parseApiError } from '../../utils/format.js';
import { forgotPasswordSchema } from '../../validations/authSchemas.js';

export default function ForgotPasswordPage() {
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async ({ email }) => {
    setServerError('');
    setSuccessMsg('');
    try {
      const res = await authService.forgotPassword(email);
      setSuccessMsg(res.message);
    } catch (err) {
      setServerError(parseApiError(err));
    }
  };

  return (
    <div className="card-surface p-7 sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Reset your password
      </h1>
      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
        Enter the email linked to your account and we will send a reset link.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <AlertBanner variant="error">{serverError}</AlertBanner>
        <AlertBanner variant="success">{successMsg}</AlertBanner>

        <FormField label="Email address" htmlFor="forgot-email" error={errors.email?.message}>
          <input
            id="forgot-email"
            type="email"
            placeholder="you@company.com"
            className={inputClassName}
            {...register('email')}
          />
        </FormField>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSubmitting ? 'Sending link…' : 'Send Reset Link'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        Remembered your password?{' '}
        <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-500">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
