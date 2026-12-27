import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Building2,
  Eye,
  EyeOff,
  ImagePlus,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  createAdminBrand,
  deleteAdminBrand,
  listAdminBrands,
  updateAdminBrand,
} from '../../lib/adminApi';
import { ApiError, mediaUrl } from '../../lib/api';
import type { MediaAsset, PartnerBrand, PartnerBrandInput } from '../../lib/types';
import { useAsyncQuery } from '../../lib/useAsyncQuery';
import { StatusNotice } from '../StatusNotice';
import {
  ADMIN_BTN_DANGER,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_ERROR_BANNER,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_LIST_CLASS,
  ADMIN_MODAL_BACKDROP,
  ADMIN_MODAL_HEADER,
  ADMIN_MODAL_PANEL,
  ADMIN_SKELETON_CLASS,
} from './adminUi';
import { MediaPickerModal } from './MediaPickerModal';

interface BrandFormState {
  id: number | null;
  name: string;
  websiteUrl: string;
  logo: MediaAsset | null;
  displayOrder: number;
  published: boolean;
}

function buildPayload(item: PartnerBrand, overrides: Partial<PartnerBrandInput> = {}): PartnerBrandInput {
  return {
    name: item.name.trim(),
    websiteUrl: item.websiteUrl?.trim() || undefined,
    logoMediaId: item.logo?.id ?? 0,
    displayOrder: item.displayOrder,
    published: item.published,
    ...overrides,
  };
}

/**
 * Admin manager for collaborating brands / client logos shown in the homepage moving marquee bar.
 */
