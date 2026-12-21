import { Building2, Heart, MapPin, Maximize2, Star, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/format.js';

export default function WorkspaceCard({
  workspace,
  isFavorite = false,
  onToggleFavorite,
  isCompared = false,
  onToggleCompare,
  matchScore = null,
}) {
  const primaryImage =
    workspace.images?.find((img) => img.isPrimary)?.url || workspace.images?.[0]?.url;

  return (
    <article className="card-surface group flex flex-col overflow-hidden transition hover:shadow-md">
      <div className="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={workspace.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">
            <Building2 className="h-10 w-10" />
          </div>
        )}

        {matchScore !== null && (
          <span className="absolute left-3 top-3 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white shadow">
            {matchScore}% Match
          </span>
        )}

        {onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(workspace._id)}
            aria-label={isFavorite ? 'Remove favorite' : 'Save favorite'}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow transition hover:scale-105 dark:bg-slate-900/90 dark:text-slate-200"
          >
            <Heart
              className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`}
            />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-500">
              {String(workspace.workspaceType || '').replace('_', ' ')}
            </p>
            <Link
              to={`/workspaces/${workspace.slug || workspace._id}`}
              className="mt-0.5 line-clamp-1 text-base font-bold text-slate-900 hover:text-brand-600 dark:text-white"
            >
              {workspace.name}
            </Link>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
            {(workspace.ratingSummary?.average || 0).toFixed(1)}
          </span>
        </div>

        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          {workspace.address?.city}, {workspace.address?.state}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {workspace.seatingCapacity} seats
          </span>
          <span className="inline-flex items-center gap-1">
            <Maximize2 className="h-3.5 w-3.5" />
            {workspace.totalAreaSqFt} sq.ft.
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
          <div>
            <span className="text-base font-bold text-slate-900 dark:text-white">
              {formatCurrency(
                workspace.pricing?.hourlyRate ?? workspace.pricing?.dailyRate ?? workspace.pricing?.monthlyRate,
                workspace.pricing?.currency || 'INR'
              )}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              /{workspace.pricing?.hourlyRate != null ? 'hr' : workspace.pricing?.dailyRate != null ? 'day' : 'mo'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onToggleCompare && (
              <button
                type="button"
                onClick={() => onToggleCompare(workspace._id)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  isCompared
                    ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-brand-100'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-black dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                {isCompared ? 'Added' : 'Compare'}
              </button>
            )}
            <Link
              to={`/workspaces/${workspace.slug || workspace._id}`}
              className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700"
            >
              View
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
