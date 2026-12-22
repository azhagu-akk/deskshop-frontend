import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Globe, Loader2, Plus, Tag, User } from 'lucide-react';
import { useWorkspaceOptions } from '../../hooks/useWorkspaceOptions.js';
import { optionService } from '../../services/platformServices.js';
import { parseApiError } from '../../utils/format.js';
import { AlertBanner, inputClassName } from './FormField.jsx';

function OptionSection({
  kind,
  title,
  description,
  placeholder,
  options,
  isAdmin,
  onMutated,
  setFeedback,
}) {
  const [label, setLabel] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault();
    const trimmed = label.trim();
    if (!trimmed) return;
    setSubmitting(true);
    setFeedback({ variant: '', message: '' });
    try {
      const res = await optionService.create({ kind, label: trimmed });
      setLabel('');
      onMutated();
      setFeedback({
        variant: 'success',
        message: res.message || `"${trimmed}" created.`,
      });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (opt) => {
    const canToggle = isAdmin || opt.scope === 'owner';
    if (!canToggle) return;
    setTogglingId(opt._id);
    setFeedback({ variant: '', message: '' });
    try {
      const res = await optionService.toggle(opt._id, !opt.isActive);
      onMutated();
      setFeedback({
        variant: 'success',
        message: res.message || `${opt.label} updated.`,
      });
    } catch (err) {
      setFeedback({ variant: 'error', message: parseApiError(err) });
    } finally {
      setTogglingId('');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <Tag className="h-4 w-4 text-brand-600" />
          {title}
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{description}</p>
      </div>

      <form onSubmit={handleCreate} className="flex flex-col gap-2 sm:flex-row">
        <input
          required
          minLength={2}
          maxLength={80}
          placeholder={placeholder}
          className={`${inputClassName} w-full sm:max-w-xs`}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          Add {kind === 'workspace_type' ? 'Type' : kind === 'document_type' ? 'Document Type' : 'Tag'}
        </button>
      </form>

      {options.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">No items created yet.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {options.map((opt) => {
            const canToggle = isAdmin || opt.scope === 'owner';
            const isToggling = togglingId === opt._id;
            const isGlobal = opt.scope === 'global';

            return (
              <button
                key={opt._id || opt.value}
                type="button"
                disabled={!canToggle || isToggling}
                onClick={() => handleToggle(opt)}
                title={
                  !canToggle
                    ? 'Global option managed by admin'
                    : opt.isActive
                      ? 'Click to deactivate'
                      : 'Click to activate'
                }
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  opt.isActive !== false
                    ? isGlobal
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-300'
                    : 'border-slate-300 bg-slate-50 text-slate-400 line-through dark:border-slate-700 dark:bg-slate-800/60'
                } ${!canToggle ? 'cursor-default opacity-90' : 'hover:shadow-sm'}`}
              >
                {isToggling ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : isGlobal ? (
                  <Globe className="h-3 w-3 opacity-75" />
                ) : (
                  <User className="h-3 w-3 opacity-75" />
                )}
                <span>{opt.label}</span>
                {isAdmin && !isGlobal && opt.ownerId?.name && (
                  <span className="ml-0.5 rounded-full bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700 dark:bg-slate-900/80 dark:text-sky-300">
                    {opt.ownerId.name}
                  </span>
                )}
                {!isAdmin && !isGlobal && (
                  <span className="text-[10px] opacity-75">(custom)</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function WorkspaceOptionsManager({ mode = 'owner' }) {
  const isAdmin = mode === 'admin';
  const queryClient = useQueryClient();
  const [feedback, setFeedback] = useState({ variant: '', message: '' });

  const { workspaceTypes, environmentTags, documentTypes, isLoading } = useWorkspaceOptions({
    activeOnly: false,
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['workspace-options'] });
  };

  if (isLoading) {
    return (
      <div className="card-surface flex justify-center p-10">
        <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="card-surface space-y-6 p-5 sm:p-6">
      <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Workspace Types &amp; Environment Tags
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {isAdmin
            ? 'Create global workspace types and environment tags available to everyone. Click any pill to activate or deactivate it.'
            : 'Global options (green) are managed by admins. Add custom types or tags (blue) strictly for your own workspaces.'}
        </p>
      </div>

      {/* <AlertBanner variant={feedback.variant || 'info'}>{feedback.message}</AlertBanner> */}

      <OptionSection
        kind="workspace_type"
        title="Workspace Types"
        description="Examples: Private Cabin, Shared Desk, Podcast Studio, Training Room."
        placeholder="New workspace type label"
        options={workspaceTypes}
        isAdmin={isAdmin}
        onMutated={refresh}
        setFeedback={setFeedback}
      />

      <div className="border-t border-slate-100 pt-6 dark:border-slate-800">
        <OptionSection
          kind="environment_tag"
          title="Environment Tags"
          description="Examples: Quiet Focus, Collaborative, Rooftop Vibe, Pet Friendly."
          placeholder="New environment tag label"
          options={environmentTags}
          isAdmin={isAdmin}
          onMutated={refresh}
          setFeedback={setFeedback}
        />
      </div>

      <div className="border-t border-slate-100 pt-6 dark:border-slate-800">
        <OptionSection
          kind="document_type"
          title="Verification Document Types"
          description="Controls the KYC dropdown shown to space owners (e.g., Business Registration, GST Certificate, Address Proof)."
          placeholder="New document type label"
          options={documentTypes}
          isAdmin={isAdmin}
          onMutated={refresh}
          setFeedback={setFeedback}
        />
      </div>
    </div>
  );
}
