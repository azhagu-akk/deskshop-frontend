import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  IndianRupee,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Star,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { adminService } from '../../services/platformServices.js';
import { formatCurrency, parseApiError } from '../../utils/format.js';
import CalendarIcon from '../common/CalendarIcon.jsx';
import { AlertBanner } from '../common/FormField.jsx';

const isImageFile = (fileName = '') => /\.(jpe?g|png|webp|gif)$/i.test(fileName);

const STATUS_BADGE = {
  pending: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
  approved: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  confirmed: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  completed: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300',
  rejected: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
  cancelled: 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  suspended: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
  active: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
};

function MiniBadge({ status = '' }) {
  const cls =
    STATUS_BADGE[status] ||
    'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';
  return (
    <span className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize ${cls}`}>
      {String(status).replace('_', ' ')}
    </span>
  );
}

function MetricTile({ icon: Icon, label, value, helper, tone = 'slate' }) {
  const toneCls = {
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
    sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300',
    slate: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  };
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 sm:p-4 dark:border-slate-800 dark:bg-slate-900/60">
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-1 break-words text-base font-bold tabular-nums text-slate-900 sm:text-lg dark:text-white">
            {value}
          </p>
          {helper && (
            <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
              {helper}
            </p>
          )}
        </div>
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl sm:h-9 sm:w-9 ${toneCls[tone] || toneCls.slate}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
    </div>
  );
}

export default function OwnerDocumentsModal({
  owner: initialOwner,
  initialTab = 'overview',
  onClose,
}) {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState(initialTab);
  const [deletingId, setDeletingId] = useState('');
  const [feedback, setFeedback] = useState({ variant: '', message: '' });

  useEffect(() => {
    setTab(initialTab);
    setFeedback({ variant: '', message: '' });
  }, [initialOwner?._id, initialTab]);

  useEffect(() => {
    if (!initialOwner) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [initialOwner, onClose]);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-owner-details', initialOwner?._id],
    queryFn: () => adminService.ownerDetails(initialOwner._id),
    enabled: Boolean(initialOwner?._id),
    refetchOnMount: 'always',
  });

  if (!initialOwner) return null;

  const owner = data?.data?.owner || initialOwner;
  const analytics = data?.data?.analytics || {};
  const workspaces = data?.data?.workspaces || [];
  const recentBookings = data?.data?.recentBookings || [];
  const docs = owner.documents || [];

  const addressParts = [
    owner.businessAddress?.street,
    owner.businessAddress?.city,
    owner.businessAddress?.state,
    owner.businessAddress?.country,
    owner.businessAddress?.postalCode,
  ].filter(Boolean);

  const handleDeleteDoc = async (doc) => {
    setDeletingId(doc._id);
    setFeedback({ variant: '', message: '' });
    try {
      const res = await adminService.deleteOwnerDocument(owner._id, doc._id);
      queryClient.invalidateQueries({ queryKey: ['admin-owner-details', initialOwner._id] });
      queryClient.invalidateQueries({ queryKey: ['admin-owners'] });
      queryClient.invalidateQueries({ queryKey: ['admin-logs'] });
      setFeedback({ variant: 'success', message: res.message || 'Document deleted.' });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    } finally {
      setDeletingId('');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-details-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-4 lg:p-6"
    >
      <div className="flex h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:h-auto sm:max-h-[90vh] sm:rounded-3xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-6 sm:py-4 dark:border-slate-800">
          <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:items-center sm:gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 sm:h-11 sm:w-11 sm:rounded-2xl dark:bg-brand-500/15 dark:text-brand-200">
              <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h2
                  id="owner-details-title"
                  className="break-words text-sm font-bold text-slate-900 sm:text-lg dark:text-white"
                >
                  {owner.businessName}
                </h2>
                <MiniBadge status={owner.verificationStatus} />
              </div>
              <p className="mt-0.5 break-words text-[11px] leading-relaxed text-slate-500 sm:text-xs dark:text-slate-400">
                {owner.userId?.name || 'Owner'} · <span className="break-all sm:break-normal">{owner.userId?.email}</span>
                {owner.businessEmail && owner.businessEmail !== owner.userId?.email
                  ? (
                    <>
                      {' '}· Business: <span className="break-all sm:break-normal">{owner.businessEmail}</span>
                    </>
                  )
                  : ''}
                {owner.taxId ? ` · GST/Tax: ${owner.taxId}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="shrink-0 rounded-xl border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 sm:p-2 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-nowrap gap-1.5 overflow-x-auto border-b border-slate-100 bg-slate-50/70 px-4 py-2 sm:flex-wrap sm:px-6 sm:py-2.5 dark:border-slate-800 dark:bg-slate-900/80">
          {[
            ['overview', 'Overview & Analytics'],
            ['workspaces', `Workspaces (${workspaces.length})`],
            ['bookings', `Recent Bookings (${recentBookings.length})`],
            ['documents', `KYC Documents (${docs.length})`],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition sm:px-3.5 sm:text-xs ${
                tab === id
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:space-y-5 sm:px-6 sm:py-5">
          <AlertBanner variant={feedback.variant || 'info'}>{feedback.message}</AlertBanner>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
            </div>
          ) : tab === 'overview' ? (
            <>
              {/* Analytics Grid */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
                <MetricTile
                  icon={IndianRupee}
                  label="Total Revenue"
                  value={formatCurrency(analytics.totalRevenue ?? 0, 'INR')}
                  helper={`Avg ${formatCurrency(analytics.averageBookingValue ?? 0, 'INR')}`}
                  tone="emerald"
                />
                <MetricTile
                  icon={CalendarIcon}
                  label="Bookings"
                  value={analytics.totalBookings ?? 0}
                  helper={`${analytics.conversionRate ?? 0}% conversion`}
                  tone="brand"
                />
                <MetricTile
                  icon={Building2}
                  label="Workspaces"
                  value={analytics.totalWorkspaces ?? 0}
                  helper={`${analytics.liveWorkspaces ?? 0} live · ${analytics.totalSeats ?? 0} seats`}
                  tone="sky"
                />
                <MetricTile
                  icon={Star}
                  label="Average Rating"
                  value={(analytics.averageRating ?? 0).toFixed(1)}
                  helper={`${analytics.totalReviews ?? 0} reviews`}
                  tone="amber"
                />
              </div>

              {/* Booking & Engagement Breakdown */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 sm:p-4 dark:border-slate-800 dark:bg-slate-800/40">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    <TrendingUp className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                    Booking Breakdown
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                    {[
                      ['Pending', analytics.pendingBookings ?? 0, 'text-amber-600 dark:text-amber-300'],
                      ['Confirmed', analytics.confirmedBookings ?? 0, 'text-emerald-600 dark:text-emerald-300'],
                      ['Completed', analytics.completedBookings ?? 0, 'text-sky-600 dark:text-sky-300'],
                      ['Rejected / Cancelled', (analytics.rejectedBookings ?? 0) + (analytics.cancelledBookings ?? 0), 'text-rose-600 dark:text-rose-300'],
                    ].map(([label, val, cls]) => (
                      <div
                        key={label}
                        className="flex min-w-0 items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 dark:bg-slate-900"
                      >
                        <span className="truncate text-slate-600 dark:text-slate-400">{label}</span>
                        <span className={`shrink-0 font-bold tabular-nums ${cls}`}>{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 sm:p-4 dark:border-slate-800 dark:bg-slate-800/40">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    <MessageSquare className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                    Engagement &amp; Approvals
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                    <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 dark:bg-slate-900">
                      <span className="truncate text-slate-600 dark:text-slate-400">Inquiries</span>
                      <span className="shrink-0 font-bold tabular-nums text-slate-900 dark:text-white">
                        {analytics.totalInquiries ?? 0}
                      </span>
                    </div>
                    <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 dark:bg-slate-900">
                      <span className="truncate text-slate-600 dark:text-slate-400">Open Inquiries</span>
                      <span className="shrink-0 font-bold tabular-nums text-amber-600 dark:text-amber-300">
                        {analytics.openInquiries ?? 0}
                      </span>
                    </div>
                    <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 dark:bg-slate-900">
                      <span className="truncate text-slate-600 dark:text-slate-400">Meetings</span>
                      <span className="shrink-0 font-bold tabular-nums text-slate-900 dark:text-white">
                        {analytics.totalMeetings ?? 0}
                      </span>
                    </div>
                    <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 dark:bg-slate-900">
                      <span className="truncate text-slate-600 dark:text-slate-400">Pending Spaces</span>
                      <span className="shrink-0 font-bold tabular-nums text-amber-600 dark:text-amber-300">
                        {analytics.pendingWorkspaces ?? 0}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Business & Owner Contact Details */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-xs sm:p-4 dark:border-slate-800 dark:bg-slate-900/60">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Business &amp; Owner Information
                </h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="min-w-0 space-y-2 text-slate-700 dark:text-slate-300">
                    <p className="flex flex-wrap items-center gap-2">
                      <Users className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span><strong>Owner:</strong> {owner.userId?.name || '—'}</span>
                      {owner.userId?.accountStatus && (
                        <MiniBadge status={owner.userId.accountStatus} />
                      )}
                    </p>
                    <p className="flex items-start gap-2">
                      <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="min-w-0 break-all sm:break-words">
                        <strong>Login Email:</strong> {owner.userId?.email || '—'}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="min-w-0 break-all sm:break-words">
                        <strong>Business Email:</strong> {owner.businessEmail || '—'}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="min-w-0 break-words">
                        <strong>Phone:</strong> {owner.businessPhone || owner.userId?.phone || '—'}
                      </span>
                    </p>
                  </div>

                  <div className="min-w-0 space-y-2 text-slate-700 dark:text-slate-300">
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="min-w-0 break-words">
                        <strong>Address:</strong>{' '}
                        {addressParts.length > 0 ? addressParts.join(', ') : 'Not provided'}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>
                        <strong>Email Verified:</strong>{' '}
                        {owner.userId?.isEmailVerified ? 'Yes' : 'Not yet'}
                      </span>
                    </p>
                    <p>
                      <strong>KYC Documents:</strong> {docs.length} uploaded
                    </p>
                    {owner.reviewedAt && (
                      <p className="break-words">
                        <strong>Last Reviewed:</strong>{' '}
                        {new Date(owner.reviewedAt).toLocaleString('en-IN')}
                        {owner.reviewedBy?.name ? ` by ${owner.reviewedBy.name}` : ''}
                      </p>
                    )}
                  </div>
                </div>
                {owner.description && (
                  <p className="mt-3 border-t border-slate-100 pt-3 leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
                    {owner.description}
                  </p>
                )}
              </div>
            </>
          ) : tab === 'workspaces' ? (
            workspaces.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                This owner has not created any workspaces yet.
              </p>
            ) : (
              <>
                {/* Mobile Card List */}
                <ul className="space-y-2.5 sm:hidden">
                  {workspaces.map((w) => (
                    <li
                      key={w._id}
                      className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/60"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-white">{w.name}</p>
                          <p className="capitalize text-slate-500">
                            {String(w.workspaceType || '').replace('_', ' ')} · {w.address?.city || '—'}
                          </p>
                        </div>
                        <MiniBadge status={w.verificationStatus} />
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                        <span className="text-slate-600 dark:text-slate-300">
                          <strong className="tabular-nums">{w.seatingCapacity}</strong> seats ·{' '}
                          <strong>
                            {formatCurrency(w.pricing?.hourlyRate ?? w.pricing?.dailyRate, 'INR')}
                          </strong>
                          {w.pricing?.hourlyRate != null ? '/hr' : '/day'}
                        </span>
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 font-semibold ${
                            w.isPublished
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : 'border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {w.isPublished ? 'Live' : 'Hidden'}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Tablet / Desktop Table */}
                <div className="hidden overflow-x-auto sm:block">
                  <table className="w-full min-w-[560px] text-left text-xs">
                    <thead className="border-b text-slate-500 dark:border-slate-800">
                      <tr>
                        <th className="py-2 pr-3">Workspace</th>
                        <th className="py-2 pr-3">City</th>
                        <th className="py-2 pr-3">Seats</th>
                        <th className="py-2 pr-3">Rate</th>
                        <th className="py-2 pr-3">Status</th>
                        <th className="py-2 text-right">Visibility</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {workspaces.map((w) => (
                        <tr key={w._id}>
                          <td className="py-3 pr-3">
                            <p className="font-semibold text-slate-900 dark:text-white">{w.name}</p>
                            <p className="capitalize text-slate-500">
                              {String(w.workspaceType || '').replace('_', ' ')}
                            </p>
                          </td>
                          <td className="py-3 pr-3 text-slate-600 dark:text-slate-300">
                            {w.address?.city || '—'}
                          </td>
                          <td className="py-3 pr-3 tabular-nums">{w.seatingCapacity}</td>
                          <td className="py-3 pr-3 font-medium">
                            {formatCurrency(w.pricing?.hourlyRate ?? w.pricing?.dailyRate, 'INR')}
                            {w.pricing?.hourlyRate != null ? '/hr' : '/day'}
                          </td>
                          <td className="py-3 pr-3">
                            <MiniBadge status={w.verificationStatus} />
                          </td>
                          <td className="py-3 text-right">
                            <span
                              className={`inline-flex rounded-full border px-2 py-0.5 font-semibold ${
                                w.isPublished
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                  : 'border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                              }`}
                            >
                              {w.isPublished ? 'Live' : 'Hidden'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )
          ) : tab === 'bookings' ? (
            recentBookings.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                No bookings recorded for this owner yet.
              </p>
            ) : (
              <>
                {/* Mobile Card List */}
                <ul className="space-y-2.5 sm:hidden">
                  {recentBookings.map((b) => (
                    <li
                      key={b._id}
                      className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/60"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {b.workspaceId?.name || '—'}
                          </p>
                          <p className="font-mono text-[11px] text-slate-500">{b.bookingReference}</p>
                        </div>
                        <MiniBadge status={b.status} />
                      </div>
                      <p className="mt-2 truncate text-slate-600 dark:text-slate-300">
                        {b.userId?.name || b.userId?.email || '—'}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 dark:border-slate-800">
                        <span className="text-slate-500">
                          {b.bookingDate} ({b.startTime}–{b.endTime})
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {formatCurrency(b.pricingSnapshot?.totalAmount, 'INR')}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Tablet / Desktop Table */}
                <div className="hidden overflow-x-auto sm:block">
                  <table className="w-full min-w-[600px] text-left text-xs">
                    <thead className="border-b text-slate-500 dark:border-slate-800">
                      <tr>
                        <th className="py-2 pr-3">Ref</th>
                        <th className="py-2 pr-3">Workspace</th>
                        <th className="py-2 pr-3">Member</th>
                        <th className="py-2 pr-3">Schedule</th>
                        <th className="py-2 pr-3">Amount</th>
                        <th className="py-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {recentBookings.map((b) => (
                        <tr key={b._id}>
                          <td className="py-3 pr-3 font-mono">{b.bookingReference}</td>
                          <td className="py-3 pr-3 font-medium text-slate-900 dark:text-white">
                            {b.workspaceId?.name || '—'}
                          </td>
                          <td className="py-3 pr-3 text-slate-600 dark:text-slate-300">
                            {b.userId?.name || b.userId?.email || '—'}
                          </td>
                          <td className="py-3 pr-3 text-slate-500">
                            {b.bookingDate} ({b.startTime}–{b.endTime})
                          </td>
                          <td className="py-3 pr-3 font-semibold">
                            {formatCurrency(b.pricingSnapshot?.totalAmount, 'INR')}
                          </td>
                          <td className="py-3 text-right">
                            <MiniBadge status={b.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )
          ) : (
            <>
              {docs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  This owner has not uploaded any verification documents yet.
                </div>
              ) : (
                <ul className="space-y-3">
                  {docs.map((doc) => {
                    const isImage = isImageFile(doc.fileName);
                    const href = doc.signedUrl || doc.url;
                    const isDeleting = deletingId === doc._id;
                    return (
                      <li
                        key={doc._id}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="flex flex-col gap-2.5 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">
                              <FileText className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                {doc.fileName}
                              </p>
                              <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                                {String(doc.docType || 'document').replace('_', ' ')}
                                {doc.uploadedAt
                                  ? ` · Uploaded ${new Date(doc.uploadedAt).toLocaleDateString('en-IN')}`
                                  : ''}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center justify-end gap-2">
                            {href ? (
                              <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Open document"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white transition hover:bg-brand-700"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            ) : (
                              <span className="text-xs text-amber-600 dark:text-amber-400">
                                Unavailable
                              </span>
                            )}
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => handleDeleteDoc(doc)}
                              title="Delete verification document"
                              aria-label={`Delete ${doc.fileName}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-300 bg-rose-50 text-rose-700 transition hover:bg-rose-600 hover:text-white disabled:opacity-50 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-600 dark:hover:text-white"
                            >
                              {isDeleting ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        {isImage && href && (
                          <div className="border-t border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/50">
                            <img
                              src={href}
                              alt={doc.fileName}
                              className="max-h-60 w-full rounded-xl object-contain"
                            />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="text-[11px] text-slate-400">
                Signed links expire after 15 minutes for security. Re-open the modal to refresh
                expired links.
              </p>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-200 bg-slate-50/70 px-4 py-3 sm:px-6 sm:py-3.5 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:w-auto dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
