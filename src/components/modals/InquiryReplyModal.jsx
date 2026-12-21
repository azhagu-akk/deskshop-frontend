import { useEffect, useState } from 'react';
import { Loader2, MessageSquare, Send, X } from 'lucide-react';
import { inquiryService } from '../../services/platformServices.js';
import { parseApiError } from '../../utils/format.js';
import { AlertBanner, FormField, inputClassName } from '../common/FormField.jsx';

export default function InquiryReplyModal({ inquiry, onClose, onReplied }) {
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!inquiry) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [inquiry, onClose, submitting]);

  if (!inquiry) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) {
      setErrorMsg('Please enter a reply message.');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await inquiryService.reply(inquiry._id, trimmed);
      setMessage('');
      onReplied?.(res.data?.inquiry, 'Reply sent successfully.');
      onClose();
    } catch (err) {
      setErrorMsg(parseApiError(err, 'Unable to send reply. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-reply-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-2.5 backdrop-blur-sm sm:p-6"
    >
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-3xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:gap-4 sm:px-6 sm:py-5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-200">
              <MessageSquare className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="inquiry-reply-title"
                className="text-base font-bold text-slate-900 dark:text-white"
              >
                Reply to Inquiry
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {inquiry.userId?.name || 'Member'}
                {inquiry.userId?.email ? ` · ${inquiry.userId.email}` : ''}
                {inquiry.workspaceId?.name ? ` · ${inquiry.workspaceId.name}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {inquiry.subject}
              </p>
              <p className="mt-1.5 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">
                {inquiry.message}
              </p>
              <p className="mt-2 text-[11px] text-slate-400">
                Received {new Date(inquiry.createdAt).toLocaleString()}
              </p>
            </div>

            {(inquiry.replies || []).length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Conversation ({inquiry.replies.length})
                </p>
                <div className="space-y-2">
                  {inquiry.replies.map((rep) => (
                    <div
                      key={rep._id}
                      className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                        rep.senderRole === 'owner'
                          ? 'border-brand-100 bg-brand-50/60 dark:border-brand-500/20 dark:bg-brand-500/10'
                          : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold capitalize text-slate-900 dark:text-white">
                          {rep.senderRole}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(rep.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="mt-1 whitespace-pre-line text-slate-700 dark:text-slate-300">
                        {rep.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <AlertBanner variant="error">{errorMsg}</AlertBanner>

            <FormField
              label="Your Reply *"
              htmlFor="inquiry-reply-text"
              hint="The member will receive an instant in-app notification."
            >
              <textarea
                id="inquiry-reply-text"
                rows={4}
                required
                maxLength={2000}
                autoFocus
                placeholder="Write a clear response about pricing, availability, or custom arrangements…"
                className={inputClassName}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </FormField>
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50/70 px-4 py-3.5 sm:px-6 sm:py-4 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              {submitting ? 'Sending…' : 'Send Reply'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
