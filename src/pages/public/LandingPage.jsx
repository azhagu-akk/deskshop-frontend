import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock3,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import WorkspaceCard from '../../components/cards/WorkspaceCard.jsx';
import CustomSelect from '../../components/common/CustomSelect.jsx';
import { useWorkspaceOptions } from '../../hooks/useWorkspaceOptions.js';
import { searchService } from '../../services/platformServices.js';

const spaceCategories = [
  {
    type: 'private_cabin',
    title: 'Private Cabins',
    subtitle: 'Quiet glass-walled suites built for focused startup and enterprise teams.',
    image: '/images/type-private-cabin.webp',
    tag: '2–20 seats',
  },
  {
    type: 'meeting_room',
    title: 'Meeting Rooms',
    subtitle: 'Presentation-ready boardrooms with acoustic walls and smart displays.',
    image: '/images/type-meeting-room.webp',
    tag: 'Hourly & Daily',
  },
  {
    type: 'shared_desk',
    title: 'Shared & Hot Desks',
    subtitle: 'Sunlit open lounges with high-speed Wi-Fi, cafe access, and flexible passes.',
    image: '/images/type-shared-desk.webp',
    tag: 'Flexible Passes',
  },
];

const features = [
  {
    icon: Activity,
    title: 'Live Seat Availability',
    description:
      'Real-time occupancy and reservation status updates via Socket.IO — never intrusive surveillance.',
    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  {
    icon: SlidersHorizontal,
    title: 'Rule-Based Matching',
    description:
      'Transparent weighted scoring across team size, area, budget (INR), location, amenities, and type.',
    tone: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300',
  },
  {
    icon: Clock3,
    title: 'Atomic Booking Engine',
    description:
      'Database transaction-backed slot holds prevent double bookings across simultaneous requests.',
    tone: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Owners & Spaces',
    description:
      'Admin-verified KYC profiles and approved listings keep every workspace booking trustworthy.',
    tone: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
  },
];

const steps = [
  {
    number: '01',
    title: 'Search & Match',
    description:
      'Filter by city, budget in INR, seats, and amenities — or run the transparent rule-based match finder.',
  },
  {
    number: '02',
    title: 'Check Live Seats',
    description:
      'Inspect real-time seat availability across dates and hourly slots before submitting your request.',
  },
  {
    number: '03',
    title: 'Book & Manage',
    description:
      'Track approvals, inquiries, manager meetings, and reviews from your personal dashboard.',
  },
];

const heroHighlights = [
  'Live seat availability',
  'Verified owners & spaces',
  'Transparent INR pricing',
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { workspaceTypes } = useWorkspaceOptions();
  const [city, setCity] = useState('');
  const [persons, setPersons] = useState('');
  const [workspaceType, setWorkspaceType] = useState('');

  const { data: featuredData, isLoading: featuredLoading } = useQuery({
    queryKey: ['landing-featured-workspaces'],
    queryFn: () => searchService.workspaces({ sort: 'newest', limit: 3, page: 1 }),
    retry: 1,
    staleTime: 60_000,
  });
  const featuredWorkspaces = featuredData?.data?.workspaces || [];

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city.trim()) params.set('city', city.trim());
    if (persons) params.set('persons', persons);
    if (workspaceType) params.set('workspaceType', workspaceType);
    const qs = params.toString();
    navigate(qs ? `/discover?${qs}` : '/discover');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-5 sm:space-y-16 sm:px-6 sm:py-8 lg:px-8">
      {/* Hero Banner */}
      <section className="relative z-20 rounded-2xl shadow-xl shadow-slate-900/10 sm:rounded-3xl dark:shadow-black/40">
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl sm:rounded-3xl">
          <img
            src="/images/hero-lounge.webp"
            alt="Sunlit modern DeskShop co-working lounge with oak desks and glass skyline windows"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 px-5 py-10 sm:px-10 sm:py-20 lg:px-14 lg:py-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md sm:px-3.5 sm:text-xs">
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
              DeskShop · Flexible Workspaces Across India
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:mt-5 sm:text-5xl lg:text-[3.5rem]">
              Find &amp; book workspaces built for deep work.
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:mt-4 sm:text-lg">
              Connect with verified desks, private cabins, and meeting rooms featuring live seat
              availability, transparent INR pricing, and zero double bookings.
            </p>

            {/* Quick Search Bar */}
            <form
              onSubmit={handleQuickSearch}
              className="relative z-30 mt-6 grid gap-2 rounded-2xl border border-white/20 bg-white/95 p-2 shadow-2xl backdrop-blur-md sm:mt-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.85fr_1fr_auto] dark:border-slate-700/80 dark:bg-slate-900/95"
            >
              <label className="relative flex items-center">
                <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City (e.g. Bengaluru, Mumbai)"
                  className="w-full rounded-xl bg-transparent py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none dark:text-white dark:focus:bg-slate-800"
                />
              </label>

              <label className="relative flex items-center border-t border-slate-200 sm:border-l sm:border-t-0 dark:border-slate-700">
                <Users className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={persons}
                  onChange={(e) => setPersons(e.target.value)}
                  placeholder="Seats"
                  className="w-full rounded-xl bg-transparent py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-slate-50 focus:outline-none dark:text-white dark:focus:bg-slate-800"
                />
              </label>

              <div className="relative z-50 flex items-center border-t border-slate-200 lg:border-l lg:border-t-0 dark:border-slate-700">
                <CustomSelect
                  variant="ghost"
                  icon={Building2}
                  value={workspaceType}
                  onChange={setWorkspaceType}
                  ariaLabel="Workspace type"
                  className="w-full"
                  menuClassName="min-w-[200px] max-h-[142px] sm:max-h-[158px]"
                  options={[
                    { value: '', label: 'All Types' },
                    ...workspaceTypes.map((t) => ({ value: t.value, label: t.label })),
                  ]}
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-200">
              {heroHighlights.map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Space Type */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-500">
              Spaces for every workflow
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Browse by workspace type
            </h2>
          </div>
          <Link
            to="/discover"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-400"
          >
            View all listings
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {spaceCategories.map((cat) => (
            <Link
              key={cat.type}
              to={`/discover?workspaceType=${cat.type}`}
              className="group relative flex h-64 flex-col justify-end overflow-hidden rounded-2xl shadow-md transition hover:-translate-y-0.5 hover:shadow-xl sm:h-72 lg:h-80"
            >
              <img
                src={cat.image}
                alt={cat.title}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

              <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-slate-950/45 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                {cat.tag}
              </span>

              <div className="relative z-10 p-5">
                <h3 className="text-xl font-bold text-white">{cat.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-200">{cat.subtitle}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white transition group-hover:gap-2.5">
                  Explore {cat.title}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Verified Workspaces (Live from API) */}
      {(featuredLoading || featuredWorkspaces.length > 0) && (
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-500">
                Top-rated on DeskShop
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Featured workspaces
              </h2>
            </div>
            <Link
              to="/discover"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-400"
            >
              Browse marketplace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredLoading ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="card-surface h-80 animate-pulse overflow-hidden"
                >
                  <div className="h-44 w-full bg-slate-200 dark:bg-slate-800" />
                  <div className="space-y-3 p-4">
                    <div className="h-3 w-20 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredWorkspaces.map((ws) => (
                <WorkspaceCard key={ws._id} workspace={ws} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Platform Features */}
      <section>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-500">
            Built for reliability
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Everything you need to book &amp; manage spaces
          </h2>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="card-surface p-6 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="card-surface overflow-hidden p-5 sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-500">
              How it works
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              From search to seated in three steps
            </h2>
          </div>
          <Link
            to="/discover"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
          >
            Start Exploring
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-xs font-bold text-white shadow-sm">
                {step.number}
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Owner Call-to-Action Split Banner */}
      <section className="card-surface overflow-hidden">
        <div className="grid items-stretch lg:grid-cols-2">
          <div className="relative min-h-[220px] overflow-hidden sm:min-h-[280px] lg:min-h-[360px]">
            <img
              src="/images/owner-cta-lounge.webp"
              alt="Warm golden-hour boutique co-working reception and lounge"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
            <span className="w-fit rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
              For Space Owners
            </span>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Turn open desks into predictable revenue.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
              List your co-working hub on DeskShop, verify your business profile, and manage
              occupancy, booking approvals, inquiries, and CSV revenue reports in real time.
            </p>

            <ul className="mt-5 space-y-2 text-sm text-slate-700 dark:text-slate-300">
              {[
                'Multi-image listings with flexible hourly, daily & monthly INR pricing',
                'Live Socket.IO occupancy tracking & booking approval workflows',
                'Built-in analytics with daily, weekly & monthly revenue exports',
              ].map((benefit) => (
                <li key={benefit} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                List Your Space
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/discover"
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Explore Spaces
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
