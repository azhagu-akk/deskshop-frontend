import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';

const SHOWCASE_SLIDES = [
  {
    image: '/images/hero-lounge.webp',
    badge: 'Live Availability',
    title: 'Workspaces built for your sharpest hours.',
    subtitle:
      'Discover sunlit lounges, dedicated desks, and collaborative hubs with real-time seat updates across India.',
    location: 'Hot Desks & Open Lounges',
  },
  {
    image: '/images/type-private-cabin.webp',
    badge: 'Startup Ready',
    title: 'Private glass cabins for focused teams.',
    subtitle:
      'Lockable executive suites designed for privacy, ergonomics, and seamless daily operations.',
    location: 'Private Team Suites · 2–20 seats',
  },
  {
    image: '/images/type-meeting-room.webp',
    badge: 'On-Demand',
    title: 'Boardrooms ready when your clients arrive.',
    subtitle:
      'Acoustic-treated meeting spaces with smart displays and transparent hourly INR pricing.',
    location: 'Meeting & Conference Rooms',
  },
  {
    image: '/images/type-shared-desk.webp',
    badge: 'Flexible Passes',
    title: 'Vibrant open studios with cafe energy.',
    subtitle:
      'Long oak desks, high-speed Wi-Fi, natural sunlight, and instant seat booking when you need it.',
    location: 'Shared & Dedicated Desks',
  },
  {
    image: '/images/owner-cta-lounge.webp',
    badge: 'Verified Owners',
    title: 'Hospitality-grade hubs, managed effortlessly.',
    subtitle:
      'List verified spaces, monitor occupancy live, approve bookings, and export revenue reports.',
    location: 'Space Owner Partner Network',
  },
];

const HIGHLIGHTS = [
  'Live seat availability',
  'Verified owners',
  'INR transparent pricing',
];

export default function AuthLayout() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const slide = SHOWCASE_SLIDES[activeSlide];
  const goPrev = () =>
    setActiveSlide((prev) => (prev - 1 + SHOWCASE_SLIDES.length) % SHOWCASE_SLIDES.length);
  const goNext = () => setActiveSlide((prev) => (prev + 1) % SHOWCASE_SLIDES.length);

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative flex min-h-dvh w-full flex-col overflow-x-clip bg-slate-950"
    >
      {/* Full-Window Fixed Crossfading Background Images */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-slate-950">
        {SHOWCASE_SLIDES.map((item, idx) => (
          <img
            key={item.image}
            src={item.image}
            alt={item.title}
            loading={idx === 0 ? 'eager' : 'lazy'}
            fetchPriority={idx === 0 ? 'high' : 'low'}
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-1000 ease-out ${
              idx === activeSlide
                ? 'scale-100 opacity-100'
                : 'scale-105 opacity-0'
            }`}
          />
        ))}

        {/* Layered Readability Scrims */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/55 to-slate-950/65" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-slate-950/45" />
      </div>

      {/* Top Navigation Bar */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center gap-2.5 text-white transition hover:opacity-90">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-lg shadow-brand-600/30 sm:h-10 sm:w-10">
            <Building2 className="h-5 w-5" />
          </span>
          <span className="text-base font-bold tracking-tight sm:text-lg">DeskShop</span>
        </Link>

        {/* <div className="flex items-center gap-2.5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-950/40 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20 sm:px-3.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Back to Home</span>
            <span className="sm:hidden">Home</span>
          </Link>
        </div> */}
      </header>

      {/* Main Content Layer */}
      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pb-8 pt-2 sm:px-6 sm:pb-12 lg:grid lg:grid-cols-[1.08fr_0.92fr] lg:items-start lg:gap-12 lg:px-8 lg:pt-6 xl:gap-16">
        {/* Desktop Pinned Left Story — never shifts when right form grows */}
        <section className="hidden max-w-xl space-y-6 text-white lg:sticky lg:top-24 lg:block lg:pt-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {slide.badge}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/45 px-2.5 py-1 text-[11px] font-medium text-slate-200 backdrop-blur-md">
                <MapPin className="h-3 w-3 text-emerald-400" />
                {slide.location}
              </span>
            </div>

            <h2 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-white drop-shadow-sm xl:text-5xl">
              {slide.title}
            </h2>

            <p className="max-w-lg text-base leading-relaxed text-slate-200">
              {slide.subtitle}
            </p>
          </div>

          {/* Interactive Slide Controls */}
          <div className="flex items-center justify-between gap-4 border-t border-white/20 pt-5">
            <div className="flex items-center gap-2" role="tablist" aria-label="Workspace highlights">
              {SHOWCASE_SLIDES.map((item, idx) => (
                <button
                  key={item.image}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeSlide}
                  aria-label={`View slide ${idx + 1}: ${item.title}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeSlide
                      ? 'w-8 bg-white'
                      : 'w-2 bg-white/40 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous workspace photo"
                title="Previous photo"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/25"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next workspace photo"
                title="Next photo"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/25"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-200/95">
            {HIGHLIGHTS.map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                {item}
              </span>
            ))}
          </div>
        </section>

        {/* Mobile / Tablet Compact Headline + Dots Over Full-Bleed Image */}
        <section className="mx-auto mb-4 w-full max-w-md space-y-2 text-white sm:mb-5 lg:hidden">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {slide.badge}
            </span>
            <div className="flex items-center gap-1.5">
              {SHOWCASE_SLIDES.map((item, idx) => (
                <button
                  key={item.image}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activeSlide ? 'w-5 bg-white' : 'w-1.5 bg-white/50'
                  }`}
                />
              ))}
            </div>
          </div>
          <p className="text-lg font-extrabold leading-snug tracking-tight drop-shadow-sm sm:text-xl">
            {slide.title}
          </p>
        </section>

        {/* Right Floating Auth Form Card */}
        <div className="mx-auto flex w-full max-w-md flex-col justify-center lg:ml-auto lg:mr-0 lg:min-h-[calc(100dvh-7rem)]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
