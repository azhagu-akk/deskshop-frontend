import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  CheckCircle2,
  Clock3,
  ExternalLink,
  FileText,
  Loader2,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { useDispatch } from 'react-redux';
import BackButton from '../../components/common/BackButton.jsx';
import { AlertBanner, FormField, inputClassName } from '../../components/common/FormField.jsx';
import { useWorkspaceOptions } from '../../hooks/useWorkspaceOptions.js';
import { ownerService } from '../../services/ownerService.js';
import { setOwnerProfile } from '../../store/slices/authSlice.js';
import { parseApiError } from '../../utils/format.js';
import { ownerOnboardingSchema } from '../../validations/profileSchemas.js';

const STATUS_BADGES = {
  pending: {
    label: 'Pending Verification',
    className: 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
    icon: Clock3,
  },
  approved: {
    label: 'Verified Owner',
    className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected — Update & Resubmit',
    className: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
    icon: ShieldAlert,
  },
  suspended: {
    label: 'Suspended',
    className: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
    icon: ShieldAlert,
  },
};

export default function OwnerOnboardingPage() {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const { documentTypes } = useWorkspaceOptions({ activeOnly: true });
  const [docType, setDocType] = useState('');
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState({ variant: '', message: '' });

  useEffect(() => {
    if (documentTypes.length > 0 && !documentTypes.some((d) => d.value === docType)) {
      setDocType(documentTypes[0].value);
    }
  }, [documentTypes, docType]);

  const { data, isLoading } = useQuery({
    queryKey: ['owner-profile'],
    queryFn: ownerService.getProfile,
  });

  const profile = data?.data?.ownerProfile || null;
  const badge = profile ? STATUS_BADGES[profile.verificationStatus] : null;
  const BadgeIcon = badge?.icon;

  const form = useForm({
    resolver: zodResolver(ownerOnboardingSchema),
    values: {
      businessName: profile?.businessName || '',
      businessEmail: profile?.businessEmail || '',
      businessPhone: profile?.businessPhone || '',
      taxId: profile?.taxId || '',
      description: profile?.description || '',
      street: profile?.businessAddress?.street || '',
      city: profile?.businessAddress?.city || '',
      state: profile?.businessAddress?.state || '',
      country: profile?.businessAddress?.country || 'India',
      postalCode: profile?.businessAddress?.postalCode || '',
    },
  });

  const onSaveBusiness = async (values) => {
    setFeedback({ variant: '', message: '' });
    try {
      const payload = {
        businessName: values.businessName,
        businessEmail: values.businessEmail,
        businessPhone: values.businessPhone,
        taxId: values.taxId,
        description: values.description,
        businessAddress: {
          street: values.street,
          city: values.city,
          state: values.state,
          country: values.country || 'India',
          postalCode: values.postalCode,
        },
      };
      const res = await ownerService.saveOnboarding(payload);
      dispatch(setOwnerProfile(res.data.ownerProfile));
      queryClient.invalidateQueries({ queryKey: ['owner-profile'] });
      setFeedback({ variant: 'success', message: res.message });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    }
  };

  const onUploadDoc = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFeedback({ variant: '', message: '' });
    setUploading(true);
    try {
      const res = await ownerService.uploadDocument({ docType, file });
      dispatch(setOwnerProfile(res.data.ownerProfile));
      queryClient.invalidateQueries({ queryKey: ['owner-profile'] });
      setFeedback({ variant: 'success', message: 'Verification document uploaded.' });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const onDeleteDoc = async (docId) => {
    setFeedback({ variant: '', message: '' });
    try {
      const res = await ownerService.deleteDocument(docId);
      dispatch(setOwnerProfile(res.data.ownerProfile));
      queryClient.invalidateQueries({ queryKey: ['owner-profile'] });
      setFeedback({ variant: 'success', message: 'Document removed.' });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-brand-600" />
      </div>
    );
  }

  const canUploadDocs = Boolean(profile && profile.verificationStatus !== 'suspended');
  const canDeleteDocs = Boolean(
    profile && (profile.verificationStatus === 'pending' || profile.verificationStatus === 'rejected')
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <BackButton fallback="/owner/dashboard" label="Back to Owner Dashboard" className="mb-0" />
      <div className="card-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-100">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                Business Profile &amp; Verification
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Submit your business details and KYC documents for admin verification.
              </p>
            </div>
          </div>

          {badge && BadgeIcon && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}
            >
              <BadgeIcon className="h-3.5 w-3.5" />
              {badge.label}
            </span>
          )}
        </div>

        {profile?.rejectionReason && (
          <AlertBanner variant="error" className="mt-4">
            <strong>Rejection reason:</strong> {profile.rejectionReason}
          </AlertBanner>
        )}

        <AlertBanner variant={feedback.variant || 'info'} className="mt-4">
          {feedback.message}
        </AlertBanner>

        <form onSubmit={form.handleSubmit(onSaveBusiness)} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Business name"
              htmlFor="owner-name"
              error={form.formState.errors.businessName?.message}
            >
              <input id="owner-name" className={inputClassName} {...form.register('businessName')} />
            </FormField>
            <FormField
              label="Tax ID / GST (optional)"
              htmlFor="owner-tax"
              error={form.formState.errors.taxId?.message}
            >
              <input
                id="owner-tax"
                placeholder="29ABCDE1234F1Z5"
                className={inputClassName}
                {...form.register('taxId')}
              />
            </FormField>
            <FormField
              label="Business email"
              htmlFor="owner-email"
              error={form.formState.errors.businessEmail?.message}
            >
              <input
                id="owner-email"
                type="email"
                className={inputClassName}
                {...form.register('businessEmail')}
              />
            </FormField>
            <FormField
              label="Business phone"
              htmlFor="owner-phone"
              error={form.formState.errors.businessPhone?.message}
            >
              <input
                id="owner-phone"
                type="tel"
                className={inputClassName}
                {...form.register('businessPhone')}
              />
            </FormField>
          </div>

          <FormField label="Street address" htmlFor="owner-street">
            <input id="owner-street" className={inputClassName} {...form.register('street')} />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <FormField label="City" htmlFor="owner-city">
              <input id="owner-city" className={inputClassName} {...form.register('city')} />
            </FormField>
            <FormField label="State" htmlFor="owner-state">
              <input id="owner-state" className={inputClassName} {...form.register('state')} />
            </FormField>
            <FormField label="Country" htmlFor="owner-country">
              <input id="owner-country" className={inputClassName} {...form.register('country')} />
            </FormField>
            <FormField label="Postal code" htmlFor="owner-zip">
              <input id="owner-zip" className={inputClassName} {...form.register('postalCode')} />
            </FormField>
          </div>

          <FormField label="Business description" htmlFor="owner-desc">
            <textarea
              id="owner-desc"
              rows={3}
              className={inputClassName}
              placeholder="Tell members about your locations and workspace philosophy…"
              {...form.register('description')}
            />
          </FormField>

          <button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {form.formState.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Business Profile
          </button>
        </form>
      </div>

      <div className="card-surface p-6 sm:p-8">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Verification Documents
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Stored privately using authenticated Cloudinary storage. Only you and platform admins can
          access these files.
        </p>

        {!profile ? (
          <p className="mt-4 text-sm text-amber-700 dark:text-amber-300">
            Save your business profile above before uploading verification documents.
          </p>
        ) : (
          <>
            {canUploadDocs && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {documentTypes.map((dt) => (
                    <option key={dt.value} value={dt.value}>
                      {dt.label}
                    </option>
                  ))}
                </select>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  Upload Document (PDF / Image)
                  <input
                    type="file"
                    accept="application/pdf,image/jpeg,image/png,image/webp"
                    className="sr-only"
                    disabled={uploading}
                    onChange={onUploadDoc}
                  />
                </label>
              </div>
            )}

            <ul className="mt-5 space-y-2.5">
              {(profile.documents || []).length === 0 ? (
                <li className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  No documents uploaded yet.
                </li>
              ) : (
                profile.documents.map((doc) => (
                  <li
                    key={doc._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm dark:border-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-brand-600" />
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">{doc.fileName}</p>
                        <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                          {doc.docType.replace('_', ' ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {(doc.signedUrl || doc.url) && (
                        <a
                          href={doc.signedUrl || doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="View uploaded document"
                          aria-label={`View ${doc.fileName}`}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-500/15 dark:hover:text-brand-300"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                      {canDeleteDocs && (
                        <button
                          type="button"
                          onClick={() => onDeleteDoc(doc._id)}
                          title="Remove document"
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15"
                          aria-label={`Remove ${doc.fileName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </li>
                ))
              )}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
