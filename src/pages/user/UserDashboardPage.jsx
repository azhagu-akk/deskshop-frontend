import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Clock3, Heart, MessageSquare, Star, Users, XCircle } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import WorkspaceCard from '../../components/cards/WorkspaceCard.jsx';
import ActionIconButton from '../../components/common/ActionIconButton.jsx';
import BackButton from '../../components/common/BackButton.jsx';
import CalendarIcon from '../../components/common/CalendarIcon.jsx';
import { AlertBanner, inputClassName } from '../../components/common/FormField.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import StarRating from '../../components/common/StarRating.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import { getSocket } from '../../hooks/useSocket.js';
import {
  bookingService,
  favoriteService,
  inquiryService,
  meetingService,
  reviewService,
} from '../../services/platformServices.js';
import { userService } from '../../services/userService.js';
import { formatCurrency, parseApiError } from '../../utils/format.js';

const STATUS_BADGE_STYLES = {
  pending:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
  confirmed:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  approved:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  completed:
    'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300',
  rejected:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
  cancelled:
    'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  open:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
  in_progress:
    'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300',
  responded:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  closed:
    'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

const STATUS_DOT_STYLES = {
  pending: 'bg-amber-500',
  confirmed: 'bg-emerald-500',
  approved: 'bg-emerald-500',
  completed: 'bg-sky-500',
  rejected: 'bg-rose-500',
  cancelled: 'bg-slate-400',
  open: 'bg-amber-500',
  in_progress: 'bg-sky-500',
  responded: 'bg-emerald-500',
  closed: 'bg-slate-400',
};

function StatusBadge({ status = '' }) {
  const cls =
    STATUS_BADGE_STYLES[status] ||
    'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';
  const dotCls = STATUS_DOT_STYLES[status] || 'bg-slate-400';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotCls}`} />
      {String(status).replace('_', ' ')}
    </span>
  );
}

export default function UserDashboardPage() {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [tab, setTab] = useState(
    ['bookings', 'favorites', 'inquiries', 'meetings'].includes(initialTab)
      ? initialTab
      : 'bookings'
  );
  const [bookingStatusFilter, setBookingStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const limit = 30;
  const [feedback, setFeedback] = useState({ variant: '', message: '' });
  const [reviewBooking, setReviewBooking] = useState(null);
  const [reviewDraft, setReviewDraft] = useState({ rating: 5, title: '', comment: '' });

  const { data: dashData } = useQuery({
    queryKey: ['user-dashboard'],
    queryFn: userService.getDashboard,
  });
  const stats = dashData?.data?.stats || {};

  const { data: bookingsData } = useQuery({
    queryKey: ['my-bookings', page, limit, bookingStatusFilter],
    queryFn: () =>
      bookingService.myBookings({
        page,
        limit,
        ...(bookingStatusFilter ? { status: bookingStatusFilter } : {}),
      }),
    enabled: tab === 'bookings',
  });
  const bookings = bookingsData?.data?.bookings || [];

  const { data: favData } = useQuery({
    queryKey: ['favorites', page, limit],
    queryFn: () => favoriteService.list({ page, limit }),
    enabled: tab === 'favorites',
  });
  const favorites = favData?.data?.favorites || [];

  const { data: inqData } = useQuery({
    queryKey: ['my-inquiries', page, limit],
    queryFn: () => inquiryService.myInquiries({ page, limit }),
    enabled: tab === 'inquiries',
  });
  const inquiries = inqData?.data?.inquiries || [];

  const { data: meetData } = useQuery({
    queryKey: ['my-meetings', page, limit],
    queryFn: () => meetingService.myMeetings({ page, limit }),
    enabled: tab === 'meetings',
  });
  const meetings = meetData?.data?.meetings || [];

  const activeMeta =
    tab === 'bookings'
      ? bookingsData?.meta
      : tab === 'favorites'
        ? favData?.meta
        : tab === 'inquiries'
          ? inqData?.meta
          : meetData?.meta;

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;
    const refresh = () => {
      queryClient.invalidateQueries({ queryKey: ['user-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['my-inquiries'] });
      queryClient.invalidateQueries({ queryKey: ['my-meetings'] });
    };
    socket.on('booking:approved', refresh);
    socket.on('booking:rejected', refresh);
    socket.on('booking:cancelled', refresh);
    socket.on('inquiry:responded', refresh);
    socket.on('meeting:updated', refresh);
    return () => {
      socket.off('booking:approved', refresh);
      socket.off('booking:rejected', refresh);
      socket.off('booking:cancelled', refresh);
      socket.off('inquiry:responded', refresh);
      socket.off('meeting:updated', refresh);
    };
  }, [queryClient]);

  const handleCancel = async (id) => {
    setFeedback({ variant: '', message: '' });
    try {
      await bookingService.cancel(id, 'Cancelled by member');
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['user-dashboard'] });
      setFeedback({ variant: 'success', message: 'Booking cancelled and seats released.' });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('bookingId', reviewBooking._id);
      fd.append('rating', String(reviewDraft.rating));
      fd.append('title', reviewDraft.title);
      fd.append('comment', reviewDraft.comment);
      await reviewService.create(fd);
      setReviewBooking(null);
      setReviewDraft({ rating: 5, title: '', comment: '' });
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
      setFeedback({ variant: 'success', message: 'Review published. Thank you!' });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <BackButton to="/" label="Back to Home" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Member Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Real-time bookings, saved spaces, inquiries, and meeting requests.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={CalendarIcon}
          label="Total Bookings"
          value={stats.totalBookings ?? 0}
          active={tab === 'bookings' && bookingStatusFilter === ''}
          onClick={() => {
            setTab('bookings');
            setBookingStatusFilter('');
            setPage(1);
          }}
        />
        <StatCard
          icon={Clock3}
          label="Pending"
          value={stats.pendingBookings ?? 0}
          tone="amber"
          active={tab === 'bookings' && bookingStatusFilter === 'pending'}
          onClick={() => {
            setTab('bookings');
            setBookingStatusFilter('pending');
            setPage(1);
          }}
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={stats.completedBookings ?? 0}
          tone="emerald"
          active={tab === 'bookings' && bookingStatusFilter === 'completed'}
          onClick={() => {
            setTab('bookings');
            setBookingStatusFilter('completed');
            setPage(1);
          }}
        />
        <StatCard
          icon={Heart}
          label="Saved Spaces"
          value={stats.favoritesCount ?? 0}
          tone="rose"
          active={tab === 'favorites'}
          onClick={() => {
            setTab('favorites');
            setPage(1);
          }}
        />
      </div>

      <AlertBanner variant={feedback.variant || 'info'}>{feedback.message}</AlertBanner>

      <div className="flex flex-wrap gap-2">
        {[
          ['bookings', 'Bookings'],
          ['favorites', 'Favorites'],
          ['inquiries', 'Inquiries'],
          ['meetings', 'Meetings'],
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
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 hover:text-black'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'bookings' && (
        <div className="card-surface space-y-4 overflow-x-auto p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            {[
              ['', 'All'],
              ['pending', 'Pending'],
              ['confirmed', 'Confirmed'],
              ['completed', 'Completed'],
              ['rejected', 'Rejected'],
              ['cancelled', 'Cancelled'],
            ].map(([value, label]) => (
              <button
                key={value || 'all'}
                type="button"
                onClick={() => {
                  setBookingStatusFilter(value);
                  setPage(1);
                }}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  bookingStatusFilter === value
                    ? 'border-brand-600 bg-brand-600 text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {bookings.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              {bookingStatusFilter
                ? `No ${bookingStatusFilter} bookings found.`
                : 'No bookings yet.'}
            </p>
          ) : (
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-4">Ref</th>
                  <th className="py-2 pr-4">Workspace</th>
                  <th className="py-2 pr-4">Schedule</th>
                  <th className="py-2 pr-4">Seats</th>
                  <th className="py-2 pr-4">Amount</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="py-3 pr-4 font-mono text-xs">{b.bookingReference}</td>
                    <td className="py-3 pr-4 font-medium">
                      {b.workspaceId?._id ? (
                        <Link
                          to={`/workspaces/${b.workspaceId.slug || b.workspaceId._id}`}
                          className="text-slate-900 transition hover:text-brand-600 hover:underline dark:text-white dark:hover:text-brand-400"
                        >
                          {b.workspaceId.name}
                        </Link>
                      ) : (
                        b.workspaceId?.name || '—'
                      )}
                    </td>
                    <td className="py-3 pr-4 text-xs">
                      {b.bookingDate} ({b.startTime}–{b.endTime})
                    </td>
                    <td className="py-3 pr-4">
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        <Users className="h-3 w-3 text-slate-400" />
                        {b.numberOfPersons ?? 1}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-semibold">
                      {formatCurrency(b.pricingSnapshot?.totalAmount, b.pricingSnapshot?.currency)}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {['pending', 'confirmed'].includes(b.status) && (
                          <ActionIconButton
                            icon={XCircle}
                            variant="reject"
                            tooltip="Cancel booking"
                            ariaLabel={`Cancel booking ${b.bookingReference}`}
                            onClick={() => handleCancel(b._id)}
                          />
                        )}
                        {b.status === 'completed' && !b.hasReview && (
                          <ActionIconButton
                            icon={Star}
                            variant="amber"
                            tooltip="Write a review"
                            ariaLabel={`Review ${b.workspaceId?.name || 'workspace'}`}
                            onClick={() => setReviewBooking(b)}
                          />
                        )}
                        {!['pending', 'confirmed'].includes(b.status) &&
                          !(b.status === 'completed' && !b.hasReview) && (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'favorites' && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.length === 0 ? (
            <p className="card-surface p-8 text-center text-sm text-slate-500 sm:col-span-2 lg:col-span-3">
              No saved workspaces yet.
            </p>
          ) : (
            favorites.map((f) => (
              <WorkspaceCard
                key={f._id}
                workspace={f.workspaceId}
                isFavorite
                onToggleFavorite={async (wsId) => {
                  await favoriteService.remove(wsId);
                  queryClient.invalidateQueries({ queryKey: ['favorites'] });
                  queryClient.invalidateQueries({ queryKey: ['user-dashboard'] });
                }}
              />
            ))
          )}
        </div>
      )}

      {tab === 'inquiries' && (
        <div className="space-y-3">
          {inquiries.length === 0 ? (
            <div className="card-surface p-8 text-center text-sm text-slate-500">
              No inquiries submitted yet.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div key={inq._id} className="card-surface p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-brand-600" />
                    <h3 className="font-semibold">{inq.subject}</h3>
                  </div>
                  <StatusBadge status={inq.status} />
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{inq.message}</p>
                {(inq.replies || []).length > 0 && (
                  <div className="mt-3 space-y-2 border-l-2 border-brand-200 pl-3 text-xs">
                    {inq.replies.map((rep) => (
                      <p key={rep._id}>
                        <strong className="capitalize">{rep.senderRole}:</strong> {rep.message}
                      </p>
                    ))}
                  </div>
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
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {meetings.map((m) => (
                <li key={m._id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <div>
                    <p className="font-semibold">{m.workspaceId?.name}</p>
                    <p className="text-xs text-slate-500">
                      {m.meetingDate} ({m.startTime}–{m.endTime}) · {m.meetingMode.replace('_', ' ')}
                    </p>
                  </div>
                  <StatusBadge status={m.status} />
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

      {reviewBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4">
          <form onSubmit={submitReview} className="card-surface max-h-[92vh] w-full max-w-md space-y-3 overflow-y-auto p-5 sm:p-6">
            <h2 className="text-lg font-bold">Review {reviewBooking.workspaceId?.name}</h2>
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Your Rating
              </p>
              <StarRating
                value={reviewDraft.rating}
                onChange={(rating) => setReviewDraft((r) => ({ ...r, rating }))}
              />
            </div>
            <input
              placeholder="Title (optional)"
              className={inputClassName}
              value={reviewDraft.title}
              onChange={(e) => setReviewDraft((r) => ({ ...r, title: e.target.value }))}
            />
            <textarea
              rows={3}
              required
              minLength={10}
              placeholder="Share your experience (min 10 chars)…"
              className={inputClassName}
              value={reviewDraft.comment}
              onChange={(e) => setReviewDraft((r) => ({ ...r, comment: e.target.value }))}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewBooking(null)}
                className="rounded-xl border px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
