import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Activity,
  Building2,
  CheckCircle2,
  EyeOff,
  Globe,
  IndianRupee,
  Loader2,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import ActionIconButton from '../../components/common/ActionIconButton.jsx';
import AnalyticsPanel from '../../components/common/AnalyticsPanel.jsx';
import BackButton from '../../components/common/BackButton.jsx';
import CalendarIcon from '../../components/common/CalendarIcon.jsx';
import { AlertBanner, inputClassName } from '../../components/common/FormField.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import CreateWorkspaceModal from '../../components/modals/CreateWorkspaceModal.jsx';
import InquiryReplyModal from '../../components/modals/InquiryReplyModal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { getSocket } from '../../hooks/useSocket.js';
import { ownerService } from '../../services/ownerService.js';
import {
  amenityService,
  analyticsService,
  bookingService,
  inquiryService,
  meetingService,
  workspaceService,
} from '../../services/platformServices.js';
import { formatCurrency, parseApiError } from '../../utils/format.js';

const STATUS_BADGE_STYLES = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  completed: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  cancelled: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

function StatusBadge({ status }) {
  const cls =
    STATUS_BADGE_STYLES[status] ||
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${cls}`}>
      {status}
    </span>
  );
}

export default function OwnerDashboardPage() {
  const { ownerProfile, isOwnerVerified } = useAuth();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('workspaces');
  const [page, setPage] = useState(1);
  const limit = 30;
  const [analyticsGranularity, setAnalyticsGranularity] = useState('day');
  const [analyticsFrom, setAnalyticsFrom] = useState('');
  const [analyticsTo, setAnalyticsTo] = useState('');
  const [feedback, setFeedback] = useState({ variant: '', message: '' });
  const [busyKey, setBusyKey] = useState('');
  const [rejectModal, setRejectModal] = useState(null); // { type: 'booking'|'meeting', id, label }
  const [rejectReason, setRejectReason] = useState('');
  const [replyInquiry, setReplyInquiry] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editingWorkspace, setEditingWorkspace] = useState(null);
  const [wsSearch, setWsSearch] = useState('');
  const [wsStatusFilter, setWsStatusFilter] = useState('all');

  const { data: dashData } = useQuery({
    queryKey: ['owner-dashboard'],
    queryFn: ownerService.getDashboard,
    enabled: isOwnerVerified,
  });
  const stats = dashData?.data?.stats || {};

  const { data: wsData } = useQuery({
    queryKey: ['owner-workspaces'],
    queryFn: () => ownerService.getWorkspaces({ limit: 50 }),
  });
  const workspaces = wsData?.data?.workspaces || [];

  const filteredWorkspaces = workspaces.filter((w) => {
    if (wsStatusFilter !== 'all' && w.verificationStatus !== wsStatusFilter) {
      return false;
    }
    const q = wsSearch.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      w.name,
      w.address?.city,
      w.address?.state,
      String(w.workspaceType || '').replace('_', ' '),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  const wsTotalPages = Math.max(1, Math.ceil(filteredWorkspaces.length / limit));
  const safeWsPage = Math.min(page, wsTotalPages);
  const paginatedWorkspaces = filteredWorkspaces.slice((safeWsPage - 1) * limit, safeWsPage * limit);

  const { data: amenityData } = useQuery({
    queryKey: ['amenities'],
    queryFn: () => amenityService.list({ activeOnly: true }),
  });
  const amenities = amenityData?.data?.amenities || [];

  const { data: bookingsData } = useQuery({
    queryKey: ['owner-bookings', page, limit],
    queryFn: () => bookingService.ownerBookings({ page, limit }),
    enabled: isOwnerVerified && tab === 'bookings',
  });
  const bookings = bookingsData?.data?.bookings || [];

  const { data: inqData } = useQuery({
    queryKey: ['owner-inquiries', page, limit],
    queryFn: () => inquiryService.ownerInquiries({ page, limit }),
    enabled: isOwnerVerified && tab === 'inquiries',
  });
  const inquiries = inqData?.data?.inquiries || [];

  const { data: meetData } = useQuery({
    queryKey: ['owner-meetings', page, limit],
    queryFn: () => meetingService.ownerMeetings({ page, limit }),
    enabled: isOwnerVerified && tab === 'meetings',
  });
  const meetings = meetData?.data?.meetings || [];

  const activeServerMeta =
    tab === 'bookings'
      ? bookingsData?.meta
      : tab === 'inquiries'
        ? inqData?.meta
        : tab === 'meetings'
          ? meetData?.meta
          : null;

  const { data: analyticsData, isLoading: analyticsLoading } = useQuery({
    queryKey: ['owner-analytics', analyticsGranularity, analyticsFrom, analyticsTo],
    queryFn: () =>
      analyticsService.ownerOverview({
        granularity: analyticsGranularity,
        ...(analyticsFrom ? { from: analyticsFrom } : {}),
        ...(analyticsTo ? { to: analyticsTo } : {}),
      }),
    enabled: isOwnerVerified && tab === 'analytics',
  });

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;
    const refresh = () => {
      queryClient.invalidateQueries({ queryKey: ['owner-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['owner-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['owner-inquiries'] });
    };
    socket.on('booking:created', refresh);
    socket.on('inquiry:received', refresh);
    socket.on('workspace:availability:update', refresh);
    return () => {
      socket.off('booking:created', refresh);
      socket.off('inquiry:received', refresh);
      socket.off('workspace:availability:update', refresh);
    };
  }, [queryClient]);

  if (!isOwnerVerified) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="card-surface p-8 text-center">
          <Building2 className="mx-auto h-10 w-10 text-amber-500" />
          <h1 className="mt-4 text-xl font-bold">Owner Verification Required</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Your business profile is currently{' '}
            <strong className="uppercase">{ownerProfile?.verificationStatus || 'pending'}</strong>.
            Complete onboarding and upload verification documents to unlock live dashboard tools.
          </p>
          <Link
            to="/owner/onboarding"
            className="mt-6 inline-flex rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Go to Business Profile &amp; KYC
          </Link>
        </div>
      </div>
    );
  }

  const handleExportCsv = async () => {
    setFeedback({ variant: '', message: '' });
    try {
      const res = await analyticsService.ownerExportCsv({
        ...(analyticsFrom ? { from: analyticsFrom } : {}),
        ...(analyticsTo ? { to: analyticsTo } : {}),
      });
      const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' });
      if (blob.size <= 3) {
        setFeedback({ variant: 'info', message: 'No booking records found to export for the selected date range.' });
        return;
      }
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'owner-bookings-report.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <BackButton to="/" label="Back to Home" className="mb-3" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Owner Dashboard</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {ownerProfile?.businessName ? (
                <>
                  <strong className="text-slate-800 dark:text-slate-200">
                    {ownerProfile.businessName}
                  </strong>
                  {ownerProfile.businessEmail ? ` · ${ownerProfile.businessEmail}` : ''} — Real-time
                  occupancy, booking approvals, inquiries, and revenue analytics (INR).
                </>
              ) : (
                'Real-time occupancy, booking approvals, inquiries, and revenue analytics (INR).'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingWorkspace(null);
              setShowCreate(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            New Workspace
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Building2} label="Workspaces" value={stats.totalWorkspaces ?? 0} />
        <StatCard icon={CalendarIcon} label="Pending Requests" value={stats.pendingBookings ?? 0} tone="amber" />
        <StatCard
          icon={Activity}
          label="Occupancy Rate"
          value={`${stats.utilizationPercent ?? 0}%`}
          helper={`${stats.occupiedSeats ?? 0} occupied · ${stats.totalAvailableSeats ?? 0} free`}
          tone="sky"
        />
        <StatCard
          icon={IndianRupee}
          label="Monthly Revenue"
          value={formatCurrency(stats.monthlyRevenue ?? 0, 'INR')}
          tone="emerald"
        />
      </div>

      <AlertBanner variant={feedback.variant || 'info'}>{feedback.message}</AlertBanner>

      <CreateWorkspaceModal
        isOpen={showCreate || Boolean(editingWorkspace)}
        workspace={editingWorkspace}
        onClose={() => {
          setShowCreate(false);
          setEditingWorkspace(null);
        }}
        amenities={amenities}
        onCreated={(message, variant = 'success', opts = {}) => {
          queryClient.invalidateQueries({ queryKey: ['owner-workspaces'] });
          queryClient.invalidateQueries({ queryKey: ['owner-dashboard'] });
          if (!opts.keepOpen) {
            setFeedback({ variant, message });
          }
        }}
      />

      <div className="flex flex-wrap gap-2">
        {[
          ['workspaces', 'Workspaces'],
          ['bookings', 'Bookings'],
          ['inquiries', 'Inquiries'],
          ['meetings', 'Meetings'],
          ['analytics', 'Analytics'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              setPage(1);
            }}
            className={`rounded-xl px-4 py-2 text-xs font-semibold ${
              tab === id ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'workspaces' && (
        <div className="card-surface space-y-4 overflow-x-auto p-5">
          {workspaces.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-1 flex-wrap items-center gap-2.5">
                <div className="relative min-w-[220px] flex-1 max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={wsSearch}
                    onChange={(e) => {
                      setWsSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search by name, city, state, or type…"
                    className={`${inputClassName} pl-9 pr-8`}
                  />
                  {wsSearch && (
                    <button
                      type="button"
                      onClick={() => setWsSearch('')}
                      aria-label="Clear workspace search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <select
                  value={wsStatusFilter}
                  onChange={(e) => {
                    setWsStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by verification status"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <option value="all">All statuses</option>
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                  <option value="rejected">Rejected</option>
                  <option value="suspended">Suspended</option>
                </select>

                {(wsSearch || wsStatusFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setWsSearch('');
                      setWsStatusFilter('all');
                    }}
                    className="text-xs font-semibold text-brand-600 hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing {filteredWorkspaces.length} of {workspaces.length} workspace
                {workspaces.length === 1 ? '' : 's'}
              </p>
            </div>
          )}

          {workspaces.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No workspaces created yet.</p>
          ) : filteredWorkspaces.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No workspaces match &ldquo;{wsSearch}&rdquo;. Try another keyword or clear filters.
            </p>
          ) : (
            <table className="w-full min-w-[660px] text-left text-sm">
              <thead className="border-b text-xs text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 pr-4">Name</th>
                  <th className="py-2.5 pr-4">City</th>
                  <th className="py-2.5 pr-4">Seats</th>
                  <th className="py-2.5 pr-4">Verification</th>
                  <th className="py-2.5 pr-4">Visibility</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800">
                {paginatedWorkspaces.map((w) => {
                  const isApproved = w.verificationStatus === 'approved';
                  const isBusy = busyKey === `workspace:${w._id}:publish`;
                  return (
                    <tr key={w._id}>
                      <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-white">
                        {w.name}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-600 dark:text-slate-400">
                        {w.address?.city}
                      </td>
                      <td className="py-3.5 pr-4">{w.seatingCapacity}</td>
                      <td className="py-3.5 pr-4">
                        <StatusBadge status={w.verificationStatus} />
                      </td>
                      <td className="py-3.5 pr-4">
                        {w.isPublished ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Live
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                            Hidden
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <ActionIconButton
                            icon={Pencil}
                            variant="neutral"
                            tooltip="Edit workspace"
                            ariaLabel={`Edit ${w.name}`}
                            onClick={() => {
                              setShowCreate(false);
                              setEditingWorkspace(w);
                            }}
                          />
                          <ActionIconButton
                            icon={w.isPublished ? EyeOff : Globe}
                            variant={w.isPublished ? 'warning' : 'approve'}
                            loading={isBusy}
                            disabled={!isApproved}
                            tooltip={
                              !isApproved
                                ? 'Admin approval required before publishing'
                                : w.isPublished
                                  ? 'Unpublish (hide from search)'
                                  : 'Publish (make live in search)'
                            }
                            ariaLabel={w.isPublished ? `Unpublish ${w.name}` : `Publish ${w.name}`}
                            onClick={async () => {
                              const key = `workspace:${w._id}:publish`;
                              setBusyKey(key);
                              setFeedback({ variant: '', message: '' });
                              try {
                                await workspaceService.publish(w._id, !w.isPublished);
                                queryClient.invalidateQueries({ queryKey: ['owner-workspaces'] });
                                queryClient.invalidateQueries({ queryKey: ['owner-dashboard'] });
                                setFeedback({
                                  variant: 'success',
                                  message: !w.isPublished
                                    ? `"${w.name}" is now published and live.`
                                    : `"${w.name}" has been unpublished.`,
                                });
                              } catch (err) {
                                setFeedback({ variant: 'error', message: parseApiError(err) });
                              } finally {
                                setBusyKey('');
                              }
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'bookings' && (
        <div className="card-surface overflow-x-auto p-5">
          {bookings.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No booking requests yet.</p>
          ) : (
            <table className="w-full min-w-[660px] text-left text-sm">
              <thead className="border-b text-xs text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 pr-4">Ref</th>
                  <th className="py-2.5 pr-4">Member</th>
                  <th className="py-2.5 pr-4">Date / Time</th>
                  <th className="py-2.5 pr-4">Amount</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800">
                {bookings.map((b) => {
                  const approving = busyKey === `booking:${b._id}:approve`;
                  const rejecting = busyKey === `booking:${b._id}:reject`;
                  return (
                    <tr key={b._id}>
                      <td className="py-3.5 pr-4 font-mono text-xs">{b.bookingReference}</td>
                      <td className="py-3.5 pr-4 font-medium">{b.userId?.name}</td>
                      <td className="py-3.5 pr-4 text-xs text-slate-600 dark:text-slate-400">
                        {b.bookingDate} {b.startTime}–{b.endTime}
                      </td>
                      <td className="py-3.5 pr-4 font-semibold">
                        {formatCurrency(b.pricingSnapshot?.totalAmount, 'INR')}
                      </td>
                      <td className="py-3.5 pr-4">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          {b.status === 'pending' ? (
                            <>
                              <ActionIconButton
                                icon={CheckCircle2}
                                variant="approve"
                                loading={approving}
                                disabled={rejecting}
                                tooltip="Approve booking"
                                ariaLabel={`Approve booking ${b.bookingReference}`}
                                onClick={async () => {
                                  setBusyKey(`booking:${b._id}:approve`);
                                  setFeedback({ variant: '', message: '' });
                                  try {
                                    await bookingService.approve(b._id, 'Approved by owner');
                                    queryClient.invalidateQueries({ queryKey: ['owner-bookings'] });
                                    queryClient.invalidateQueries({ queryKey: ['owner-dashboard'] });
                                    setFeedback({
                                      variant: 'success',
                                      message: `Booking ${b.bookingReference} approved and confirmed.`,
                                    });
                                  } catch (err) {
                                    setFeedback({ variant: 'error', message: parseApiError(err) });
                                  } finally {
                                    setBusyKey('');
                                  }
                                }}
                              />
                              <ActionIconButton
                                icon={XCircle}
                                variant="reject"
                                loading={rejecting}
                                disabled={approving}
                                tooltip="Reject booking"
                                ariaLabel={`Reject booking ${b.bookingReference}`}
                                onClick={() => {
                                  setRejectModal({
                                    type: 'booking',
                                    id: b._id,
                                    label: `${b.bookingReference} — ${b.userId?.name || 'Member'}`,
                                  });
                                  setRejectReason('');
                                }}
                              />
                            </>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'inquiries' && (
        <div className="space-y-3">
          {inquiries.length === 0 ? (
            <div className="card-surface p-8 text-center text-sm text-slate-500">
              No inquiries received yet.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div key={inq._id} className="card-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{inq.subject}</p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {inq.userId?.name || 'Member'}
                      {inq.workspaceId?.name ? ` · ${inq.workspaceId.name}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={inq.status} />
                    <ActionIconButton
                      icon={MessageSquare}
                      variant="primary"
                      tooltip="Reply to inquiry"
                      ariaLabel={`Reply to inquiry ${inq.subject}`}
                      onClick={() => setReplyInquiry(inq)}
                    />
                  </div>
                </div>

                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300">{inq.message}</p>

                {(inq.replies || []).length > 0 && (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {inq.replies.length} repl{inq.replies.length === 1 ? 'y' : 'ies'} in thread
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'meetings' && (
        <div className="card-surface p-5">
          {meetings.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No meeting requests yet.</p>
          ) : (
            <ul className="divide-y dark:divide-slate-800">
              {meetings.map((m) => {
                const approving = busyKey === `meeting:${m._id}:approve`;
                const rejecting = busyKey === `meeting:${m._id}:reject`;
                return (
                  <li key={m._id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-sm">
                    <div>
                      <p className="font-semibold">
                        {m.userId?.name} · {m.workspaceId?.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {m.meetingDate} {m.startTime}–{m.endTime}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={m.status} />
                      {m.status === 'pending' && (
                        <>
                          <ActionIconButton
                            icon={CheckCircle2}
                            variant="approve"
                            loading={approving}
                            disabled={rejecting}
                            tooltip="Approve meeting"
                            ariaLabel={`Approve meeting with ${m.userId?.name || 'Member'}`}
                            onClick={async () => {
                              setBusyKey(`meeting:${m._id}:approve`);
                              setFeedback({ variant: '', message: '' });
                              try {
                                await meetingService.approve(m._id, {});
                                queryClient.invalidateQueries({ queryKey: ['owner-meetings'] });
                                setFeedback({ variant: 'success', message: 'Meeting request approved.' });
                              } catch (err) {
                                setFeedback({ variant: 'error', message: parseApiError(err) });
                              } finally {
                                setBusyKey('');
                              }
                            }}
                          />
                          <ActionIconButton
                            icon={XCircle}
                            variant="reject"
                            loading={rejecting}
                            disabled={approving}
                            tooltip="Reject meeting"
                            ariaLabel={`Reject meeting with ${m.userId?.name || 'Member'}`}
                            onClick={() => {
                              setRejectModal({
                                type: 'meeting',
                                id: m._id,
                                label: `${m.userId?.name || 'Member'} — ${m.meetingDate}`,
                              });
                              setRejectReason('');
                            }}
                          />
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {tab === 'workspaces' && filteredWorkspaces.length > 0 && (
        <Pagination
          page={safeWsPage}
          totalPages={wsTotalPages}
          total={filteredWorkspaces.length}
          limit={limit}
          onPageChange={setPage}
          className="mt-0 border-t-0 pt-0"
        />
      )}

      {activeServerMeta && (
        <Pagination
          page={activeServerMeta.page}
          totalPages={activeServerMeta.totalPages}
          total={activeServerMeta.total}
          limit={limit}
          onPageChange={setPage}
          className="mt-0 border-t-0 pt-0"
        />
      )}

      {tab === 'analytics' && (
        <AnalyticsPanel
          title="Bookings & Revenue Trend (INR)"
          subtitle={
            ownerProfile?.businessName
              ? `${ownerProfile.businessName}${ownerProfile.businessEmail ? ` · ${ownerProfile.businessEmail}` : ''}`
              : undefined
          }
          chartType="bar"
          analyticsData={analyticsData}
          isLoading={analyticsLoading}
          granularity={analyticsGranularity}
          onGranularityChange={setAnalyticsGranularity}
          fromDate={analyticsFrom}
          toDate={analyticsTo}
          onFromChange={setAnalyticsFrom}
          onToChange={setAnalyticsTo}
          onClearDates={() => {
            setAnalyticsFrom('');
            setAnalyticsTo('');
          }}
          onExportCsv={handleExportCsv}
        />
      )}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const reason = rejectReason.trim() || 'Requested slot unavailable';
              const key = `${rejectModal.type}:${rejectModal.id}:reject`;
              setBusyKey(key);
              setFeedback({ variant: '', message: '' });
              try {
                if (rejectModal.type === 'booking') {
                  await bookingService.reject(rejectModal.id, reason);
                  queryClient.invalidateQueries({ queryKey: ['owner-bookings'] });
                  queryClient.invalidateQueries({ queryKey: ['owner-dashboard'] });
                  setFeedback({ variant: 'success', message: 'Booking rejected and seats released.' });
                } else {
                  await meetingService.reject(rejectModal.id, reason);
                  queryClient.invalidateQueries({ queryKey: ['owner-meetings'] });
                  setFeedback({ variant: 'success', message: 'Meeting request rejected.' });
                }
                setRejectModal(null);
                setRejectReason('');
              } catch (err) {
                setFeedback({ variant: 'error', message: parseApiError(err) });
              } finally {
                setBusyKey('');
              }
            }}
            className="card-surface max-h-[92vh] w-full max-w-md space-y-4 overflow-y-auto p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Reject {rejectModal.type === 'booking' ? 'Booking Request' : 'Meeting Request'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {rejectModal.label}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRejectModal(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close modal"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="owner-reject-reason" className="block text-sm font-medium">
                Reason for rejection
              </label>
              <textarea
                id="owner-reject-reason"
                rows={3}
                placeholder="Explain why this request cannot be accepted…"
                className={inputClassName}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModal(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={Boolean(busyKey)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {busyKey && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Confirm Reject
              </button>
            </div>
          </form>
        </div>
      )}
      <InquiryReplyModal
        inquiry={replyInquiry}
        onClose={() => setReplyInquiry(null)}
        onReplied={(_updated, msg) => {
          queryClient.invalidateQueries({ queryKey: ['owner-inquiries'] });
          queryClient.invalidateQueries({ queryKey: ['owner-dashboard'] });
          setFeedback({ variant: 'success', message: msg });
        }}
      />
    </div>
  );
}