export function PartnerBrandsManager() {
  const [editor, setEditor] = useState<BrandFormState | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PartnerBrand | null>(null);

  const { data, error, loading, retry } = useAsyncQuery('admin:brands', (signal) =>
    listAdminBrands(0, 100, signal)
  );

  const items = data?.content ?? [];
  const publishedCount = items.filter((item) => item.published).length;

  const openCreate = () => {
    setActionError(null);
    const maxOrder = items.reduce((max, item) => Math.max(max, item.displayOrder), 0);
    setEditor({
      id: null,
      name: '',
      websiteUrl: '',
      logo: null,
      displayOrder: maxOrder + 1,
      published: true,
    });
  };

  const openEdit = (brand: PartnerBrand) => {
    setActionError(null);
    setEditor({
      id: brand.id,
      name: brand.name,
      websiteUrl: brand.websiteUrl ?? '',
      logo: brand.logo,
      displayOrder: brand.displayOrder,
      published: brand.published,
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    if (!editor.logo) {
      setActionError('Please upload or choose a brand logo image before saving.');
      return;
    }

    setSaving(true);
    setActionError(null);

    const payload: PartnerBrandInput = {
      name: editor.name.trim(),
      websiteUrl: editor.websiteUrl.trim() || undefined,
      logoMediaId: editor.logo.id,
      displayOrder: Number(editor.displayOrder) || 0,
      published: editor.published,
    };

    try {
      if (editor.id) {
        await updateAdminBrand(editor.id, payload);
      } else {
        await createAdminBrand(payload);
      }
      setEditor(null);
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to save partner brand.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (brand: PartnerBrand) => {
    if (!brand.logo) return;
    setBusyId(brand.id);
    setActionError(null);
    try {
      await updateAdminBrand(brand.id, buildPayload(brand, { published: !brand.published }));
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to update brand visibility.');
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const item = items[index];
    const swapTarget = items[targetIdx];
    if (!item.logo) return;

    setBusyId(item.id);
    setActionError(null);
    try {
      await updateAdminBrand(
        item.id,
        buildPayload(item, { displayOrder: swapTarget.displayOrder })
      );
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to reorder partner brand.');
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    setActionError(null);
    try {
      await deleteAdminBrand(deleteTarget.id);
      setDeleteTarget(null);
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to delete partner brand.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-sand-border pb-4 sm:flex-row sm:items-end">
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-700">
            Collaborations &amp; Partners
          </span>
          <h2 className="mt-1 font-display text-2xl font-semibold text-stone-900">
            Partner Brand Logos ({data?.totalElements ?? 0})
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Logos uploaded and published here scroll automatically in a marquee bar on the homepage.{' '}
            {publishedCount === 0
              ? 'Because none are published right now, the bar stays completely hidden on the live site.'
              : `${publishedCount} active ${publishedCount === 1 ? 'logo' : 'logos'} shown in the public marquee bar.`}
          </p>
        </div>

        <button type="button" onClick={openCreate} className={ADMIN_BTN_PRIMARY}>
          <Plus className="h-4 w-4 text-brand-300" />
          <span>Add Brand Logo</span>
        </button>
      </div>

      {actionError && <div className={ADMIN_ERROR_BANNER}>{actionError}</div>}

      {loading ? (
        <div className={`h-44 ${ADMIN_SKELETON_CLASS}`} />
      ) : error ? (
        <StatusNotice
          variant="error"
          title="Unable to Load Partner Brands"
          message={error}
          onRetry={retry}
        />
      ) : items.length === 0 ? (
        <div className={`${ADMIN_CARD_CLASS} p-6 text-center sm:p-10`}>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-sm border border-sand-border bg-brand-50 text-brand-700">
            <Building2 className="h-5 w-5" />
          </div>
          <h3 className="mt-3 font-display text-xl font-semibold text-stone-900">
            No Partner Brands Added Yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-stone-500">
            When KHI Tameraat partners with commercial developers, material suppliers, or corporate clients, upload their transparent PNG or WebP logos here — the moving brand bar will appear automatically on the homepage.
          </p>
          <button type="button" onClick={openCreate} className={`mt-5 ${ADMIN_BTN_PRIMARY}`}>
            <ImagePlus className="h-4 w-4 text-brand-300" />
            <span>Upload First Brand Logo</span>
          </button>
        </div>
      ) : (
        <div className={ADMIN_LIST_CLASS}>
          {items.map((brand, idx) => (
            <div
              key={brand.id}
              className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
            >
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-16 w-28 shrink-0 items-center justify-center rounded-sm border border-sand-border bg-brand-50 p-2">
                  {brand.logo ? (
                    <img
                      src={mediaUrl(brand.logo.thumbUrl || brand.logo.url)}
                      alt={brand.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <Building2 className="h-5 w-5 text-stone-400" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex rounded-sm border border-sand-border bg-travertine px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-700">
                      #{brand.displayOrder}
                    </span>
                    <h3 className="truncate font-display text-lg font-semibold text-stone-900">
                      {brand.name}
                    </h3>
                    <span
                      className={`rounded-sm border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                        brand.published
                          ? 'border-brand-600/30 bg-brand-100/75 text-brand-900'
                          : 'border-sand-border bg-travertine/70 text-stone-500'
                      }`}
                    >
                      {brand.published ? 'Live in Bar' : 'Hidden'}
                    </span>
                  </div>

                  {brand.websiteUrl && (
                    <a
                      href={brand.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"
                    >
                      <span className="truncate">{brand.websiteUrl}</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0" />
                    </a>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                <button
                  type="button"
                  title="Move earlier"
                  disabled={idx === 0 || busyId === brand.id}
                  onClick={() => void handleMove(idx, -1)}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border border-sand-border bg-white text-stone-600 transition-colors hover:border-brand-700 hover:text-brand-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Move later"
                  disabled={idx === items.length - 1 || busyId === brand.id}
                  onClick={() => void handleMove(idx, 1)}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border border-sand-border bg-white text-stone-600 transition-colors hover:border-brand-700 hover:text-brand-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={busyId === brand.id}
                  onClick={() => void handleTogglePublished(brand)}
                  className={ADMIN_BTN_SECONDARY}
                >
                  {brand.published ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Show</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(brand)}
                  className={ADMIN_BTN_SECONDARY}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  disabled={busyId === brand.id}
                  onClick={() => setDeleteTarget(brand)}
                  className={ADMIN_BTN_DANGER}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Brand Modal */}
      {editor && (
        <div
          className={ADMIN_MODAL_BACKDROP}
          role="dialog"
          aria-modal="true"
          aria-labelledby="brand-modal-title"
        >
          <form onSubmit={handleSave} className={`${ADMIN_MODAL_PANEL} max-w-lg`}>
            <div className={ADMIN_MODAL_HEADER}>
              <div>
                <span className="block text-[9.5px] font-semibold uppercase tracking-[0.22em] text-brand-700">
                  Partner Identity
                </span>
                <h3
                  id="brand-modal-title"
                  className="mt-0.5 font-display text-xl font-semibold text-stone-900"
                >
                  {editor.id ? 'Edit Partner Brand' : 'Add Partner Brand'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditor(null)}
                aria-label="Close brand modal"
                className="cursor-pointer rounded-sm p-1.5 text-stone-500 transition-colors hover:bg-travertine hover:text-stone-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
              {actionError && <div className={ADMIN_ERROR_BANNER}>{actionError}</div>}

              <div>
                <label htmlFor="brand-name-input" className={ADMIN_LABEL_CLASS}>
                  Brand / Organization Name *
                </label>
                <input
                  id="brand-name-input"
                  type="text"
                  required
                  maxLength={120}
                  value={editor.name}
                  onChange={(e) => setEditor({ ...editor, name: e.target.value })}
                  placeholder="e.g., Bahria Town, Maple Leaf Cement, DHA Islamabad"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <span className={ADMIN_LABEL_CLASS}>Brand Logo Image *</span>
                <div className="mt-1.5 flex flex-col gap-3 rounded-sm border border-sand-border bg-brand-50/60 p-4 sm:flex-row sm:items-center">
                  <div className="flex h-20 w-36 shrink-0 items-center justify-center rounded-sm border border-sand-border bg-white p-2">
                    {editor.logo ? (
                      <img
                        src={mediaUrl(editor.logo.thumbUrl || editor.logo.url)}
                        alt={editor.name || 'Selected logo'}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <span className="text-[11px] text-stone-400">No logo selected</span>
                    )}
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setPickerOpen(true)}
                      className={ADMIN_BTN_SECONDARY}
                    >
                      <ImagePlus className="h-3.5 w-3.5 text-brand-700" />
                      <span>{editor.logo ? 'Change Logo' : 'Upload or Select Logo'}</span>
                    </button>
                    <p className="text-[11px] leading-snug text-stone-500">
                      Transparent PNG or WebP horizontal logos work best inside the moving marquee strip.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="brand-url-input" className={ADMIN_LABEL_CLASS}>
                    Website Link (Optional)
                  </label>
                  <input
                    id="brand-url-input"
                    type="text"
                    maxLength={500}
                    value={editor.websiteUrl}
                    onChange={(e) => setEditor({ ...editor, websiteUrl: e.target.value })}
                    placeholder="https://example.com"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="brand-order-input" className={ADMIN_LABEL_CLASS}>
                    Display Order
                  </label>
                  <input
                    id="brand-order-input"
                    type="number"
                    min={1}
                    value={editor.displayOrder}
                    onChange={(e) =>
                      setEditor({ ...editor, displayOrder: Number(e.target.value) || 1 })
                    }
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2.5 pt-1 text-xs font-medium text-stone-800">
                <input
                  type="checkbox"
                  checked={editor.published}
                  onChange={(e) => setEditor({ ...editor, published: e.target.checked })}
                  className="h-4 w-4 accent-brand-700"
                />
                <span>Show this brand logo in the live homepage moving bar</span>
              </label>
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 border-t border-sand-border bg-brand-50/60 px-4 py-3.5 sm:px-6 sm:py-4">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className={ADMIN_BTN_SECONDARY}
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className={ADMIN_BTN_PRIMARY}>
                <span>{saving ? 'Saving...' : editor.id ? 'Save Brand' : 'Create Brand'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {pickerOpen && (
        <MediaPickerModal
          multiple={false}
          onSelect={(assets) => {
            if (assets[0] && editor) {
              setEditor({ ...editor, logo: assets[0] });
              setActionError(null);
            }
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}

      {/* Delete Brand Confirmation Modal */}
      {deleteTarget && (
        <div
          className={ADMIN_MODAL_BACKDROP}
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-brand-title"
        >
          <div className={`${ADMIN_MODAL_PANEL} max-w-md`}>
            <div className={ADMIN_MODAL_HEADER}>
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-red-100 text-red-700">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-red-700">
                    Confirm Removal
                  </p>
                  <h3
                    id="delete-brand-title"
                    className="font-display text-lg font-semibold leading-tight text-stone-900"
                  >
                    Remove {deleteTarget.name}?
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                aria-label="Cancel brand deletion"
                className="cursor-pointer rounded-sm p-1 text-stone-400 transition-colors hover:bg-white hover:text-stone-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-4 sm:p-6">
              <p className="text-sm leading-relaxed text-stone-700">
                Removing <strong>{deleteTarget.name}</strong> removes it from the moving homepage brand strip. The underlying logo image remains available in Media Storage unless deleted separately.
              </p>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className={ADMIN_BTN_SECONDARY}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busyId === deleteTarget.id}
                  onClick={() => void confirmDelete()}
                  className={ADMIN_BTN_DANGER}
                >
                  {busyId === deleteTarget.id ? 'Removing...' : 'Remove Brand'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
