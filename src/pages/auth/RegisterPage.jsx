import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Eye, EyeOff, Loader2, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertBanner, FormField, inputClassName } from '../../components/common/FormField.jsx';
import { authService } from '../../services/authService.js';
import { parseApiError } from '../../utils/format.js';
import { registerSchema } from '../../validations/authSchemas.js';

export default function RegisterPage() {
  const navigate = useNavigate();
  const redirectTimerRef = useRef(null);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      role: 'user',
      password: '',
      confirmPassword: '',
      businessName: '',
      businessEmail: '',
      businessPhone: '',
      city: '',
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (values) => {
    setServerError('');
    setSuccessMessage('');
    try {
      const payload = {
        name: values.name,
        email: values.email,
        phone: values.phone || undefined,
        role: values.role,
        password: values.password,
        ...(values.role === 'owner'
          ? {
              businessName: values.businessName,
              businessEmail: values.businessEmail || values.email,
              businessPhone: values.businessPhone || values.phone || undefined,
              businessAddress: values.city ? { city: values.city } : undefined,
            }
          : {}),
      };

      const res = await authService.register(payload);
      // Clear refresh cookie so the newly registered user signs in explicitly from /login
      await authService.logout().catch(() => {});

      const msg =
        res.message ||
        (values.role === 'owner'
          ? 'Owner account created successfully! Please sign in.'
          : 'Account created successfully! Please sign in.');

      setSuccessMessage(`${msg} Redirecting to sign in…`);
      redirectTimerRef.current = setTimeout(() => {
        navigate('/login', {
          replace: true,
          state: { successMessage: msg, prefillEmail: values.email },
        });
      }, 1200);
    } catch (err) {
      setServerError(parseApiError(err, 'Could not create your account.'));
    }
  };

  return (
    <div className="card-surface p-5 shadow-xl shadow-slate-900/5 sm:p-7 dark:shadow-black/30">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Choose whether you are looking for a workspace or listing your own.
        </p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {[
          { value: 'user', label: 'Workspace Member', icon: User },
          { value: 'owner', label: 'Space Owner', icon: Building2 },
        ].map(({ value, label, icon: Icon }) => {
          const active = selectedRole === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setValue('role', value, { shouldValidate: true })}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                active
                  ? 'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-500/15 dark:text-brand-100'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 hover:text-black'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
        <AlertBanner variant="error">{serverError}</AlertBanner>
        <AlertBanner variant="success">{successMessage}</AlertBanner>

        <FormField label="Full name" htmlFor="reg-name" error={errors.name?.message}>
          <input
            id="reg-name"
            type="text"
            placeholder="Aarav Sharma"
            className={inputClassName}
            {...register('name')}
          />
        </FormField>

        <FormField label="Email address" htmlFor="reg-email" error={errors.email?.message}>
          <input
            id="reg-email"
            type="email"
            placeholder="you@company.com"
            className={inputClassName}
            {...register('email')}
          />
        </FormField>

        <FormField label="Phone (optional)" htmlFor="reg-phone" error={errors.phone?.message}>
          <input
            id="reg-phone"
            type="tel"
            placeholder="+91 98765 43210"
            className={inputClassName}
            {...register('phone')}
          />
        </FormField>

        {selectedRole === 'owner' && (
          <div className="space-y-4 rounded-xl border border-brand-100 bg-brand-50/40 p-4 dark:border-brand-500/20 dark:bg-brand-500/5">
            <p className="text-xs font-semibold text-brand-700 dark:text-brand-100">
              Business details (pending admin verification after signup)
            </p>
            <FormField
              label="Business name"
              htmlFor="reg-business-name"
              error={errors.businessName?.message}
            >
              <input
                id="reg-business-name"
                type="text"
                placeholder="WorkNest Coworking Pvt. Ltd."
                className={inputClassName}
                {...register('businessName')}
              />
            </FormField>
            <FormField
              label="Business email"
              htmlFor="reg-business-email"
              error={errors.businessEmail?.message}
            >
              <input
                id="reg-business-email"
                type="email"
                placeholder="hello@yourbusiness.com"
                className={inputClassName}
                {...register('businessEmail')}
ma              />
            </FormField>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField label="City" htmlFor="reg-city" error={errors.city?.message}>
                <input
                  id="reg-city"
                  type="text"
                  placeholder="Bengaluru"
                  className={inputClassName}
                  {...register('city')}
                />
              </FormField>
              <FormField
                label="Business phone"
                htmlFor="reg-business-phone"
                error={errors.businessPhone?.message}
              >
                <input
                  id="reg-business-phone"
                  type="tel"
                  placeholder="+91 80 4000 0000"
                  className={inputClassName}
                  {...register('businessPhone')}
                />
              </FormField>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField
            label="Password"
            htmlFor="reg-password"
            error={errors.password?.message}
            hint="Min 8 chars, upper, lower, number"
          >
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                className={`${inputClassName} pr-10`}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </FormField>

          <FormField
            label="Confirm password"
            htmlFor="reg-confirm"
            error={errors.confirmPassword?.message}
          >
            <div className="relative">
              <input
                id="reg-confirm"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                className={`${inputClassName} pr-10`}
                {...register('confirmPassword')}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </FormField>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || Boolean(successMessage)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {successMessage ? 'Redirecting to Sign In…' : isSubmitting ? 'Creating account…' : 'Create Account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-500">
          Sign in
        </Link>
      </p>
    </div>
  );
}
