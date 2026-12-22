import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, Eye, EyeOff, Loader2, Lock, SlidersHorizontal, User } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import BackButton from '../../components/common/BackButton.jsx';
import { AlertBanner, FormField, inputClassName } from '../../components/common/FormField.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useWorkspaceOptions } from '../../hooks/useWorkspaceOptions.js';
import { userService } from '../../services/userService.js';
import { setCredentials } from '../../store/slices/authSlice.js';
import { setTheme } from '../../store/slices/uiSlice.js';
import { parseApiError } from '../../utils/format.js';
import { changePasswordSchema, profileDetailsSchema } from '../../validations/profileSchemas.js';

export default function UserProfilePage() {
  const dispatch = useDispatch();
  const { user, ownerProfile, accessToken } = useAuth();
  const { workspaceTypes, environmentTags } = useWorkspaceOptions();
  const [activeTab, setActiveTab] = useState('profile');
  const [feedback, setFeedback] = useState({ variant: '', message: '' });
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });

  const [prefs, setPrefs] = useState({
    preferredCity: user?.preferences?.preferredCity || '',
    preferredWorkspaceTypes: user?.preferences?.preferredWorkspaceTypes || [],
    expectedEnvironment: user?.preferences?.expectedEnvironment || [],
    maxBudget: user?.preferences?.maxBudget ?? '',
    teamSize: user?.preferences?.teamSize || 1,
    minAreaSqFt: user?.preferences?.minAreaSqFt ?? '',
    emailNotifications: user?.preferences?.emailNotifications ?? true,
    smsNotifications: user?.preferences?.smsNotifications ?? false,
    theme: user?.preferences?.theme || 'system',
  });
  const [prefsSaving, setPrefsSaving] = useState(false);

  const profileForm = useForm({
    resolver: zodResolver(profileDetailsSchema),
    values: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
    },
  });

  const passwordForm = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const onSaveProfile = async (values) => {
    setFeedback({ variant: '', message: '' });
    try {
      const res = await userService.updateProfile(values);
      dispatch(setCredentials({ user: res.data.user, ownerProfile, accessToken }));
      setFeedback({ variant: 'success', message: res.message });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    }
  };

  const onAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFeedback({ variant: '', message: '' });
    setAvatarLoading(true);
    try {
      const res = await userService.uploadAvatar(file);
      dispatch(setCredentials({ user: res.data.user, ownerProfile, accessToken }));
      setFeedback({ variant: 'success', message: 'Profile picture updated.' });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    } finally {
      setAvatarLoading(false);
      event.target.value = '';
    }
  };

  const onChangePassword = async ({ currentPassword, newPassword }) => {
    setFeedback({ variant: '', message: '' });
    try {
      const res = await userService.changePassword({ currentPassword, newPassword });
      passwordForm.reset();
      setFeedback({ variant: 'success', message: res.message });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    }
  };

  const togglePrefItem = (key, value) => {
    setPrefs((prev) => {
      const exists = prev[key].includes(value);
      return {
        ...prev,
        [key]: exists ? prev[key].filter((item) => item !== value) : [...prev[key], value],
      };
    });
  };

  const onSavePreferences = async (event) => {
    event.preventDefault();
    setFeedback({ variant: '', message: '' });
    setPrefsSaving(true);
    try {
      const payload = {
        ...prefs,
        maxBudget: prefs.maxBudget === '' ? null : Number(prefs.maxBudget),
        minAreaSqFt: prefs.minAreaSqFt === '' ? null : Number(prefs.minAreaSqFt),
        teamSize: Number(prefs.teamSize) || 1,
      };
      const res = await userService.updatePreferences(payload);
      dispatch(setCredentials({ user: res.data.user, ownerProfile, accessToken }));
      if (prefs.theme === 'dark' || prefs.theme === 'light') {
        dispatch(setTheme(prefs.theme));
      }
      setFeedback({ variant: 'success', message: 'Preferences saved successfully.' });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    } finally {
      setPrefsSaving(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Personal Details', icon: User },
    { id: 'preferences', label: 'Matching Preferences', icon: SlidersHorizontal },
    { id: 'security', label: 'Password & Security', icon: Lock },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <BackButton label="Back" />
      <div className="card-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-5 border-b border-slate-200 pb-6 dark:border-slate-800">
          <div className="relative">
            {user?.avatar?.url ? (
              <img
                src={user.avatar.url}
                alt={user.name}
                className="h-20 w-20 rounded-2xl object-cover ring-2 ring-brand-500/20"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-100 text-2xl font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-100">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            )}
            <label
              htmlFor="avatar-upload"
              className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white bg-brand-600 text-white shadow transition hover:bg-brand-700 dark:border-slate-900"
              title="Upload profile picture"
            >
              {avatarLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Camera className="h-3.5 w-3.5" />
              )}
              <input
                id="avatar-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                disabled={avatarLoading}
                onChange={onAvatarChange}
              />
            </label>
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">{user?.name}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">{user?.email}</p>
            {user?.role === 'owner' && ownerProfile?.businessEmail && (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Business: <strong className="text-slate-700 dark:text-slate-200">{ownerProfile.businessName}</strong> ·{' '}
                {ownerProfile.businessEmail}
              </p>
            )}
            <span className="mt-2 inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {user?.role}
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveTab(id);
                setFeedback({ variant: '', message: '' });
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === id
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        <AlertBanner variant={feedback.variant || 'info'} className="mt-5">
          {feedback.message}
        </AlertBanner>

        {activeTab === 'profile' && (
          <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="mt-6 space-y-4">
            <FormField
              label="Full name"
              htmlFor="profile-name"
              error={profileForm.formState.errors.name?.message}
            >
              <input
                id="profile-name"
                type="text"
                className={inputClassName}
                {...profileForm.register('name')}
              />
            </FormField>

            <FormField
              label="Email address"
              htmlFor="profile-email"
              error={profileForm.formState.errors.email?.message}
              hint="Changing your email requires re-verification."
            >
              <input
                id="profile-email"
                type="email"
                className={inputClassName}
                {...profileForm.register('email')}
              />
            </FormField>

            <FormField
              label="Phone number"
              htmlFor="profile-phone"
              error={profileForm.formState.errors.phone?.message}
            >
              <input
                id="profile-phone"
                type="tel"
                placeholder="+91 98765 43210"
                className={inputClassName}
                {...profileForm.register('phone')}
              />
            </FormField>

            {user?.role === 'owner' && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-sm dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Business Contact
                    </p>
                    <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                      {ownerProfile?.businessName || 'Not submitted yet'}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Business Email: {ownerProfile?.businessEmail || '—'}
                    </p>
                  </div>
                  <Link
                    to="/owner/onboarding"
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 hover:text-black"
                  >
                    Manage Business Profile
                  </Link>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={profileForm.formState.isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              {profileForm.formState.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Changes
            </button>
          </form>
        )}

        {activeTab === 'preferences' && (
          <form onSubmit={onSavePreferences} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Preferred City" htmlFor="pref-city">
                <input
                  id="pref-city"
                  type="text"
                  placeholder="Bengaluru"
                  value={prefs.preferredCity}
                  onChange={(e) => setPrefs((p) => ({ ...p, preferredCity: e.target.value }))}
                  className={inputClassName}
                />
              </FormField>
              <FormField label="Team Size" htmlFor="pref-team">
                <input
                  id="pref-team"
                  type="number"
                  min={1}
                  max={500}
                  value={prefs.teamSize}
                  onChange={(e) => setPrefs((p) => ({ ...p, teamSize: e.target.value }))}
                  className={inputClassName}
                />
              </FormField>
              <FormField label="Max Hourly Budget (INR ₹)" htmlFor="pref-budget">
                <input
                  id="pref-budget"
                  type="number"
                  min={0}
                  placeholder="1500"
                  value={prefs.maxBudget}
                  onChange={(e) => setPrefs((p) => ({ ...p, maxBudget: e.target.value }))}
                  className={inputClassName}
                />
              </FormField>
              <FormField label="Minimum Area (sq. ft.)" htmlFor="pref-area">
                <input
                  id="pref-area"
                  type="number"
                  min={0}
                  placeholder="400"
                  value={prefs.minAreaSqFt}
                  onChange={(e) => setPrefs((p) => ({ ...p, minAreaSqFt: e.target.value }))}
                  className={inputClassName}
                />
              </FormField>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                Preferred Workspace Types
              </p>
              <div className="flex flex-wrap gap-2">
                {workspaceTypes.map((type) => {
                  const selected = prefs.preferredWorkspaceTypes.includes(type.value);
                  return (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => togglePrefItem('preferredWorkspaceTypes', type.value)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        selected
                          ? 'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-500/20 dark:text-brand-100'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 hover:text-black'
                      }`}
                    >
                      {type.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                Expected Working Environment
              </p>
              <div className="flex flex-wrap gap-2">
                {environmentTags.map((tag) => {
                  const selected = prefs.expectedEnvironment.includes(tag.value);
                  return (
                    <button
                      key={tag.value}
                      type="button"
                      onClick={() => togglePrefItem('expectedEnvironment', tag.value)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        selected
                          ? 'border-sky-600 bg-sky-50 text-sky-700 dark:border-sky-500 dark:bg-sky-500/20 dark:text-sky-100'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 hover:text-black'
                      }`}
                    >
                      {tag.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={prefs.emailNotifications}
                onChange={(e) => setPrefs((p) => ({ ...p, emailNotifications: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Receive email notifications for bookings, inquiries, and meetings
            </label>

            <button
              type="submit"
              disabled={prefsSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              {prefsSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Preferences
            </button>
          </form>
        )}

        {activeTab === 'security' && (
          <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="mt-6 space-y-4">
            <FormField
              label="Current password"
              htmlFor="sec-current"
              error={passwordForm.formState.errors.currentPassword?.message}
            >
              <div className="relative">
                <input
                  id="sec-current"
                  type={showPasswords.current ? 'text' : 'password'}
                  className={`${inputClassName} pr-10`}
                  {...passwordForm.register('currentPassword')}
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((p) => ({ ...p, current: !p.current }))}
                  aria-label={showPasswords.current ? 'Hide current password' : 'Show current password'}
                  title={showPasswords.current ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
                >
                  {showPasswords.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </FormField>

            <FormField
              label="New password"
              htmlFor="sec-new"
              error={passwordForm.formState.errors.newPassword?.message}
              hint="Min 8 chars, upper, lower, number"
            >
              <div className="relative">
                <input
                  id="sec-new"
                  type={showPasswords.next ? 'text' : 'password'}
                  className={`${inputClassName} pr-10`}
                  {...passwordForm.register('newPassword')}
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((p) => ({ ...p, next: !p.next }))}
                  aria-label={showPasswords.next ? 'Hide new password' : 'Show new password'}
                  title={showPasswords.next ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
                >
                  {showPasswords.next ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </FormField>

            <FormField
              label="Confirm new password"
              htmlFor="sec-confirm"
              error={passwordForm.formState.errors.confirmPassword?.message}
            >
              <div className="relative">
                <input
                  id="sec-confirm"
                  type={showPasswords.confirm ? 'text' : 'password'}
                  className={`${inputClassName} pr-10`}
                  {...passwordForm.register('confirmPassword')}
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((p) => ({ ...p, confirm: !p.confirm }))}
                  aria-label={showPasswords.confirm ? 'Hide confirm password' : 'Show confirm password'}
                  title={showPasswords.confirm ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
                >
                  {showPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </FormField>

            <button
              type="submit"
              disabled={passwordForm.formState.isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              {passwordForm.formState.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Update Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
