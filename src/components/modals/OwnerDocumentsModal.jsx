import { useEffect } from 'react';
import { ExternalLink, FileText, ShieldCheck, X } from 'lucide-react';

const isImageFile = (fileName = '') => /\.(jpe?g|png|webp|gif)$/i.test(fileName);

export default function OwnerDocumentsModal({ owner, onClose }) {
  useEffect(() => {
    if (!owner) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [owner, onClose]);

  if (!owner) return null;

  const docs = owner.documents || [];
  const addressParts = [
    owner.businessAddress?.street,
    owner.businessAddress?.city,
    owner.businessAddress?.state,
    owner.businessAddress?.postalCode,
  ].filter(Boolean);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-docs-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-6"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:rounded-3xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:px-6 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-200">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="owner-docs-title"
                className="text-base font-bold text-slate-900 dark:text-white"
              >
                {owner.businessName} — KYC Documents
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {owner.userId?.name || 'Owner'} · {owner.userId?.email}
                {owner.taxId ? ` · GST/Tax: ${owner.taxId}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close documents modal"
            className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          {addressParts.length > 0 && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
              <strong className="text-slate-800 dark:text-slate-100">Business Address:</strong>{' '}
              {addressParts.join(', ')}
              {owner.businessPhone ? ` · Phone: ${owner.businessPhone}` : ''}
            </div>
          )}

          {docs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              This owner has not uploaded any verification documents yet.
            </div>
          ) : (
            <ul className="space-y-3">
              {docs.map((doc) => {
                const isImage = isImageFile(doc.fileName);
                const href = doc.signedUrl || doc.url;
                return (
                  <li
                    key={doc._id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">
                          <FileText className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {doc.fileName}
                          </p>
                          <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                            {String(doc.docType || 'document').replace('_', ' ')}
                            {doc.uploadedAt
                              ? ` · Uploaded ${new Date(doc.uploadedAt).toLocaleDateString('en-IN')}`
                              : ''}
                          </p>
                        </div>
                      </div>

                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Open
                        </a>
                      ) : (
                        <span className="text-xs text-amber-600 dark:text-amber-400">
                          Storage unavailable
                        </span>
                      )}
                    </div>

                    {isImage && href && (
                      <div className="border-t border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/50">
                        <img
                          src={href}
                          alt={doc.fileName}
                          className="max-h-60 w-full rounded-xl object-contain"
                        />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <p className="text-[11px] text-slate-400">
            Signed links expire after 15 minutes for security. Re-open the modal to refresh expired
            links.
          </p>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-200 bg-slate-50/70 px-5 py-3.5 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
