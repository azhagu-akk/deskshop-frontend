import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Loader2,
  MapPin,
  Maximize2,
  MessageSquare,
  RefreshCw,
  Star,
  Users,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import BackButton from '../../components/common/BackButton.jsx';
import CalendarIcon from '../../components/common/CalendarIcon.jsx';
import DateInput from '../../components/common/DateInput.jsx';
import { AlertBanner, FormField, inputClassName } from '../../components/common/FormField.jsx';
import TimeInput from '../../components/common/TimeInput.jsx';
import WorkspaceGallery from '../../components/common/WorkspaceGallery.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { getSocket } from '../../hooks/useSocket.js';
import {
  availabilityService,
  bookingService,
  inquiryService,
  meetingService,
  reviewService,
  workspaceService,
} from '../../services/platformServices.js';
import { formatCurrency, parseApiError } from '../../utils/format.js';

const getLocalToday = (now = new Date()) => {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const timeToMinutes = (hhmm = '00:00') => {
  const [h, m] = String(hhmm).split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
};

const isSlotEnded = (slotDate, slotEnd, currentNow) => {
  if (!slotDate || !slotEnd) return false;
  const todayStr = getLocalToday(currentNow);
  if (slotDate < todayStr) return true;
  if (slotDate > todayStr) return false;
  const currentMinutes = currentNow.getHours() * 60 + currentNow.getMinutes();
  return timeToMinutes(slotEnd) <= currentMinutes;
};

export default function WorkspaceDetailsPage() {
  const { idOrSlug } = useParams();
  const { isAuthenticated, user } = useAuth();
  const socketConnected = useSelector((state) => state.ui.socketConnected);
  const queryClient = useQueryClient();

  const [now, setNow] = useState(() => new Date());
  const today = getLocalToday(now);
  const [date, setDate] = useState(() => getLocalToday(new Date()));

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('12:00');
  const [persons, setPersons] = useState(1);
  const [notes, setNotes] = useState('');
  const [quote, setQuote] = useState(null);
  const [actionTab, setActionTab] = useState('book');
  const [inquiryForm, setInquiryForm] = useState({ subject: '', message: '' });
  const [meetingForm, setMeetingForm] = useState({
    meetingDate: today,
    startTime: '11:00',
    endTime: '12:00',
    meetingMode: 'in_person',
    quietEnvironment: false,
    collaborativeEnvironment: false,
    networkingOpportunities: false,
    privateWorkingArea: false,
    teamCollaborationFacilities: false,
    notes: '',
  });
  const [feedback, setFeedback] = useState({ variant: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const { data: wsData, isLoading } = useQuery({
    queryKey: ['workspace-detail', idOrSlug],
    queryFn: () => workspaceService.detail(idOrSlug),
  });
  const workspace = wsData?.data?.workspace;

  const {
    data: availData,
    isLoading: availLoading,
    isFetching: availFetching,
    isError: availError,
    error: availErr,
    refetch: refetchAvail,
  } = useQuery({
    queryKey: ['availability', workspace?._id, date],
    queryFn: () => availabilityService.getForDate(workspace._id, date),
    enabled: Boolean(workspace?._id && date),
    staleTime: 10000,
    refetchOnMount: 'always',
  });
  const slots = availData?.data?.slots || [];

  const { data: reviewData } = useQuery({
    queryKey: ['reviews', workspace?._id],
    queryFn: () => reviewService.forWorkspace(workspace._id),
    enabled: Boolean(workspace?._id),
  });
  const reviews = reviewData?.data?.reviews || [];

  // Join real-time workspace room for live seat updates (re-join after reconnect)
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !workspace?._id) return undefined;

    const joinRoom = () => socket.emit('workspace:join', { workspaceId: workspace._id });
    if (socket.connected) joinRoom();
    socket.on('connect', joinRoom);

    const onAvailUpdate = (payload) => {
      if (payload.workspaceId === workspace._id && (!date || payload.date === date)) {
        queryClient.invalidateQueries({ queryKey: ['availability', workspace._id, date] });
      }
    };
    socket.on('workspace:availability:update', onAvailUpdate);

    return () => {
      socket.emit('workspace:leave', { workspaceId: workspace._id });
      socket.off('connect', joinRoom);
      socket.off('workspace:availability:update', onAvailUpdate);
    };
  }, [workspace?._id, date, queryClient]);

  const selectedRangeEnded = isSlotEnded(date, endTime, now);

  const handleCheckQuote = async () => {
    setFeedback({ variant: '', message: '' });
    setQuote(null);
    if (isSlotEnded(date, endTime, new Date())) {
      setFeedback({
        variant: 'error',
        message: 'Selected time slot has already ended. Please choose an upcoming time.',
      });
      return;
    }
    try {
      const res = await availabilityService.check(workspace._id, {
        date,
        startTime,
        endTime,
        numberOfPersons: Number(persons),
      });
      if (!res.data.available) {
        setFeedback({ variant: 'error', message: res.data.reason });
      } else {
        setQuote(res.data.quote);
      }
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    }
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setFeedback({ variant: '', message: '' });
    if (isSlotEnded(date, endTime, new Date())) {
      setFeedback({
        variant: 'error',
        message: 'Selected time slot has already ended. Please choose an upcoming time.',
      });
      return;
    }
    setSubmitting(true);
    try {
      const res = await bookingService.create({
        workspaceId: workspace._id,
        bookingDate: date,
        startTime,
        endTime,
        numberOfPersons: Number(persons),
        notes,
      });
      setFeedback({
        variant: 'success',
        message: `Booking ${res.data.booking.bookingReference} submitted (${res.data.booking.status}).`,
      });
      setNotes('');
      setQuote(null);
      queryClient.invalidateQueries({ queryKey: ['availability', workspace._id, date] });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleInquiry = async (e) => {
    e.preventDefault();
    setFeedback({ variant: '', message: '' });
    setSubmitting(true);
    try {
      await inquiryService.create({ workspaceId: workspace._id, ...inquiryForm });
      setInquiryForm({ subject: '', message: '' });
      setFeedback({ variant: 'success', message: 'Inquiry sent to workspace owner.' });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleMeeting = async (e) => {
    e.preventDefault();
    setFeedback({ variant: '', message: '' });
    setSubmitting(true);
    try {
      await meetingService.create({
        workspaceId: workspace._id,
        meetingDate: meetingForm.meetingDate,
        startTime: meetingForm.startTime,
        endTime: meetingForm.endTime,
        meetingMode: meetingForm.meetingMode,
        expectations: {
          quietEnvironment: meetingForm.quietEnvironment,
          collaborativeEnvironment: meetingForm.collaborativeEnvironment,
          networkingOpportunities: meetingForm.networkingOpportunities,
          privateWorkingArea: meetingForm.privateWorkingArea,
          teamCollaborationFacilities: meetingForm.teamCollaborationFacilities,
        },
        notes: meetingForm.notes,
      });
      setFeedback({ variant: 'success', message: 'Meeting request submitted.' });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-slate-600">
        Workspace not found or not published yet.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <BackButton fallback="/discover" label="Back to Workspaces" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card-surface overflow-hidden">
            <WorkspaceGallery images={workspace.images} workspaceName={workspace.name} />

            <div className="p-4 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                    {String(workspace.workspaceType || '').replace('_', ' ')}
                  </span>
                  <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                    {workspace.name}
                  </h1>
                  <p className="mt-1 flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                    <MapPin className="h-4 w-4" />
                    {workspace.address?.street}, {workspace.address?.city}, {workspace.address?.state}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-3 py-1 text-sm font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  {(workspace.ratingSummary?.average || 0).toFixed(1)} ({workspace.ratingSummary?.count || 0})
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-700 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-brand-600" />
                  {workspace.seatingCapacity} total seats
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Maximize2 className="h-4 w-4 text-brand-600" />
                  {workspace.totalAreaSqFt} sq.ft.
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {formatCurrency(workspace.pricing?.hourlyRate, workspace.pricing?.currency)}/hr
                  {workspace.pricing?.dailyRate
                    ? ` · ${formatCurrency(workspace.pricing.dailyRate, workspace.pricing.currency)}/day`
                    : ''}
                </span>
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {workspace.description}
              </p>

              {(workspace.amenities || []).length > 0 && (
                <div className="mt-5">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Amenities</h2>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {workspace.amenities.map((a) => (
                      <span
                        key={a._id}
                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {a.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Live Availability Grid */}
          <div className="card-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    socketConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
                  }`}
                />
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Live Seat Availability
                </h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {socketConnected ? 'Live Sync' : 'Manual Sync'}
                </span>
              </div>

              <div className="flex w-full items-center gap-2 sm:w-auto">
                <button
                  type="button"
                  onClick={() => refetchAvail()}
                  disabled={!date || availFetching}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  title="Refresh live seats"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${availFetching ? 'animate-spin' : ''}`} />
                </button>
                <DateInput
                  value={date}
                  min={today}
                  onChange={(e) => setDate(e.target.value)}
                  iconClassName="h-3.5 w-3.5"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>

            {availError && (
              <AlertBanner variant="error" className="mt-4">
                {parseApiError(availErr, 'Unable to load live seat availability.')}
              </AlertBanner>
            )}

            {!date ? (
              <p className="mt-4 text-sm text-slate-500">Select a date to view live seat availability.</p>
            ) : availLoading ? (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
                <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
                Loading live seat slots…
              </div>
            ) : slots.length === 0 ? (
              <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                Workspace is closed on <strong>{date}</strong>. Pick another operating day
                (typically Monday–Saturday).
              </p>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                  {slots.map((slot) => {
                    const isEnded = Boolean(slot.isEnded) || isSlotEnded(date, slot.slotEnd, now);
                    const isUnavailable = slot.isBlocked || isEnded || slot.availableSeats === 0;
                    const isSelected =
                      !isEnded &&
                      !slot.isBlocked &&
                      slot.slotStart >= startTime &&
                      slot.slotEnd <= endTime;
                    const tone = isEnded
                      ? 'border-dashed border-slate-300 bg-slate-100 text-slate-400 cursor-not-allowed opacity-75 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-500'
                      : slot.isBlocked
                        ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed dark:border-slate-800 dark:bg-slate-800'
                        : slot.availableSeats === 0
                          ? 'border-rose-200 bg-rose-50 text-rose-700 cursor-not-allowed dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300'
                          : slot.availableSeats <= Math.ceil(slot.totalSeats * 0.25)
                            ? 'border-amber-200 bg-amber-50 text-amber-800 hover:border-amber-400 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-400 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300';
                    return (
                      <button
                        key={slot.slotStart}
                        type="button"
                        disabled={isUnavailable}
                        title={
                          isEnded
                            ? 'This time slot has ended'
                            : slot.isBlocked
                              ? slot.blockReason || 'Blocked by owner'
                              : slot.availableSeats === 0
                                ? 'All seats reserved'
                                : 'Click to select this time slot'
                        }
                        onClick={() => {
                          if (isSlotEnded(date, slot.slotEnd, new Date())) {
                            setNow(new Date());
                            return;
                          }
                          setActionTab('book');
                          setStartTime(slot.slotStart);
                          setEndTime(slot.slotEnd);
                          setQuote(null);
                        }}
                        className={`rounded-xl border p-2.5 text-center transition ${tone} ${
                          isSelected ? 'ring-2 ring-brand-500 ring-offset-1 dark:ring-offset-slate-900' : ''
                        }`}
                      >
                        <p className={`text-xs font-bold ${isEnded ? 'line-through' : ''}`}>
                          {slot.slotStart}–{slot.slotEnd}
                        </p>
                        <p className="mt-0.5 text-[11px]">
                          {isEnded
                            ? 'Ended'
                            : slot.isBlocked
                              ? 'Blocked'
                              : slot.availableSeats === 0
                                ? 'Full'
                                : `${slot.availableSeats}/${slot.totalSeats} free`}
                        </p>
                        {slot.reservedSeats > 0 && !slot.isBlocked && !isEnded && (
                          <p className="mt-0.5 text-[10px] opacity-80">
                            {slot.reservedSeats} reserved
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    Available
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                    Limited
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                    Full
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                    Blocked
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full border border-dashed border-slate-400 bg-slate-200 dark:bg-slate-700" />
                    Ended
                  </span>
                  <span className="ml-auto hidden sm:inline">Click any free slot to select time</span>
                </div>
              </>
            )}
          </div>

          {/* Reviews */}
          <div className="card-surface p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Member Reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No reviews yet for this workspace.</p>
            ) : (
              <ul className="mt-4 space-y-4">
                {reviews.map((r) => (
                  <li key={r._id} className="border-b border-slate-100 pb-4 last:border-0 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {r.userId?.name || 'Member'}
                      </p>
                      <span className="text-xs font-bold text-amber-600">{r.rating} ★</span>
                    </div>
                    {r.title && <p className="mt-1 text-sm font-medium">{r.title}</p>}
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{r.comment}</p>
                    {r.ownerReply?.message && (
                      <div className="mt-2 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        <strong>Owner reply:</strong> {r.ownerReply.message}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Sticky Booking / Inquiry / Meeting Sidebar */}
        <aside className="card-surface h-fit p-5 lg:sticky lg:top-20">
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {[
              { id: 'book', label: 'Book', icon: CalendarIcon },
              { id: 'inquire', label: 'Inquire', icon: MessageSquare },
              { id: 'meeting', label: 'Meet', icon: Users },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActionTab(id);
                  setFeedback({ variant: '', message: '' });
                }}
                className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold ${
                  actionTab === id
                    ? 'bg-white text-brand-600 shadow dark:bg-slate-900'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          <AlertBanner variant={feedback.variant || 'info'} className="mt-4">
            {feedback.message}
          </AlertBanner>

          {!isAuthenticated || user?.role !== 'user' ? (
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              Sign in with a Member (<strong>user</strong>) account to submit booking requests,
              inquiries, or meeting requests.
            </p>
          ) : actionTab === 'book' ? (
            <form onSubmit={handleBook} className="mt-4 space-y-3">
              <FormField label="Date" htmlFor="bk-date">
                <DateInput
                  id="bk-date"
                  min={today}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </FormField>
              <div className="grid grid-cols-2 gap-2">
                <FormField label="Start" htmlFor="bk-start">
                  <TimeInput
                    id="bk-start"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                  />
                </FormField>
                <FormField label="End" htmlFor="bk-end">
                  <TimeInput
                    id="bk-end"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                  />
                </FormField>
              </div>
              <FormField label="Seats / Persons" htmlFor="bk-persons">
                <input
                  id="bk-persons"
                  type="number"
                  min={1}
                  max={workspace.seatingCapacity}
                  value={persons}
                  onChange={(e) => setPersons(e.target.value)}
                  className={inputClassName}
                  required
                />
              </FormField>
              <FormField label="Notes (optional)" htmlFor="bk-notes">
                <textarea
                  id="bk-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={inputClassName}
                />
              </FormField>

              {selectedRangeEnded && (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                  Selected time has ended for this date. Pick an upcoming slot to book.
                </p>
              )}

              <button
                type="button"
                disabled={selectedRangeEnded}
                onClick={handleCheckQuote}
                className="w-full rounded-xl border border-brand-600 py-2 text-xs font-semibold text-brand-600 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-brand-500/10"
              >
                Check Availability &amp; Price
              </button>

              {quote && (
                <div className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatCurrency(quote.subtotal, quote.currency)}</span>
                  </div>
                  <div className="mt-1 flex justify-between">
                    <span>Tax ({quote.taxPercent}%)</span>
                    <span>{formatCurrency(quote.taxAmount, quote.currency)}</span>
                  </div>
                  <div className="mt-1.5 flex justify-between border-t border-slate-200 pt-1.5 font-bold dark:border-slate-700">
                    <span>Total</span>
                    <span>{formatCurrency(quote.totalAmount, quote.currency)}</span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || selectedRangeEnded}
                className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Submitting…' : 'Request Booking'}
              </button>
            </form>
          ) : actionTab === 'inquire' ? (
            <form onSubmit={handleInquiry} className="mt-4 space-y-3">
              <input
                placeholder="Subject"
                required
                className={inputClassName}
                value={inquiryForm.subject}
                onChange={(e) => setInquiryForm((f) => ({ ...f, subject: e.target.value }))}
              />
              <textarea
                rows={4}
                required
                placeholder="Ask about facilities, custom pricing, or team seating…"
                className={inputClassName}
                value={inquiryForm.message}
                onChange={(e) => setInquiryForm((f) => ({ ...f, message: e.target.value }))}
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                Send Inquiry
              </button>
            </form>
          ) : (
            <form onSubmit={handleMeeting} className="mt-4 space-y-3">
              <DateInput
                min={today}
                value={meetingForm.meetingDate}
                onChange={(e) => setMeetingForm((m) => ({ ...m, meetingDate: e.target.value }))}
              />
              <div className="grid grid-cols-2 gap-2">
                <TimeInput
                  value={meetingForm.startTime}
                  onChange={(e) => setMeetingForm((m) => ({ ...m, startTime: e.target.value }))}
                />
                <TimeInput
                  value={meetingForm.endTime}
                  onChange={(e) => setMeetingForm((m) => ({ ...m, endTime: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Workspace Expectations
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    ['quietEnvironment', 'Quiet environment'],
                    ['collaborativeEnvironment', 'Collaborative'],
                    ['networkingOpportunities', 'Networking'],
                    ['privateWorkingArea', 'Private area'],
                    ['teamCollaborationFacilities', 'Team facilities'],
                  ].map(([key, label]) => {
                    const active = Boolean(meetingForm[key]);
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setMeetingForm((m) => ({ ...m, [key]: !m[key] }))}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                          active
                            ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-xs dark:border-brand-500 dark:bg-brand-500/20 dark:text-brand-200'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        {active && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                Request Meeting
              </button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
