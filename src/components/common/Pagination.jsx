import { ChevronLeft, ChevronRight } from 'lucide-react';

const buildPageNumbers = (current, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(totalPages - 1, current + 1);

  if (start > 2) pages.push('ellipsis-start');
  for (let p = start; p <= end; p += 1) pages.push(p);
  if (end < totalPages - 1) pages.push('ellipsis-end');

  pages.push(totalPages);
  return pages;
};

export default function Pagination({
  page = 1,
  totalPages = 1,
  total = 0,
  limit = 30,
  onPageChange,
  className = '',
}) {
  if (total <= 0) return null;

  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotalPages);
  const startItem = (safePage - 1) * limit + 1;
  const endItem = Math.min(safePage * limit, total);
  const pageNumbers = buildPageNumbers(safePage, safeTotalPages);

  return (
    <div
      className={`mt-6 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-4 sm:flex-row dark:border-slate-800 ${className}`}
    >
      <span className="text-xs text-slate-500 dark:text-slate-400">
        Showing <strong className="text-slate-900 dark:text-white">{startItem}</strong>–
        <strong className="text-slate-900 dark:text-white">{endItem}</strong> of{' '}
        <strong className="text-slate-900 dark:text-white">{total}</strong>
      </span>

      <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          aria-label="Previous page"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {pageNumbers.map((item) =>
          typeof item === 'string' ? (
            <span
              key={item}
              className="select-none px-1.5 text-xs text-slate-400"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === safePage ? 'page' : undefined}
              className={`min-w-[32px] rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                item === safePage
                  ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          disabled={safePage >= safeTotalPages}
          onClick={() => onPageChange(safePage + 1)}
          aria-label="Next page"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </nav>
    </div>
  );
}
