import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
// import { Globe, Loader2, Plus, Tag, User } from 'lucide-react';

import {
  Ban,
  Building2,
  CheckCircle2,
  FileText,
  IndianRupee,
  Loader2,
  ShieldCheck,
  User,
  UserCheck,
  Users,
  X,
  XCircle,
  Plus
} from 'lucide-react';
import ActionIconButton from '../../components/common/ActionIconButton.jsx';
import AnalyticsPanel from '../../components/common/AnalyticsPanel.jsx';
import BackButton from '../../components/common/BackButton.jsx';
import { AlertBanner, inputClassName } from '../../components/common/FormField.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import WorkspaceOptionsManager from '../../components/common/WorkspaceOptionsManager.jsx';
import OwnerDocumentsModal from '../../components/modals/OwnerDocumentsModal.jsx';
import {
  adminService,
  amenityService,
  analyticsService,
} from '../../services/platformServices.js';
import { formatCurrency, parseApiError } from '../../utils/format.js';

const STATUS_BADGE_STYLES = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  suspended: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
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

export default function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('owners');
  const [page, setPage] = useState(1);
  const limit = 30;
  const [feedback, setFeedback] = useState({ variant: '', message: '' });
  const [busyKey, setBusyKey] = useState('');
  const [rejectModal, setRejectModal] = useState(null); // { type: 'owner'|'workspace', id, name }
  const [rejectReason, setRejectReason] = useState('');
  const [docsModalState, setDocsModalState] = useState(null); // { owner, tab }
  const [newAmenity, setNewAmenity] = useState({ name: '', category: 'facility', icon: 'CheckCircle2' });
  const [wsBusinessFilter, setWsBusinessFilter] = useState('');
  const [wsOwnerFilter, setWsOwnerFilter] = useState('');
  const [debouncedWsFilters, setDebouncedWsFilters] = useState({ business: '', owner: '' });
  const [userRoleFilter, setUserRoleFilter] = useState('');
  const [analyticsGranularity, setAnalyticsGranularity] = useState('day');
  const [analyticsFrom, setAnalyticsFrom] = useState('');
  const [analyticsTo, setAnalyticsTo] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedWsFilters({
        business: wsBusinessFilter.trim(),
        owner: wsOwnerFilter.trim(),
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [wsBusinessFilter, wsOwnerFilter]);

  const { data: dashData } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: adminService.dashboard,
  });
  const stats = dashData?.data?.stats || {};

  const { data: ownersData } = useQuery({
    queryKey: ['admin-owners', page, limit],
    queryFn: () => adminService.owners({ page, limit }),
    enabled: tab === 'owners',
  });
  const owners = ownersData?.data?.owners || [];

  const { data: ownerOptionsData } = useQuery({
    queryKey: ['admin-owner-options'],
    queryFn: () => adminService.owners({ page: 1, limit: 50 }),
    enabled: tab === 'workspaces',
  });
  const ownerOptions = useMemo(() => ownerOptionsData?.data?.owners || [], [ownerOptionsData]);
  const businessSuggestions = useMemo(
    () => [...new Set(ownerOptions.map((o) => o.businessName).filter(Boolean))],
    [ownerOptions]
  );
  const ownerNameSuggestions = useMemo(
    () => [...new Set(ownerOptions.map((o) => o.userId?.name).filter(Boolean))],
    [ownerOptions]
  );

  const { data: wsData, isFetching: wsFetching } = useQuery({
    queryKey: ['admin-workspaces', page, limit, debouncedWsFilters.business, debouncedWsFilters.owner],
    queryFn: () =>
      adminService.workspaces({
        page,
        limit,
        ...(debouncedWsFilters.business ? { business: debouncedWsFilters.business } : {}),
        ...(debouncedWsFilters.owner ? { owner: debouncedWsFilters.owner } : {}),
      }),
    enabled: tab === 'workspaces',
  });
  const workspaces = wsData?.data?.workspaces || [];

  const { data: usersData, isFetching: usersFetching } = useQuery({
    queryKey: ['admin-users', page, limit, userRoleFilter],
    queryFn: () =>
      adminService.users({
        page,
        limit,
        ...(userRoleFilter ? { role: userRoleFilter } : {}),
      }),
    enabled: tab === 'users',
  });
  const users = usersData?.data?.users || [];

  const { data: amenitiesData } = useQuery({
    queryKey: ['admin-amenities'],
    queryFn: () => amenityService.list({ activeOnly: false }),
    enabled: tab === 'amenities',
  });
  const amenities = amenitiesData?.data?.amenities || [];

  const { data: logsData } = useQuery({
    queryKey: ['admin-logs', page, limit],
    queryFn: () => adminService.auditLogs({ page, limit }),
    enabled: tab === 'audit',
  });
  const logs = logsData?.data?.logs || [];

  const activeMeta =
    tab === 'owners'
      ? ownersData?.meta
      : tab === 'workspaces'
        ? wsData?.meta
        : tab === 'users'
          ? usersData?.meta
          : tab === 'audit'
            ? logsData?.meta
            : null;

  const { data: analyticsData, isLoading: analyticsLoading } = useQuery({
    queryKey: ['admin-analytics', analyticsGranularity, analyticsFrom, analyticsTo],
    queryFn: () =>
      analyticsService.adminOverview({
        granularity: analyticsGranularity,
        ...(analyticsFrom ? { from: analyticsFrom } : {}),
        ...(analyticsTo ? { to: analyticsTo } : {}),
      }),
    enabled: tab === 'analytics',
  });

  const handleExport = async () => {
    setFeedback({ variant: '', message: '' });
    try {
      const res = await analyticsService.adminExportCsv({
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
      a.download = 'platform-report.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    }
  };

  const handleOwnerAction = async (ownerId, status, reason = '') => {
    const key = `owner:${ownerId}:${status}`;
    setBusyKey(key);
    setFeedback({ variant: '', message: '' });
    try {
      const res = await adminService.verifyOwner(ownerId, { status, reason });
      queryClient.invalidateQueries({ queryKey: ['admin-owners'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['admin-logs'] });
      setFeedback({ variant: 'success', message: res.message || `Owner marked ${status}.` });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    } finally {
      setBusyKey('');
    }
  };

  const handleWorkspaceAction = async (wsId, status, reason = '') => {
    const key = `workspace:${wsId}:${status}`;
    setBusyKey(key);
    setFeedback({ variant: '', message: '' });
    try {
      const res = await adminService.verifyWorkspace(wsId, { status, reason });
      queryClient.invalidateQueries({ queryKey: ['admin-workspaces'] });
      queryClient.invalidateQueries({ queryKey: ['admin-owners'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['admin-logs'] });
      setFeedback({ variant: 'success', message: res.message || `Workspace marked ${status}.` });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    } finally {
      setBusyKey('');
    }
  };

  const handleUserStatus = async (user) => {
    const next = user.accountStatus === 'active' ? 'suspended' : 'active';
    const key = `user:${user._id}`;
    setBusyKey(key);
    setFeedback({ variant: '', message: '' });
    try {
      const res = await adminService.setUserStatus(user._id, { accountStatus: next });
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-logs'] });
      setFeedback({ variant: 'success', message: res.message || `User account ${next}.` });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    } finally {
      setBusyKey('');
    }
  };

  const submitRejectModal = async (e) => {
    e.preventDefault();
    if (!rejectModal) return;
    const reason = rejectReason.trim() || (rejectModal.type === 'owner' ? 'Incomplete verification documents' : 'Needs clearer listing details');
    if (rejectModal.type === 'owner') {
      await handleOwnerAction(rejectModal.id, 'rejected', reason);
    } else {
      await handleWorkspaceAction(rejectModal.id, 'rejected', reason);
    }
    setRejectModal(null);
    setRejectReason('');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <BackButton to="/" label="Back to Home" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Control Center</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Verify owners and listings, manage global amenities, audit activity, and monitor revenue.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total Members" value={stats.totalUsers ?? 0} />
        <StatCard icon={Building2} label="Total Workspaces" value={stats.totalWorkspaces ?? 0} tone="sky" />
        <StatCard
          icon={ShieldCheck}
          label="Pending Verifications"
          value={stats.pendingVerifications ?? 0}
          tone="amber"
        />
        <StatCard
          icon={IndianRupee}
          label="Platform Revenue"
          value={formatCurrency(stats.platformRevenue ?? 0, 'INR')}
          tone="emerald"
        />
      </div>

      <AlertBanner variant={feedback.variant || 'info'}>{feedback.message}</AlertBanner>

      <div className="flex flex-wrap gap-2">
        {[
          ['owners', 'Owner Queue'],
          ['workspaces', 'Workspace Queue'],
          ['users', 'Users'],
          ['amenities', 'Amenities & Options'],
          ['analytics', 'Analytics'],
          ['audit', 'Audit Logs'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              setPage(1);
            }}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === id
                ? 'bg-brand-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'owners' && (
        <div className="card-surface overflow-x-auto p-5">
          {owners.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No owner profiles found.</p>
          ) : (
            <table className="w-full min-w-[660px] text-left text-sm">
              <thead className="border-b text-xs text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 pr-4">Business</th>
                  <th className="py-2.5 pr-4">Owner</th>
                  <th className="py-2.5 pr-4">Workspaces</th>
                  <th className="py-2.5 pr-4">Documents</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800">
                {owners.map((o) => {
                  const approving = busyKey === `owner:${o._id}:approved`;
                  const rejecting = busyKey === `owner:${o._id}:rejected`;
                  return (
                    <tr key={o._id}>
                      <td className="py-3.5 pr-4">
                        <button
                          type="button"
                          onClick={() => setDocsModalState({ owner: o, tab: 'overview' })}
                          title="View owner details & analytics"
                          className="text-left font-semibold text-slate-900 transition hover:text-brand-600 hover:underline dark:text-white dark:hover:text-brand-400"
                        >
                          {o.businessName}
                        </button>
                        {o.businessEmail && (
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {o.businessEmail}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-slate-600 dark:text-slate-400">
                        {o.userId?.name} <br></br>
                        {o.userId?.email}
                      </td>
                      <td className="py-3.5 pr-4">
                        {(() => {
                          const total = o.workspaceCount ?? 0;
                          const approved = o.approvedWorkspaceCount ?? 0;
                          const live = o.liveWorkspaceCount ?? 0;
                          const breakdown = `${total} total · ${approved} approved · ${live} live`;

                          if (total === 0) {
                            return (
                              <span
                                title="No workspaces created yet"
                                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium tabular-nums text-slate-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-400"
                              >
                                <Building2 className="h-3 w-3 opacity-70" />
                                0
                              </span>
                            );
                          }

                          return (
                            <div
                              title={breakdown}
                              className="inline-flex items-stretch overflow-hidden rounded-full border border-slate-200 bg-white text-xs font-semibold tabular-nums shadow-xs dark:border-slate-700 dark:bg-slate-900"
                            >
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-slate-700 dark:text-slate-200">
                                <Building2 className="h-3 w-3 text-slate-400 dark:text-slate-500" />
                                {total}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1.5 border-l px-2.5 py-0.5 ${
                                  live > 0
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                    : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-400'
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    live > 0
                                      ? 'bg-emerald-500 dark:bg-emerald-400'
                                      : 'bg-slate-400 dark:bg-slate-500'
                                  }`}
                                />
                                {live} live
                              </span>
                            </div>
                          );
                        })()}
                      </td>
                      <td className="py-3.5 pr-4">
                        <button
                          type="button"
                          onClick={() => setDocsModalState({ owner: o, tab: 'documents' })}
                          title="View submitted KYC documents"
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums transition ${
                            (o.documents?.length || 0) > 0
                              ? 'border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300 dark:hover:bg-sky-500/25'
                              : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-400 hover:text-black'
                          }`}
                        >
                          <FileText className="h-3 w-3" />
                          {o.documents?.length || 0} {(o.documents?.length || 0) === 1 ? 'doc' : 'docs'}
                        </button>
                      </td>
                      <td className="py-3.5 pr-4">
                        <StatusBadge status={o.verificationStatus} />
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <ActionIconButton
                            icon={CheckCircle2}
                            variant="approve"
                            loading={approving}
                            disabled={rejecting || o.verificationStatus === 'approved'}
                            tooltip={o.verificationStatus === 'approved' ? 'Already approved' : 'Approve owner'}
                            ariaLabel={`Approve ${o.businessName}`}
                            onClick={() => handleOwnerAction(o._id, 'approved')}
                          />
                          <ActionIconButton
                            icon={XCircle}
                            variant="reject"
                            loading={rejecting}
                            disabled={approving || o.verificationStatus === 'rejected'}
                            tooltip={o.verificationStatus === 'rejected' ? 'Already rejected' : 'Reject owner'}
                            ariaLabel={`Reject ${o.businessName}`}
                            onClick={() => {
                              setRejectModal({ type: 'owner', id: o._id, name: o.businessName });
                              setRejectReason('');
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

      {tab === 'workspaces' && (
        <div className="card-surface space-y-4 overflow-x-auto p-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full min-w-0 flex-1 sm:min-w-[200px] sm:max-w-xs">
              <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                list="admin-ws-business-options"
                value={wsBusinessFilter}
                onChange={(e) => {
                  setWsBusinessFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="Filter by business name..."
                className={`${inputClassName} pl-9 pr-8`}
              />
              {wsBusinessFilter && (
                <button
                  type="button"
                  aria-label="Clear business filter"
                  onClick={() => {
                    setWsBusinessFilter('');
                    setPage(1);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <datalist id="admin-ws-business-options">
                {businessSuggestions.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>

            <div className="relative w-full min-w-0 flex-1 sm:min-w-[200px] sm:max-w-xs">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                list="admin-ws-owner-options"
                value={wsOwnerFilter}
                onChange={(e) => {
                  setWsOwnerFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="Filter by owner name..."
                className={`${inputClassName} pl-9 pr-8`}
              />
              {wsOwnerFilter && (
                <button
                  type="button"
                  aria-label="Clear owner filter"
                  onClick={() => {
                    setWsOwnerFilter('');
                    setPage(1);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <datalist id="admin-ws-owner-options">
                {ownerNameSuggestions.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>

            {(wsBusinessFilter || wsOwnerFilter) && (
              <button
                type="button"
                onClick={() => {
                  setWsBusinessFilter('');
                  setWsOwnerFilter('');
                  setPage(1);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X className="h-3.5 w-3.5" />
                Clear filters
              </button>
            )}

            {wsFetching && (
              <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
            )}
          </div>

          {workspaces.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              {debouncedWsFilters.business || debouncedWsFilters.owner
                ? 'No workspaces match the selected owner or business filters.'
                : 'No workspace listings found.'}
            </p>
          ) : (
            <table className="w-full min-w-[660px] text-left text-sm">
              <thead className="border-b text-xs text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 pr-4">Workspace</th>
                  <th className="py-2.5 pr-4">Owner / Business</th>
                  <th className="py-2.5 pr-4">City</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800">
                {workspaces.map((w) => {
                  const approving = busyKey === `workspace:${w._id}:approved`;
                  const rejecting = busyKey === `workspace:${w._id}:rejected`;
                  return (
                    <tr key={w._id}>
                      <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-white">
                        {w.name}
                      </td>
                      <td className="py-3.5 pr-4">
                        <div className="flex flex-col">
                          <span
                            title={w.ownerProfileId?.businessEmail || undefined}
                            className="font-medium text-slate-800 dark:text-slate-200"
                          >
                            {w.ownerProfileId?.businessName || '—'}
                          </span>
                          <span
                            title={w.ownerId?.email || undefined}
                            className="text-xs text-slate-500 dark:text-slate-400"
                          >
                            {w.ownerId?.name || w.ownerId?.email || '—'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-slate-600 dark:text-slate-400">
                        {w.address?.city}
                      </td>
                      <td className="py-3.5 pr-4">
                        <StatusBadge status={w.verificationStatus} />
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <ActionIconButton
                            icon={CheckCircle2}
                            variant="approve"
                            loading={approving}
                            disabled={rejecting || w.verificationStatus === 'approved'}
                            tooltip={w.verificationStatus === 'approved' ? 'Already approved' : 'Approve workspace'}
                            ariaLabel={`Approve ${w.name}`}
                            onClick={() => handleWorkspaceAction(w._id, 'approved')}
                          />
                          <ActionIconButton
                            icon={XCircle}
                            variant="reject"
                            loading={rejecting}
                            disabled={approving || w.verificationStatus === 'rejected'}
                            tooltip={w.verificationStatus === 'rejected' ? 'Already rejected' : 'Reject workspace'}
                            ariaLabel={`Reject ${w.name}`}
                            onClick={() => {
                              setRejectModal({ type: 'workspace', id: w._id, name: w.name });
                              setRejectReason('');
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

      {tab === 'users' && (
        <div className="card-surface space-y-4 overflow-x-auto p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Role:
              </span>
              {[
                ['', 'All'],
                ['user', 'User'],
                ['owner', 'Owner'],
                ['admin', 'Admin'],
              ].map(([value, label]) => (
                <button
                  key={value || 'all'}
                  type="button"
                  onClick={() => {
                    setUserRoleFilter(value);
                    setPage(1);
                  }}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    userRoleFilter === value
                      ? 'border-brand-600 bg-brand-600 text-white shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {usersFetching && <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
          </div>

          {users.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              {userRoleFilter ? `No ${userRoleFilter} accounts found.` : 'No users found.'}
            </p>
          ) : (
          <table className="w-full min-w-[660px] text-left text-sm">
            <thead className="border-b text-xs text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-slate-800">
              {users.map((u) => {
                const isBusy = busyKey === `user:${u._id}`;
                const isActive = u.accountStatus === 'active';
                return (
                  <tr key={u._id}>
                    <td className="py-3.5 pr-4 font-medium text-slate-900 dark:text-white">
                      {u.name}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-slate-600 dark:text-slate-400">
                      {u.email}
                    </td>
                    <td className="py-3.5 pr-4 capitalize">{u.role}</td>
                    <td className="py-3.5 pr-4">
                      <StatusBadge status={u.accountStatus} />
                    </td>
                    <td className="py-3.5 text-right">
                      {u.role !== 'admin' && (
                        <ActionIconButton
                          icon={isActive ? Ban : UserCheck}
                          variant={isActive ? 'reject' : 'approve'}
                          loading={isBusy}
                          tooltip={isActive ? 'Suspend user' : 'Activate user'}
                          ariaLabel={isActive ? `Suspend ${u.name}` : `Activate ${u.name}`}
                          onClick={() => handleUserStatus(u)}
                        />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          )}
        </div>
      )}

      {tab === 'amenities' && (
        <div className="space-y-6">
          <div className="card-surface space-y-4 p-5 sm:p-6">
            <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Amenities</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Create global amenities and click any pill to activate or deactivate it.
              </p>
            </div>
            <form
              className="flex flex-col gap-2 sm:flex-row"
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await amenityService.create(newAmenity);
                  setNewAmenity({ name: '', category: 'facility', icon: 'CheckCircle2' });
                  queryClient.invalidateQueries({ queryKey: ['admin-amenities'] });
                  setFeedback({ variant: 'success', message: 'Amenity created.' });
                } catch (err) {
                  setFeedback({ variant: 'error', message: parseApiError(err) });
                }
              }}
            >
              <input
                required
                placeholder="New amenity name"
                className={`${inputClassName} w-full sm:max-w-xs`}
                value={newAmenity.name}
                onChange={(e) => setNewAmenity((a) => ({ ...a, name: e.target.value }))}
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60 "
              >
                            <Plus className="h-3.5 w-3.5" />

                Add Amenity
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {amenities.map((a) => (
                <button
                  key={a._id}
                  type="button"
                  onClick={async () => {
                    await amenityService.toggle(a._id, !a.isActive);
                    queryClient.invalidateQueries({ queryKey: ['admin-amenities'] });
                  }}
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    a.isActive
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'border-slate-300 text-slate-400 line-through'
                  }`}
                >
                  {a.name}
                </button>
              ))}
            </div>
          </div>

          <WorkspaceOptionsManager mode="admin" />
        </div>
      )}

      {tab === 'analytics' && (
        <AnalyticsPanel
          title="Platform Revenue Trend (INR)"
          chartType="line"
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
          onExportCsv={handleExport}
        />
      )}

      {tab === 'audit' && (
        <div className="card-surface overflow-x-auto p-5">
          {logs.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No audit entries yet.</p>
          ) : (
            <ul className="divide-y text-xs dark:divide-slate-800">
              {logs.map((l) => (
                <li key={l._id} className="flex flex-wrap justify-between gap-2 py-2.5">
                  <span>
                    <strong className="font-mono">{l.action}</strong> on {l.targetType} by{' '}
                    {l.actorId?.email || l.actorRole}
                  </span>
                  <span className="text-slate-400">{new Date(l.createdAt).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {activeMeta && (
        <Pagination
          page={activeMeta.page}
          totalPages={activeMeta.totalPages}
          total={activeMeta.total}
          limit={limit}
          onPageChange={setPage}
          className="mt-0 border-t-0 pt-0"
        />
      )}

      {/* Rejection Reason Modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4">
          <form onSubmit={submitRejectModal} className="card-surface max-h-[92vh] w-full max-w-md space-y-4 overflow-y-auto p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Reject {rejectModal.type === 'owner' ? 'Owner Registration' : 'Workspace Listing'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {rejectModal.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRejectModal(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                aria-label="Close modal"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reject-reason"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Reason for rejection
              </label>
              <textarea
                id="reject-reason"
                rows={3}
                placeholder="Explain what needs to be corrected before resubmission…"
                className={inputClassName}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModal(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={Boolean(busyKey)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
              >
                {busyKey && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Confirm Reject
              </button>
            </div>
          </form>
        </div>
      )}

      <OwnerDocumentsModal
        owner={docsModalState?.owner || null}
        initialTab={docsModalState?.tab || 'overview'}
        onClose={() => setDocsModalState(null)}
      />
    </div>
  );
}
