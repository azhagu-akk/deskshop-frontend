import { useState } from 'react';
import { Star } from 'lucide-react';

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

export default function StarRating({
  value = 5,
  onChange,
  size = 'lg', // 'sm' | 'md' | 'lg'
  showLabel = true,
  readOnly = false,
}) {
  const [hovered, setHovered] = useState(0);
  const displayValue = hovered || value;

  const sizeCls =
    size === 'sm' ? 'h-4 w-4' : size === 'md' ? 'h-6 w-6' : 'h-8 w-8';

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        role={readOnly ? 'img' : 'radiogroup'}
        aria-label={`Rating: ${value} out of 5 stars`}
        onMouseLeave={() => !readOnly && setHovered(0)}
        className="inline-flex items-center gap-1.5"
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= displayValue;
          if (readOnly) {
            return (
              <Star
                key={star}
                className={`${sizeCls} ${
                  filled
                    ? 'fill-amber-400 text-amber-400'
                    : 'fill-slate-100 text-slate-300 dark:fill-slate-800 dark:text-slate-600'
                }`}
              />
            );
          }

          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} star${star === 1 ? '' : 's'} — ${RATING_LABELS[star]}`}
              title={`${star} star${star === 1 ? '' : 's'} · ${RATING_LABELS[star]}`}
              onMouseEnter={() => setHovered(star)}
              onFocus={() => setHovered(star)}
              onBlur={() => setHovered(0)}
              onClick={() => onChange?.(star)}
              className="rounded-lg p-1 transition duration-150 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-amber-400/50 active:scale-95"
            >
              <Star
                className={`${sizeCls} transition-colors duration-150 ${
                  filled
                    ? 'fill-amber-400 text-amber-400 drop-shadow-xs'
                    : 'fill-transparent text-slate-300 hover:text-amber-300 dark:text-slate-600'
                }`}
              />
            </button>
          );
        })}
      </div>

      {showLabel && (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
          {displayValue}/5 · {RATING_LABELS[displayValue] || ''}
        </span>
      )}
    </div>
  );
}
