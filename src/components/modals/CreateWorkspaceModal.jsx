import { useEffect, useRef, useState } from 'react';
import { Building2, ImagePlus, Loader2, Star, Trash2, X } from 'lucide-react';
import { useWorkspaceOptions } from '../../hooks/useWorkspaceOptions.js';
import { workspaceService } from '../../services/platformServices.js';
import { parseApiError } from '../../utils/format.js';
import CustomSelect from '../common/CustomSelect.jsx';
import { AlertBanner, FormField, inputClassName } from '../common/FormField.jsx';

const MAX_IMAGES = 10;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const INITIAL_DRAFT = {
  name: '',
  description: '',
  workspaceType: 'shared_desk',
  environmentTags: [],
  street: '',
  city: '',
  state: '',
  totalAreaSqFt: 500,
  seatingCapacity: 10,
  hourlyRate: 250,
  dailyRate: 1500,
  monthlyRate: '',
  amenities: [],
};

const toDraft = (workspace) => {
  if (!workspace) return INITIAL_DRAFT;
  return {
    name: workspace.name || '',
    description: workspace.description || '',
    workspaceType: workspace.workspaceType || 'shared_desk',
    environmentTags: Array.isArray(workspace.environmentTags) ? workspace.environmentTags : [],
    street: workspace.address?.street || '',
    city: workspace.address?.city || '',
    state: workspace.address?.state || '',
    totalAreaSqFt: workspace.totalAreaSqFt ?? 500,
    seatingCapacity: workspace.seatingCapacity ?? 10,
    hourlyRate: workspace.pricing?.hourlyRate ?? '',
    dailyRate: workspace.pricing?.dailyRate ?? '',
    monthlyRate: workspace.pricing?.monthlyRate ?? '',
    amenities: [
      ...new Set(
        (workspace.amenities || [])
          .map((a) => (typeof a === 'string' ? a : a?._id))
          .filter(Boolean)
          .map(String)
      ),
    ],
  };
};

