import { useEffect, useMemo } from 'react';
import {
  Building2,
  Check,
  MapPin,
  Maximize2,
  Minus,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/format.js';

export default function WorkspaceCompareModal({ workspaces = [], onClose, onRemove, onClearAll }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const highlights = useMemo(() => {
    if (!workspaces.length) return {};
    const hourlyRates = workspaces
      .map((w) => w.pricing?.hourlyRate)
      .filter((v) => v != null && !Number.isNaN(v));
    const ratings = workspaces.map((w) => w.ratingSummary?.average || 0);
    const areas = workspaces.map((w) => w.totalAreaSqFt || 0);
    const seats = workspaces.map((w) => w.seatingCapacity || 0);

    return {
      minHourly: hourlyRates.length ? Math.min(...hourlyRates) : null,
      maxRating: Math.max(...ratings),
      maxArea: Math.max(...areas),
      maxSeats: Math.max(...seats),
    };
  }, [workspaces]);

  const allAmenities = useMemo(() => {
    const map = new Map();
    for (const w of workspaces) {
      for (const a of w.amenities || []) {
        if (a?._id && !map.has(a._id)) {
          map.set(a._id, a.name);
        }
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [workspaces]);

  if (!workspaces.length) return null;

  const colMinWidth = workspaces.length >= 4 ? 'min-w-[205px] sm:min-w-[230px]' : 'min-w-[220px] sm:min-w-[260px]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Workspace Comparison"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-2 backdrop-blur-sm sm:p-6"
    >
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-3xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:gap-4 sm:px-8 sm:py-5 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Workspace Comparison
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Comparing {workspaces.length} space{workspaces.length === 1 ? '' : 's'} side by side —
              pricing, capacity, area, ratings, and amenities.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {onClearAll && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-rose-500/15"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close comparison"
              className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Comparison Grid */}
        <div className="flex-1 overflow-auto px-4 py-4 sm:px-8 sm:py-8">
          <table className="w-full border-separate border-spacing-0 text-left text-sm">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 min-w-[116px] border-b border-slate-200 bg-white pb-5 pr-3 align-bottom text-[11px] font-semibold uppercase tracking-wider text-slate-500 sm:min-w-[180px] sm:pb-6 sm:pr-6 sm:text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                  Overview
                </th>
                {workspaces.map((w) => {
                  const cover =
                    w.images?.find((img) => img.isPrimary)?.url || w.images?.[0]?.url;
                  return (
                    <th
                      key={w._id}
                      className={`${colMinWidth} border-b border-l border-slate-200/80 px-5 pb-6 align-top font-normal dark:border-slate-800`}
                    >
                      <div className="relative mb-3.5 h-36 w-full overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
                        {cover ? (
                          <img
                            src={cover}
                            alt={w.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-slate-400">
                            <Building2 className="h-9 w-9" />
                          </div>
                        )}
                        {onRemove && workspaces.length > 2 && (
                          <button
                            type="button"
                            onClick={() => onRemove(w._id)}
                            aria-label={`Remove ${w.name} from comparison`}
                            className="absolute right-2.5 top-2.5 rounded-full bg-white/95 p-1.5 text-slate-600 shadow transition hover:bg-rose-600 hover:text-white dark:bg-slate-900/95 dark:text-slate-200"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-400">
                        {String(w.workspaceType || '').replace('_', ' ')}
                      </p>
                      <h3 className="mt-1 line-clamp-2 text-base font-bold text-slate-900 dark:text-white">
                        {w.name}
                      </h3>
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {w.address?.city}, {w.address?.state}
                      </p>

                      <Link
                        to={`/workspaces/${w.slug || w._id}`}
                        onClick={onClose}
                        className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
                      >
                        View Space
                      </Link>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {/* Hourly Rate */}
              <tr>
                <td className="sticky left-0 bg-white py-4 pr-6 font-medium text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                  Hourly Rate
                </td>
                {workspaces.map((w) => {
                  const isBest =
                    highlights.minHourly != null && w.pricing?.hourlyRate === highlights.minHourly;
                  return (
                    <td
                      key={w._id}
                      className="border-l border-slate-100 px-5 py-4 dark:border-slate-800/80"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-bold text-slate-900 dark:text-white">
                          {formatCurrency(w.pricing?.hourlyRate, w.pricing?.currency)}
                        </span>
                        {isBest && (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                            Best Value
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* Daily / Monthly Rate */}
              <tr>
                <td className="sticky left-0 bg-white py-4 pr-6 font-medium text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                  Daily / Monthly
                </td>
                {workspaces.map((w) => (
                  <td
                    key={w._id}
                    className="border-l border-slate-100 px-5 py-4 text-xs text-slate-600 dark:border-slate-800/80 dark:text-slate-300"
                  >
                    <p>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {formatCurrency(w.pricing?.dailyRate, w.pricing?.currency)}
                      </span>{' '}
                      / day
                    </p>
                    <p className="mt-1">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {w.pricing?.monthlyRate != null
                          ? formatCurrency(w.pricing.monthlyRate, w.pricing?.currency)
                          : '—'}
                      </span>{' '}
                      {w.pricing?.monthlyRate != null ? '/ month' : ''}
                    </p>
                  </td>
                ))}
              </tr>

              {/* Seating Capacity */}
              <tr>
                <td className="sticky left-0 bg-white py-4 pr-6 font-medium text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                  <span className="inline-flex items-center gap-2">
                    <Users className="h-4 w-4 text-brand-600" />
                    Seating Capacity
                  </span>
                </td>
                {workspaces.map((w) => {
                  const isMax = w.seatingCapacity === highlights.maxSeats && highlights.maxSeats > 0;
                  return (
                    <td
                      key={w._id}
                      className="border-l border-slate-100 px-5 py-4 dark:border-slate-800/80"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {w.seatingCapacity} seats
                        </span>
                        {isMax && (
                          <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                            Most Seats
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* Total Area */}
              <tr>
                <td className="sticky left-0 bg-white py-4 pr-6 font-medium text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                  <span className="inline-flex items-center gap-2">
                    <Maximize2 className="h-4 w-4 text-brand-600" />
                    Total Area
                  </span>
                </td>
                {workspaces.map((w) => {
                  const isMax = w.totalAreaSqFt === highlights.maxArea && highlights.maxArea > 0;
                  return (
                    <td
                      key={w._id}
                      className="border-l border-slate-100 px-5 py-4 dark:border-slate-800/80"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {w.totalAreaSqFt?.toLocaleString('en-IN')} sq. ft.
                        </span>
                        {isMax && (
                          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
                            Spacious
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* Rating */}
              <tr>
                <td className="sticky left-0 bg-white py-4 pr-6 font-medium text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                  <span className="inline-flex items-center gap-2">
                    <Star className="h-4 w-4 text-amber-500" />
                    Rating
                  </span>
                </td>
                {workspaces.map((w) => {
                  const avg = w.ratingSummary?.average || 0;
                  const count = w.ratingSummary?.count || 0;
                  const isTop = avg === highlights.maxRating && avg > 0;
                  return (
                    <td
                      key={w._id}
                      className="border-l border-slate-100 px-5 py-4 dark:border-slate-800/80"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                          {avg.toFixed(1)} ({count})
                        </span>
                        {isTop && (
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                            Top Rated
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* Environment Tags */}
              <tr>
                <td className="sticky left-0 bg-white py-4 pr-6 font-medium text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                  Atmosphere
                </td>
                {workspaces.map((w) => (
                  <td
                    key={w._id}
                    className="border-l border-slate-100 px-5 py-4 dark:border-slate-800/80"
                  >
                    <div className="flex flex-wrap gap-1.5">
                      {(w.environmentTags || []).length > 0 ? (
                        w.environmentTags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium capitalize text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {tag.replace('_', ' ')}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Street Address */}
              <tr>
                <td className="sticky left-0 bg-white py-4 pr-6 font-medium text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                  Address
                </td>
                {workspaces.map((w) => (
                  <td
                    key={w._id}
                    className="border-l border-slate-100 px-5 py-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800/80 dark:text-slate-300"
                  >
                    {w.address?.street}
                    {w.address?.landmark ? `, ${w.address.landmark}` : ''}
                  </td>
                ))}
              </tr>

              {/* Amenities Matrix Section Header */}
              {allAmenities.length > 0 && (
                <tr>
                  <td
                    colSpan={workspaces.length + 1}
                    className="bg-slate-50 px-0 py-3 pl-1 pt-5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:bg-slate-800/40 dark:text-slate-400"
                  >
                    Amenities Checklist ({allAmenities.length})
                  </td>
                </tr>
              )}

              {allAmenities.map((amenity) => (
                <tr key={amenity.id}>
                  <td className="sticky left-0 bg-white py-3 pr-6 text-xs font-medium text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                    {amenity.name}
                  </td>
                  {workspaces.map((w) => {
                    const has = (w.amenities || []).some((a) => a._id === amenity.id);
                    return (
                      <td
                        key={w._id}
                        className="border-l border-slate-100 px-5 py-3 dark:border-slate-800/80"
                      >
                        {has ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                            <Minus className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
