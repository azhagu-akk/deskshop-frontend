import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Search, SlidersHorizontal } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import WorkspaceCard from '../../components/cards/WorkspaceCard.jsx';
import BackButton from '../../components/common/BackButton.jsx';
import CustomSelect from '../../components/common/CustomSelect.jsx';
import DateInput from '../../components/common/DateInput.jsx';
import { AlertBanner, FormField, inputClassName } from '../../components/common/FormField.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import TimeInput from '../../components/common/TimeInput.jsx';
import WorkspaceCompareModal from '../../components/modals/WorkspaceCompareModal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useWorkspaceOptions } from '../../hooks/useWorkspaceOptions.js';
import {
  amenityService,
  favoriteService,
  recommendationService,
  searchService,
  workspaceService,
} from '../../services/platformServices.js';
import { parseApiError } from '../../utils/format.js';

const initialFilters = {
  q: '',
  city: '',
  persons: '',
  minArea: '',
  maxPrice: '',
  workspaceType: '',
  minRating: '',
  date: '',
  startTime: '',
  endTime: '',
  amenities: [],
  sort: 'newest',
  page: 1,
  limit: 30,
};

export default function DiscoveryPage() {
  const { isAuthenticated, user } = useAuth();
  const { workspaceTypes } = useWorkspaceOptions();
  const queryClient = useQueryClient();
  const [searchParamsUrl] = useSearchParams();
  const [tab, setTab] = useState('search');
  const [filters, setFilters] = useState(() => ({
    ...initialFilters,
    q: searchParamsUrl.get('q') || '',
    city: searchParamsUrl.get('city') || '',
    persons: searchParamsUrl.get('persons') || '',
    workspaceType: searchParamsUrl.get('workspaceType') || '',
  }));
  const [compareIds, setCompareIds] = useState([]);
  const [compareData, setCompareData] = useState(null);
  const [matchInput, setMatchInput] = useState({
    teamSize: 4,
    requiredAreaSqFt: 300,
    maxBudget: 1500,
    preferredCity: '',
    workspaceType: '',
    requiredAmenities: [],
  });
  const [matchResult, setMatchResult] = useState(null);
  const [matchLoading, setMatchLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { data: amenityData } = useQuery({
    queryKey: ['amenities'],
    queryFn: () => amenityService.list({ activeOnly: true }),
  });
  const amenitiesList = amenityData?.data?.amenities || [];

  const { data: favIdsData } = useQuery({
    queryKey: ['favorite-ids'],
    queryFn: favoriteService.ids,
    enabled: isAuthenticated && user?.role === 'user',
  });
  const favoriteSet = new Set((favIdsData?.data?.ids || []).map(String));

  const searchParams = {
    ...filters,
    amenities: filters.amenities.length ? filters.amenities.join(',') : undefined,
    limit: filters.limit,
  };
  Object.keys(searchParams).forEach((k) => {
    if (searchParams[k] === '' || searchParams[k] === undefined) delete searchParams[k];
  });

  const { data: searchData, isLoading } = useQuery({
    queryKey: ['search-workspaces', searchParams],
    queryFn: () => searchService.workspaces(searchParams),
  });

  const workspaces = searchData?.data?.workspaces || [];
  const meta = searchData?.meta;

  const toggleAmenity = (id) => {
    setFilters((prev) => ({
      ...prev,
      page: 1,
      amenities: prev.amenities.includes(id)
        ? prev.amenities.filter((x) => x !== id)
        : [...prev.amenities, id],
    }));
  };

  const handleFavorite = async (workspaceId) => {
    if (!isAuthenticated || user?.role !== 'user') return;
    if (favoriteSet.has(workspaceId)) {
      await favoriteService.remove(workspaceId);
    } else {
      await favoriteService.add(workspaceId);
    }
    queryClient.invalidateQueries({ queryKey: ['favorite-ids'] });
    queryClient.invalidateQueries({ queryKey: ['favorites'] });
  };

  const toggleCompare = (workspaceId) => {
    setCompareIds((prev) => {
      if (prev.includes(workspaceId)) return prev.filter((id) => id !== workspaceId);
      if (prev.length >= 4) return prev;
      return [...prev, workspaceId];
    });
  };

  const runCompare = async () => {
    setErrorMsg('');
    try {
      const res = await workspaceService.compare(compareIds);
      setCompareData(res.data.workspaces);
    } catch (err) {
      setErrorMsg(parseApiError(err));
    }
  };

  const runMatching = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setMatchLoading(true);
    try {
      const res = await recommendationService.match({
        teamSize: Number(matchInput.teamSize) || 1,
        requiredAreaSqFt: Number(matchInput.requiredAreaSqFt) || 0,
        maxBudget: Number(matchInput.maxBudget) || 0,
        preferredCity: matchInput.preferredCity,
        workspaceType: matchInput.workspaceType || undefined,
        requiredAmenities: matchInput.requiredAmenities,
      });
      setMatchResult(res.data);
    } catch (err) {
      setErrorMsg(parseApiError(err));
    } finally {
      setMatchLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <BackButton to="/" label="Back to Home" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Discover Co-Working Spaces
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Filter verified listings with live availability or run our rule-based weighted matcher.
          </p>
        </div>

        <div className="flex w-full rounded-xl border border-slate-200 bg-white p-1 sm:w-auto dark:border-slate-700 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setTab('search')}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold sm:flex-none ${
              tab === 'search' ? 'bg-brand-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            Smart Search
          </button>
          <button
            type="button"
            onClick={() => setTab('match')}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold sm:flex-none ${
              tab === 'match' ? 'bg-brand-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Match Finder
          </button>
        </div>
      </div>

      <AlertBanner variant="error" className="mt-4">
        {errorMsg}
      </AlertBanner>

      {tab === 'search' ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-4">
          <aside className="card-surface h-fit space-y-4 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Filters</h2>
              <button
                type="button"
                onClick={() => setFilters(initialFilters)}
                className="text-xs font-semibold text-brand-600 hover:underline"
              >
                Clear all
              </button>
            </div>

            <input
              placeholder="Search name or street…"
              className={inputClassName}
              value={filters.q}
              onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value, page: 1 }))}
            />
            <input
              placeholder="City (e.g. Bengaluru)"
              className={inputClassName}
              value={filters.city}
              onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value, page: 1 }))}
            />

            <CustomSelect
              value={filters.workspaceType}
              onChange={(nextVal) =>
                setFilters((f) => ({ ...f, workspaceType: nextVal, page: 1 }))
              }
              ariaLabel="Workspace type"
              options={[
                { value: '', label: 'All workspace types' },
                ...workspaceTypes.map((t) => ({ value: t.value, label: t.label })),
              ]}
            />

            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={1}
                placeholder="Min seats"
                className={inputClassName}
                value={filters.persons}
                onChange={(e) => setFilters((f) => ({ ...f, persons: e.target.value, page: 1 }))}
              />
              <input
                type="number"
                min={0}
                placeholder="Min sq.ft"
                className={inputClassName}
                value={filters.minArea}
                onChange={(e) => setFilters((f) => ({ ...f, minArea: e.target.value, page: 1 }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                placeholder="Max ₹/hr"
                className={inputClassName}
                value={filters.maxPrice}
                onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value, page: 1 }))}
              />
              <CustomSelect
                value={filters.minRating}
                onChange={(nextVal) =>
                  setFilters((f) => ({ ...f, minRating: nextVal, page: 1 }))
                }
                ariaLabel="Minimum rating"
                options={[
                  { value: '', label: 'Any rating' },
                  { value: '4', label: '4.0+ stars' },
                  { value: '3', label: '3.0+ stars' },
                ]}
              />
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Check live availability
              </p>
              <DateInput
                value={filters.date}
                onChange={(e) => setFilters((f) => ({ ...f, date: e.target.value, page: 1 }))}
              />
              <div className="grid grid-cols-2 gap-2">
                <TimeInput
                  value={filters.startTime}
                  onChange={(e) => setFilters((f) => ({ ...f, startTime: e.target.value, page: 1 }))}
                />
                <TimeInput
                  value={filters.endTime}
                  onChange={(e) => setFilters((f) => ({ ...f, endTime: e.target.value, page: 1 }))}
                />
              </div>
            </div>

            {amenitiesList.length > 0 && (
              <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Amenities</p>
                <div className="flex flex-wrap gap-1.5">
                  {amenitiesList.map((a) => {
                    const selected = filters.amenities.includes(a._id);
                    return (
                      <button
                        key={a._id}
                        type="button"
                        onClick={() => toggleAmenity(a._id)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                          selected
                            ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-brand-100'
                            : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {a.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>

          <div className="lg:col-span-3">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {meta ? `${meta.total} workspace(s) found` : 'Search verified listings'}
              </p>

              <div className="flex items-center gap-2">
                {compareIds.length >= 2 && (
                  <button
                    type="button"
                    onClick={runCompare}
                    className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
                  >
                    Compare ({compareIds.length})
                  </button>
                )}
                <CustomSelect
                  size="sm"
                  align="right"
                  className="w-44"
                  value={filters.sort}
                  onChange={(nextVal) =>
                    setFilters((f) => ({ ...f, sort: nextVal, page: 1 }))
                  }
                  ariaLabel="Sort workspaces"
                  options={[
                    { value: 'newest', label: 'Sort: Newest First' },
                    { value: 'relevance', label: 'Sort: Relevance' },
                    { value: 'price_asc', label: 'Price: Low to High' },
                    { value: 'price_desc', label: 'Price: High to Low' },
                    { value: 'rating_desc', label: 'Rating: High to Low' },
                  ]}
                />
              </div>
            </div>

            {isLoading ? (
              <div className="flex min-h-[300px] items-center justify-center">
                <Loader2 className="h-7 w-7 animate-spin text-brand-600" />
              </div>
            ) : workspaces.length === 0 ? (
              <div className="card-surface p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No approved workspaces match your current filters.
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {workspaces.map((ws) => (
                  <WorkspaceCard
                    key={ws._id}
                    workspace={ws}
                    isFavorite={favoriteSet.has(ws._id)}
                    onToggleFavorite={user?.role === 'user' ? handleFavorite : undefined}
                    isCompared={compareIds.includes(ws._id)}
                    onToggleCompare={toggleCompare}
                  />
                ))}
              </div>
            )}

            {meta && (
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                total={meta.total}
                limit={filters.limit}
                onPageChange={(nextPage) => setFilters((f) => ({ ...f, page: nextPage }))}
              />
            )}
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <form onSubmit={runMatching} className="card-surface p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Rule-Based Weighted Matching Engine
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Transparent deterministic scoring — Capacity (25%) · Area (20%) · Budget (20%) ·
              Location (15%) · Amenities (15%) · Workspace Type (5%). Not AI-generated.
            </p>
            <div className="mt-4 grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <FormField label="Team Size (seats)" htmlFor="match-team-size">
                <input
                  id="match-team-size"
                  name="teamSize"
                  type="number"
                  min={1}
                  placeholder="e.g. 4"
                  className={inputClassName}
                  value={matchInput.teamSize}
                  onChange={(e) => setMatchInput((m) => ({ ...m, teamSize: e.target.value }))}
                />
              </FormField>

              <FormField label="Min Area (sq.ft.)" htmlFor="match-min-area">
                <input
                  id="match-min-area"
                  name="requiredAreaSqFt"
                  type="number"
                  min={0}
                  placeholder="e.g. 300"
                  className={inputClassName}
                  value={matchInput.requiredAreaSqFt}
                  onChange={(e) => setMatchInput((m) => ({ ...m, requiredAreaSqFt: e.target.value }))}
                />
              </FormField>

              <FormField label="Max Budget (₹/hr)" htmlFor="match-max-budget">
                <input
                  id="match-max-budget"
                  name="maxBudget"
                  type="number"
                  min={0}
                  placeholder="e.g. 1500"
                  className={inputClassName}
                  value={matchInput.maxBudget}
                  onChange={(e) => setMatchInput((m) => ({ ...m, maxBudget: e.target.value }))}
                />
              </FormField>

              <FormField label="Preferred City" htmlFor="match-city">
                <input
                  id="match-city"
                  name="preferredCity"
                  type="text"
                  placeholder="e.g. Bengaluru"
                  className={inputClassName}
                  value={matchInput.preferredCity}
                  onChange={(e) => setMatchInput((m) => ({ ...m, preferredCity: e.target.value }))}
                />
              </FormField>

              <button
                type="submit"
                disabled={matchLoading}
                className="inline-flex h-[42px] items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
              >
                {matchLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                Find Matches
              </button>
            </div>
          </form>

          {matchResult && (
            <div className="space-y-6">
              <div>
                <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
                  Recommended Matches ({matchResult.recommended.length})
                </h3>
                {matchResult.recommended.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No exact hard-constraint matches found. Check alternatives below.
                  </p>
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {matchResult.recommended.map((item) => (
                      <div key={item.workspace._id} className="space-y-2">
                        <WorkspaceCard workspace={item.workspace} matchScore={item.matchScore} />
                        <ul className="card-surface space-y-1 p-3 text-xs text-slate-600 dark:text-slate-300">
                          {item.reasons.map((r) => (
                            <li key={r}>✓ {r}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {matchResult.alternatives.length > 0 && (
                <div>
                  <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
                    Alternative Suggestions ({matchResult.alternatives.length})
                  </h3>
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {matchResult.alternatives.map((item) => (
                      <div key={item.workspace._id} className="space-y-2">
                        <WorkspaceCard workspace={item.workspace} matchScore={item.matchScore} />
                        <ul className="card-surface space-y-1 p-3 text-xs text-amber-700 dark:text-amber-300">
                          {item.relaxedConstraints.map((r) => (
                            <li key={r}>• {r}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {compareData && (
        <WorkspaceCompareModal
          workspaces={compareData}
          onClose={() => setCompareData(null)}
          onRemove={(id) => {
            setCompareIds((prev) => prev.filter((item) => item !== id));
            setCompareData((prev) => prev.filter((w) => w._id !== id));
          }}
          onClearAll={() => {
            setCompareIds([]);
            setCompareData(null);
          }}
        />
      )}
    </div>
  );
}