export default function CreateWorkspaceModal({
  isOpen,
  onClose,
  workspace = null,
  amenities = [],
  onCreated,
}) {
  const isEdit = Boolean(workspace?._id);
  const { workspaceTypes, environmentTags } = useWorkspaceOptions();
  const [draft, setDraft] = useState(INITIAL_DRAFT);
  const [existingImages, setExistingImages] = useState([]);
  const [imgBusyId, setImgBusyId] = useState('');
  const [selectedImages, setSelectedImages] = useState([]); // [{ id, file, previewUrl }]
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitLabel, setSubmitLabel] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const selectedImagesRef = useRef([]);
  selectedImagesRef.current = selectedImages;

  useEffect(() => {
    return () => {
      selectedImagesRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  // Reset or populate draft whenever modal opens or target workspace changes
  useEffect(() => {
    if (!isOpen) return;
    setDraft(toDraft(workspace));
    setExistingImages(workspace?.images || []);
    setErrorMsg('');
    setImgBusyId('');
    selectedImagesRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setSelectedImages([]);
  }, [isOpen, workspace]);

  const clearImages = () => {
    selectedImagesRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setSelectedImages([]);
  };

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;

    const valid = [];
    const errors = [];

    const totalCurrent = existingImages.length + selectedImages.length;
    if (totalCurrent + incoming.length > MAX_IMAGES) {
      errors.push(`You can upload up to ${MAX_IMAGES} images per listing.`);
    }

    const remainingSlots = Math.max(0, MAX_IMAGES - totalCurrent);

    for (const file of incoming.slice(0, remainingSlots)) {
      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        errors.push(`"${file.name}" skipped — only JPG, PNG, and WEBP are allowed.`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        errors.push(`"${file.name}" skipped — exceeds 5 MB limit.`);
        continue;
      }
      valid.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (errors.length) {
      setErrorMsg(errors.join(' '));
    } else {
      setErrorMsg('');
    }

    if (valid.length) {
      setSelectedImages((prev) => [...prev, ...valid]);
    }
  };

  const removeImage = (id) => {
    setSelectedImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const makeCover = (id) => {
    setSelectedImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (!target) return prev;
      return [target, ...prev.filter((i) => i.id !== id)];
    });
  };

  useEffect(() => {
    if (!isOpen) return undefined;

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
  }, [isOpen, onClose, submitting]);

  if (!isOpen) return null;

  const handleDeleteExistingImage = async (imageId) => {
    if (!workspace?._id) return;
    setImgBusyId(imageId);
    setErrorMsg('');
    try {
      const res = await workspaceService.deleteImage(workspace._id, imageId);
      setExistingImages(res?.data?.workspace?.images || []);
      onCreated?.('Workspace image removed.', 'success', { keepOpen: true });
    } catch (err) {
      setErrorMsg(parseApiError(err, 'Failed to remove image.'));
    } finally {
      setImgBusyId('');
    }
  };

  const handleSetExistingCover = async (imageId) => {
    if (!workspace?._id) return;
    setImgBusyId(imageId);
    setErrorMsg('');
    try {
      const res = await workspaceService.setPrimaryImage(workspace._id, imageId);
      setExistingImages(res?.data?.workspace?.images || []);
      onCreated?.('Cover image updated.', 'success', { keepOpen: true });
    } catch (err) {
      setErrorMsg(parseApiError(err, 'Failed to update cover image.'));
    } finally {
      setImgBusyId('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    setSubmitLabel(isEdit ? 'Saving changes…' : 'Creating listing…');
    try {
      const payload = {
        name: draft.name,
        description: draft.description,
        workspaceType: draft.workspaceType,
        environmentTags: draft.environmentTags,
        address: {
          street: draft.street,
          city: draft.city,
          state: draft.state,
          country: 'India',
        },
        totalAreaSqFt: Number(draft.totalAreaSqFt),
        seatingCapacity: Number(draft.seatingCapacity),
        pricing: {
          currency: 'INR',
          hourlyRate: draft.hourlyRate === '' ? null : Number(draft.hourlyRate),
          dailyRate: draft.dailyRate === '' ? null : Number(draft.dailyRate),
          monthlyRate: draft.monthlyRate === '' ? null : Number(draft.monthlyRate),
        },
        amenities: draft.amenities,
      };

      const res = isEdit
        ? await workspaceService.update(workspace._id, payload)
        : await workspaceService.create(payload);

      const targetWorkspace = res?.data?.workspace;
      let message = isEdit
        ? `Workspace "${draft.name}" updated successfully.`
        : 'Workspace created and queued for admin approval.';
      let variant = 'success';

      if (selectedImages.length > 0 && targetWorkspace?._id) {
        setSubmitLabel(`Uploading ${selectedImages.length} image(s)…`);
        try {
          await workspaceService.uploadImages(
            targetWorkspace._id,
            selectedImages.map((item) => item.file)
          );
          message = isEdit
            ? `Workspace updated and ${selectedImages.length} new image(s) uploaded.`
            : `Workspace and ${selectedImages.length} image(s) uploaded and queued for admin approval.`;
        } catch (imgErr) {
          variant = 'warning';
          message = isEdit
            ? `Details saved, but new images failed to upload: ${parseApiError(
                imgErr,
                'Configure Cloudinary in server/.env to enable uploads.'
              )}`
            : `Workspace created, but images could not be uploaded: ${parseApiError(
                imgErr,
                'Configure Cloudinary in server/.env to enable uploads.'
              )}`;
        }
      }

      setDraft(INITIAL_DRAFT);
      clearImages();
      onCreated?.(message, variant);
      onClose();
    } catch (err) {
      setErrorMsg(
        parseApiError(
          err,
          isEdit ? 'Unable to update workspace listing.' : 'Unable to create workspace listing.'
        )
      );
    } finally {
      setSubmitting(false);
      setSubmitLabel('');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-workspace-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-2.5 backdrop-blur-sm sm:p-6"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-3xl dark:border-slate-800 dark:bg-slate-900">
        {/* Sticky Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:gap-4 sm:px-8 sm:py-5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-200">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="create-workspace-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                {isEdit ? 'Edit Workspace Listing' : 'Create Workspace Listing'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {isEdit
                  ? `Updating "${workspace.name}". Changes apply right away.`
                  : 'All fields marked with * are required. New listings are reviewed by an admin before publishing.'}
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
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6 sm:px-8">
            <AlertBanner variant="error">{errorMsg}</AlertBanner>

            {/* Basic Details */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Basic Details
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Workspace Name *" htmlFor="ws-modal-name">
                  <input
                    id="ws-modal-name"
                    name="name"
                    required
                    placeholder="e.g. Indiranagar Innovation Loft"
                    className={inputClassName}
                    value={draft.name}
                    onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                  />
                </FormField>

                <FormField label="Workspace Type *" htmlFor="ws-modal-type">
                  <CustomSelect
                    id="ws-modal-type"
                    name="workspaceType"
                    value={draft.workspaceType}
                    onChange={(nextVal) => setDraft((d) => ({ ...d, workspaceType: nextVal }))}
                    options={workspaceTypes.map((t) => ({ value: t.value, label: t.label }))}
                    placeholder="Select workspace type"
                  />
                </FormField>
              </div>
            </div>

            {/* Location */}
            <div className="space-y-4 border-t border-slate-100 pt-5 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Location
              </h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-3">
                  <FormField label="Street Address *" htmlFor="ws-modal-street">
                    <input
                      id="ws-modal-street"
                      name="street"
                      required
                      placeholder="e.g. 742, 100 Feet Road, HAL 2nd Stage"
                      className={inputClassName}
                      value={draft.street}
                      onChange={(e) => setDraft((d) => ({ ...d, street: e.target.value }))}
                    />
                  </FormField>
                </div>

                <FormField label="City *" htmlFor="ws-modal-city">
                  <input
                    id="ws-modal-city"
                    name="city"
                    required
                    placeholder="e.g. Bengaluru"
                    className={inputClassName}
                    value={draft.city}
                    onChange={(e) => setDraft((d) => ({ ...d, city: e.target.value }))}
                  />
                </FormField>

                <FormField label="State *" htmlFor="ws-modal-state">
                  <input
                    id="ws-modal-state"
                    name="state"
                    required
                    placeholder="e.g. Karnataka"
                    className={inputClassName}
                    value={draft.state}
                    onChange={(e) => setDraft((d) => ({ ...d, state: e.target.value }))}
                  />
                </FormField>

                <FormField label="Country" htmlFor="ws-modal-country">
                  <input
                    id="ws-modal-country"
                    name="country"
                    readOnly
                    value="India"
                    className={`${inputClassName} opacity-75`}
                  />
                </FormField>
              </div>
            </div>

            {/* Capacity & Pricing */}
            <div className="space-y-4 border-t border-slate-100 pt-5 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Capacity &amp; Pricing (INR ₹)
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <FormField
                  label="Total Area (sq. ft.) *"
                  htmlFor="ws-modal-area"
                  hint="Minimum 20 sq. ft."
                >
                  <input
                    id="ws-modal-area"
                    name="totalAreaSqFt"
                    type="number"
                    min={20}
                    required
                    placeholder="500"
                    className={inputClassName}
                    value={draft.totalAreaSqFt}
                    onChange={(e) => setDraft((d) => ({ ...d, totalAreaSqFt: e.target.value }))}
                  />
                </FormField>

                <FormField
                  label="Seating Capacity *"
                  htmlFor="ws-modal-capacity"
                  hint="Total available seats"
                >
                  <input
                    id="ws-modal-capacity"
                    name="seatingCapacity"
                    type="number"
                    min={1}
                    required
                    placeholder="10"
                    className={inputClassName}
                    value={draft.seatingCapacity}
                    onChange={(e) => setDraft((d) => ({ ...d, seatingCapacity: e.target.value }))}
                  />
                </FormField>

                <FormField
                  label="Hourly Rate (INR ₹) *"
                  htmlFor="ws-modal-hourly"
                  hint="Per seat, per hour"
                >
                  <input
                    id="ws-modal-hourly"
                    name="hourlyRate"
                    type="number"
                    min={0}
                    required
                    placeholder="250"
                    className={inputClassName}
                    value={draft.hourlyRate}
                    onChange={(e) => setDraft((d) => ({ ...d, hourlyRate: e.target.value }))}
                  />
                </FormField>

                <FormField
                  label="Daily Rate (INR ₹) *"
                  htmlFor="ws-modal-daily"
                  hint="Full day pass (8+ hrs)"
                >
                  <input
                    id="ws-modal-daily"
                    name="dailyRate"
                    type="number"
                    min={0}
                    required
                    placeholder="1500"
                    className={inputClassName}
                    value={draft.dailyRate}
                    onChange={(e) => setDraft((d) => ({ ...d, dailyRate: e.target.value }))}
                  />
                </FormField>

                <FormField
                  label="Monthly Rate (INR ₹)"
                  htmlFor="ws-modal-monthly"
                  hint="Optional monthly pass"
                >
                  <input
                    id="ws-modal-monthly"
                    name="monthlyRate"
                    type="number"
                    min={0}
                    placeholder="e.g. 12000"
                    className={inputClassName}
                    value={draft.monthlyRate}
                    onChange={(e) => setDraft((d) => ({ ...d, monthlyRate: e.target.value }))}
                  />
                </FormField>
              </div>
            </div>

            {/* Description */}
            <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
              <FormField
                label="Workspace Description *"
                htmlFor="ws-modal-description"
                hint="Minimum 20 characters. Highlight seating, atmosphere, and nearby landmarks."
              >
                <textarea
                  id="ws-modal-description"
                  name="description"
                  required
                  minLength={20}
                  rows={3}
                  placeholder="Describe your workspace, facilities, atmosphere, and access details…"
                  className={inputClassName}
                  value={draft.description}
                  onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                />
              </FormField>
            </div>

            {/* Workspace Images */}
            <div className="space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Workspace Images ({existingImages.length + selectedImages.length}/{MAX_IMAGES})
                </label>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  JPG, PNG, or WEBP · Max 5 MB each · First photo becomes cover
                </span>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  addFiles(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-6 text-center transition ${
                  isDragging
                    ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-500/10'
                    : 'border-slate-300 bg-slate-50/50 hover:border-brand-400 hover:bg-brand-50/30 dark:border-slate-700 dark:bg-slate-800/30 dark:hover:border-brand-500/60'
                }`}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm dark:bg-slate-800 dark:text-brand-300">
                  <ImagePlus className="h-5 w-5" />
                </span>
                <p className="mt-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Click to upload or drag &amp; drop images
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Showcase desks, cabins, meeting rooms, and amenities
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={
                    submitting || existingImages.length + selectedImages.length >= MAX_IMAGES
                  }
                  onChange={(e) => {
                    addFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
              </div>

              {existingImages.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Current Photos ({existingImages.length})
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
                    {existingImages.map((img) => {
                      const isBusy = imgBusyId === img._id;
                      return (
                        <div
                          key={img._id}
                          className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                        >
                          <img
                            src={img.url}
                            alt={img.caption || workspace?.name || 'Workspace'}
                            className="h-full w-full object-cover"
                          />
                          {img.isPrimary ? (
                            <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white shadow">
                              <Star className="h-2.5 w-2.5 fill-white" />
                              Cover
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleSetExistingCover(img._id)}
                              className="absolute left-1.5 top-1.5 rounded-full bg-slate-900/75 px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 transition hover:bg-brand-600 group-hover:opacity-100 disabled:opacity-50"
                            >
                              Set cover
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDeleteExistingImage(img._id)}
                            aria-label="Delete saved image"
                            className="absolute right-1.5 top-1.5 rounded-full bg-slate-900/75 p-1 text-white transition hover:bg-rose-600 disabled:opacity-50"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Trash2 className="h-3 w-3" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {selectedImages.length > 0 && (
                <div className="space-y-2">
                  {existingImages.length > 0 && (
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      New Photos to Upload ({selectedImages.length})
                    </p>
                  )}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
                  {selectedImages.map((img, idx) => (
                    <div
                      key={img.id}
                      className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <img
                        src={img.previewUrl}
                        alt={`Preview ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />

                      {idx === 0 && existingImages.length === 0 ? (
                        <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white shadow">
                          <Star className="h-2.5 w-2.5 fill-white" />
                          Cover
                        </span>
                      ) : existingImages.length === 0 ? (
                        <button
                          type="button"
                          onClick={() => makeCover(img.id)}
                          title="Set as cover photo"
                          className="absolute left-1.5 top-1.5 rounded-full bg-slate-900/75 px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 transition hover:bg-brand-600 group-hover:opacity-100"
                        >
                          Set cover
                        </button>
                      ) : null}

                      <button
                        type="button"
                        onClick={() => removeImage(img.id)}
                        aria-label="Remove image"
                        className="absolute right-1.5 top-1.5 rounded-full bg-slate-900/75 p-1 text-white transition hover:bg-rose-600"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  </div>
                </div>
              )}
            </div>

            {/* Environment Tags */}
            {environmentTags.length > 0 && (
              <div className="space-y-2.5 border-t border-slate-100 pt-5 dark:border-slate-800">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Environment Tags ({draft.environmentTags.length} selected)
                </label>
                <div className="flex flex-wrap gap-2">
                  {environmentTags.map((tag) => {
                    const selected = draft.environmentTags.includes(tag.value);
                    return (
                      <button
                        key={tag.value}
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            environmentTags: selected
                              ? d.environmentTags.filter((x) => x !== tag.value)
                              : [...d.environmentTags, tag.value],
                          }))
                        }
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                          selected
                            ? 'border-sky-600 bg-sky-50 text-sky-700 dark:border-sky-500 dark:bg-sky-500/20 dark:text-sky-100'
                            : 'border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        {tag.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Amenities */}
            <div className="space-y-2.5 border-t border-slate-100 pt-5 dark:border-slate-800">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Amenities ({draft.amenities.length} selected)
              </label>
              <div className="flex flex-wrap gap-2">
                {amenities.map((a) => {
                  const id = String(a._id);
                  const selected = draft.amenities.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          amenities: selected
                            ? d.amenities.filter((x) => x !== id)
                            : [...d.amenities, id],
                        }))
                      }
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        selected
                          ? 'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-500/20 dark:text-brand-100'
                          : 'border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {a.name}
                    </button>
                  );
                })}
                {(workspace?.amenities || [])
                  .filter((a) => {
                    const id = String(typeof a === 'string' ? a : a?._id || '');
                    return (
                      id &&
                      draft.amenities.includes(id) &&
                      !amenities.some((active) => String(active._id) === id)
                    );
                  })
                  .map((a) => {
                    const id = String(typeof a === 'string' ? a : a._id);
                    const label = typeof a === 'object' && a?.name ? a.name : 'Archived amenity';
                    return (
                      <button
                        key={id}
                        type="button"
                        title="This amenity was deactivated by an admin. Click to remove it from this listing."
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            amenities: d.amenities.filter((x) => x !== id),
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 transition hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200"
                      >
                        {label} (Inactive)
                        <X className="h-3 w-3" />
                      </button>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* Sticky Modal Footer */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-4 sm:px-8 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting
                ? submitLabel || (isEdit ? 'Saving…' : 'Submitting…')
                : isEdit
                  ? 'Save Changes'
                  : 'Submit Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
