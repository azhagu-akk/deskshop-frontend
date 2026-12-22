import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertBanner, FormField, inputClassName } from '../../components/common/FormField.jsx';
import { getRoleHomePath } from '../../hooks/useAuth.js';
import { authService } from '../../services/authService.js';
import { setCredentials } from '../../store/slices/authSlice.js';
import { parseApiError } from '../../utils/format.js';
import { loginSchema } from '../../validations/authSchemas.js';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState(location.state?.successMessage || '');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: location.state?.prefillEmail || '', password: '' },
  });

  const onSubmit = async (values) => {
    setServerError('');
    setSuccessMessage('');
    try {
      const res = await authService.login(values);
      const payload = res.data;
      dispatch(setCredentials(payload));

      const redirectTo = location.state?.from?.pathname;
      if (redirectTo && redirectTo !== '/login' && redirectTo !== '/register') {
        navigate(redirectTo, { replace: true });
      } else {
        navigate(getRoleHomePath(payload.user.role), { replace: true });
      }
    } catch (err) {
      setServerError(parseApiError(err, 'Invalid email or password.'));
    }
  };

  return (
    <div className="card-surface p-7 sm:p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Sign in to manage bookings, workspaces, or platform operations.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <AlertBanner variant="success">{successMessage}</AlertBanner>
        <AlertBanner variant="error">{serverError}</AlertBanner>

        <FormField label="Email address" htmlFor="login-email" error={errors.email?.message}>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            className={inputClassName}
            {...register('email')}
          />
        </FormField>

        <FormField label="Password" htmlFor="login-password" error={errors.password?.message}>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              className={`${inputClassName} pr-10`}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </FormField>

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-500"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSubmitting ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        New here?{' '}
        <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-500">
          Create an account
        </Link>
      </p>
    </div>
  );
}
