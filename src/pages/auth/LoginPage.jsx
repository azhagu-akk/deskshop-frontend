import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  Compass,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react';
import { useDispatch } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertBanner, FormField, inputClassName } from '../../components/common/FormField.jsx';
import { authService } from '../../services/authService.js';
import { setCredentials } from '../../store/slices/authSlice.js';
import { parseApiError } from '../../utils/format.js';
import { loginSchema } from '../../validations/authSchemas.js';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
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

  const passwordField = register('password');

  const handleCapsLock = (e) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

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
        navigate('/', { replace: true });
      }
    } catch (err) {
      setServerError(parseApiError(err, 'Invalid email or password.'));
    }
  };

  return (
    <div className="card-surface p-6 shadow-xl shadow-slate-900/5 sm:p-8 dark:shadow-black/30">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-600 dark:bg-brand-400" />
          DeskShop Account
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[1.7rem] dark:text-white">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Sign in to book spaces, monitor live availability, or manage listings.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <AlertBanner variant="success">{successMessage}</AlertBanner>
        <AlertBanner variant="error">{serverError}</AlertBanner>

        <FormField label="Email address" htmlFor="login-email" error={errors.email?.message}>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              className={`${inputClassName} pl-10`}
              {...register('email')}
            />
          </div>
        </FormField>

        <FormField label="Password" htmlFor="login-password" error={errors.password?.message}>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              onKeyUp={handleCapsLock}
              onKeyDown={handleCapsLock}
              className={`${inputClassName} pl-10 pr-10`}
              {...passwordField}
              onBlur={(e) => {
                passwordField.onBlur(e);
                setCapsLockOn(false);
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              title={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {capsLockOn && (
            <p className="mt-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
              Caps Lock is on
            </p>
          )}
        </FormField>

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-xs font-semibold text-brand-600 transition hover:text-brand-700 hover:underline dark:text-brand-400"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              Sign In
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-[11px] font-medium text-slate-400">
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        OR
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>

      <Link
        to="/discover"
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-brand-500/50 dark:hover:bg-brand-500/10"
      >
        <Compass className="h-4 w-4" />
        Explore Workspaces as Guest
      </Link>

      <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
        New to DeskShop?{' '}
        <Link
          to="/register"
          className="font-semibold text-brand-600 transition hover:text-brand-700 hover:underline dark:text-brand-400"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
