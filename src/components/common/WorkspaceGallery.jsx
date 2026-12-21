import { useEffect, useMemo, useState } from 'react';
import { Building2, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';

export default function WorkspaceGallery({ images = [], workspaceName = 'Workspace' }) {
  const orderedImages = useMemo(() => {
    if (!Array.isArray(images) || images.length === 0) return [];
    return [...images].sort((a, b) => {
      if (a?.isPrimary && !b?.isPrimary) return -1;
      if (!a?.isPrimary && b?.isPrimary) return 1;
      return (a?.order ?? 0) - (b?.order ?? 0);
    });
  }, [images]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeIndex =
    orderedImages.length > 0 ? Math.min(activeIndex, orderedImages.length - 1) : 0;
  const activeImage = orderedImages[safeIndex];
  const hasMultiple = orderedImages.length > 1;

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + orderedImages.length) % orderedImages.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % orderedImages.length);
  };

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (hasMultiple && e.key === 'ArrowLeft') goPrev();
      if (hasMultiple && e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen, hasMultiple, orderedImages.length]);

  if (orderedImages.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center bg-slate-100 text-slate-400 sm:h-72 lg:h-80 dark:bg-slate-800">
        <Building2 className="h-14 w-14" />
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3 bg-slate-100 p-0 dark:bg-slate-900">
        {/* Main Image Stage */}
        <div className="group relative h-60 w-full overflow-hidden bg-slate-950 sm:h-72 lg:h-96">
          <img
            src={activeImage.url}
            alt={activeImage.caption || `${workspaceName} photo ${safeIndex + 1}`}
            onClick={() => setLightboxOpen(true)}
            className="h-full w-full cursor-zoom-in object-cover transition duration-300 group-hover:scale-[1.01]"
          />

          {/* Top-right expand button */}
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            title="View full screen"
            aria-label="View full screen photo"
            className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/60 text-white backdrop-blur-sm transition hover:bg-slate-950/85"
          >
            <Expand className="h-4 w-4" />
          </button>

          {/* Image Counter Badge */}
          {hasMultiple && (
            <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-slate-950/65 px-2.5 py-1 text-xs font-semibold tabular-nums text-white backdrop-blur-sm">
              {safeIndex + 1} / {orderedImages.length}
            </span>
          )}

          {/* Previous / Next Controls */}
          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={goPrev}
                title="Previous photo"
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md transition hover:bg-white dark:bg-slate-900/85 dark:text-white dark:hover:bg-slate-900"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                title="Next photo"
                aria-label="Next photo"
                className="absolute right-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md transition hover:bg-white dark:bg-slate-900/85 dark:text-white dark:hover:bg-slate-900"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* All Images Thumbnail Strip */}
        {hasMultiple && (
          <div className="flex gap-2.5 overflow-x-auto px-4 pb-3 sm:px-6">
            {orderedImages.map((img, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={img._id || img.publicId || `${img.url}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View photo ${idx + 1} of ${orderedImages.length}`}
                  className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition sm:h-18 sm:w-28 ${
                    isActive
                      ? 'border-brand-600 ring-2 ring-brand-500/30'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.caption || `${workspaceName} thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  {img.isPrimary && (
                    <span className="absolute bottom-1 left-1 rounded bg-slate-950/70 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-white">
                      Cover
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${workspaceName} photo gallery`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxOpen(false);
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/95 p-4 backdrop-blur-sm"
        >
          <div className="mb-3 flex w-full max-w-5xl items-center justify-between text-white">
            <span className="text-sm font-semibold tabular-nums">
              {workspaceName} · {safeIndex + 1} / {orderedImages.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              title="Close gallery"
              aria-label="Close photo gallery"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex w-full max-w-5xl flex-1 items-center justify-center overflow-hidden">
            <img
              src={activeImage.url}
              alt={activeImage.caption || `${workspaceName} photo ${safeIndex + 1}`}
              className="max-h-[75vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />

            {hasMultiple && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="absolute left-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30 sm:left-4"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="absolute right-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30 sm:right-4"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          {hasMultiple && (
            <div className="mt-4 flex max-w-5xl gap-2 overflow-x-auto pb-1">
              {orderedImages.map((img, idx) => (
                <button
                  key={img._id || img.publicId || `lb-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    idx === safeIndex
                      ? 'border-white opacity-100'
                      : 'border-transparent opacity-50 hover:opacity-85'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={`${workspaceName} preview ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
