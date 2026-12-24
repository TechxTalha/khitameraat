import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  MessageSquarePlus,
  Pencil,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  createAdminTestimonial,
  deleteAdminTestimonial,
  listAdminTestimonials,
  updateAdminTestimonial,
} from '../../lib/adminApi';
import { ApiError } from '../../lib/api';
import type { Testimonial, TestimonialInput } from '../../lib/types';
import {
  MIN_HOMEPAGE_TESTIMONIALS,
  selectHomepageTestimonials,
} from '../../lib/testimonials';
import { useAsyncQuery } from '../../lib/useAsyncQuery';
import { StatusNotice } from '../StatusNotice';
import {
  ADMIN_BTN_DANGER,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_ERROR_BANNER,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_LIST_CLASS,
  ADMIN_MODAL_BACKDROP,
  ADMIN_MODAL_HEADER,
  ADMIN_MODAL_PANEL,
  ADMIN_SELECT_CLASS,
  ADMIN_SKELETON_CLASS,
  ADMIN_SUCCESS_BANNER,
} from './adminUi';

interface TestimonialFormState {
  id: number | null;
  clientName: string;
  projectLabel: string;
  rating: number;
  quote: string;
  reviewDate: string;
  featured: boolean;
  published: boolean;
  displayOrder: number;
}

function buildPayloadFromRecord(
  item: Testimonial,
  overrides: Partial<TestimonialInput> = {}
): TestimonialInput {
  return {
    clientName: item.clientName.trim(),
    projectLabel: item.projectLabel?.trim() || undefined,
    rating: item.rating,
    quote: item.quote.trim(),
    reviewDate: item.reviewDate?.trim() || undefined,
    featured: item.featured,
    published: item.published,
    displayOrder: item.displayOrder,
    ...overrides,
  };
}

/** Client review manager linked with the homepage >=6 featured sequence and /testimonials archive. */
export function TestimonialsManager() {
  const [editor, setEditor] = useState<TestimonialFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, error, loading, retry } = useAsyncQuery('admin:testimonials', (signal) =>
    listAdminTestimonials(0, 100, signal)
  );

  const items = data?.content ?? [];
  const publishedItems = items.filter((item) => item.published);
  const featuredPublishedCount = publishedItems.filter((item) => item.featured).length;
  const activeHomepageQueue = selectHomepageTestimonials(publishedItems);
  const homepageSlotById = new Map<number, number>();
  activeHomepageQueue.forEach((item, idx) => {
    homepageSlotById.set(item.id, idx + 1);
  });

  const openCreate = () => {
    setActionError(null);
    const maxOrder = items.reduce((max, item) => Math.max(max, item.displayOrder), 0);
    setEditor({
      id: null,
      clientName: '',
      projectLabel: '',
      rating: 5,
      quote: '',
      reviewDate: '',
      featured: true,
      published: true,
      displayOrder: maxOrder + 1,
    });
  };

  const openEdit = (item: Testimonial) => {
    setActionError(null);
    setEditor({
      id: item.id,
      clientName: item.clientName,
      projectLabel: item.projectLabel ?? '',
      rating: item.rating,
      quote: item.quote,
      reviewDate: item.reviewDate ?? '',
      featured: item.featured,
      published: item.published,
      displayOrder: item.displayOrder,
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    setSaving(true);
    setActionError(null);

    const payload: TestimonialInput = {
      clientName: editor.clientName.trim(),
      projectLabel: editor.projectLabel.trim() || undefined,
      rating: editor.rating,
      quote: editor.quote.trim(),
      reviewDate: editor.reviewDate.trim() || undefined,
      featured: editor.featured,
      published: editor.published,
      displayOrder: editor.displayOrder,
    };

    try {
      if (editor.id === null) {
        await createAdminTestimonial(payload);
      } else {
        await updateAdminTestimonial(editor.id, payload);
      }
      setEditor(null);
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to save testimonial.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (
    item: Testimonial,
    field: 'featured' | 'published'
  ) => {
    setActionError(null);
    setBusyId(item.id);
    try {
      await updateAdminTestimonial(
        item.id,
        buildPayloadFromRecord(item, { [field]: !item[field] })
      );
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : `Unable to update ${field} state.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;

    setActionError(null);
    setBusyId(items[index].id);

    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);

    try {
      // Assign clean 1-based sequential order numbers so moves work deterministically even if prior values tied
      const updates = reordered
        .map((entry, idx) => ({ entry, nextOrder: idx + 1 }))
        .filter(({ entry, nextOrder }) => entry.displayOrder !== nextOrder);

      await Promise.all(
        updates.map(({ entry, nextOrder }) =>
          updateAdminTestimonial(entry.id, buildPayloadFromRecord(entry, { displayOrder: nextOrder }))
        )
      );
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to reorder testimonials.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this testimonial?')) return;
    setActionError(null);
    try {
      await deleteAdminTestimonial(id);
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to delete testimonial.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sand-border pb-4">
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-700">
            Client Reviews
          </span>
          <h2 className="mt-1 font-display text-2xl font-semibold text-stone-900">
            Client Testimonials
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Sequence featured reviews for the Home Screen ({MIN_HOMEPAGE_TESTIMONIALS}+ recommended);
            all published reviews also appear on /testimonials.
          </p>
        </div>
        <button type="button" onClick={openCreate} className={ADMIN_BTN_PRIMARY}>
          <MessageSquarePlus className="h-4 w-4" />
          Add Testimonial
        </button>
      </div>

      {/* Live Homepage Sequence Status Banner */}
      {!loading && !error && items.length > 0 && (
        <div
          className={
            featuredPublishedCount >= MIN_HOMEPAGE_TESTIMONIALS
              ? ADMIN_SUCCESS_BANNER
              : 'rounded-sm border border-amber-300 bg-amber-50/90 px-4 py-3 text-xs font-medium text-amber-950'
          }
        >
          {featuredPublishedCount >= MIN_HOMEPAGE_TESTIMONIALS ? (
            <>
              Home Screen Linked: <strong>{featuredPublishedCount}</strong> featured &amp; published
              reviews are active in sequence (Home Slot 01 &ndash;{' '}
              {String(featuredPublishedCount).padStart(2, '0')}). Remaining published reviews
              align on the standalone <code>/testimonials</code> page.
            </>
          ) : (
            <>
              <strong>{featuredPublishedCount}</strong> of {MIN_HOMEPAGE_TESTIMONIALS} recommended
              reviews are currently featured &amp; published. Feature at least{' '}
              {MIN_HOMEPAGE_TESTIMONIALS} entries below to lock your homepage lineup explicitly
              (remaining published reviews currently backfill Home Slots automatically).
            </>
          )}
        </div>
      )}

      {actionError && !editor && <div className={ADMIN_ERROR_BANNER}>{actionError}</div>}

      {loading ? (
        <div className={`h-48 ${ADMIN_SKELETON_CLASS}`} />
      ) : error ? (
        <StatusNotice variant="error" title="Unable to Load Testimonials" message={error} onRetry={retry} />
      ) : items.length === 0 ? (
        <StatusNotice
          variant="empty"
          title="No Testimonials Added Yet"
          message="Add verified client feedback to display on the homepage and /testimonials."
        />
      ) : (
        <div className={ADMIN_LIST_CLASS}>
          {items.map((item, idx) => {
            const homeSlot = homepageSlotById.get(item.id);
            const isBusy = busyId === item.id;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-brand-50/45 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <div className="flex shrink-0 flex-col items-center gap-1 pt-0.5">
                    <span className="font-display text-lg font-semibold italic text-stone-500">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-stone-400">
                      Ord {item.displayOrder}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-lg font-semibold leading-tight text-stone-900">
                        {item.clientName}
                      </p>
                      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-brass-500">
                        <Star className="h-3.5 w-3.5 fill-brass-500" />
                        {item.rating}
                      </span>
                      {homeSlot && (
                        <span
                          className={`rounded-sm px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                            item.featured
                              ? 'bg-brand-100 text-brand-900'
                              : 'border border-amber-300 bg-amber-50 text-amber-900'
                          }`}
                        >
                          Home {String(homeSlot).padStart(2, '0')}
                          {!item.featured ? ' (Backfill)' : ''}
                        </span>
                      )}
                      {item.featured && (
                        <span className="rounded-sm border border-brass-500/35 bg-travertine px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brass-500">
                          Featured
                        </span>
                      )}
                      {!item.published && (
                        <span className="rounded-sm bg-travertine px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-600">
                          Hidden
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-1 font-display text-base italic text-stone-600">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0 || isBusy}
                    onClick={() => void handleMove(idx, -1)}
                    aria-label={`Move ${item.clientName} earlier`}
                    title="Move earlier in sequence"
                    className="rounded-sm border border-sand-border bg-white p-2 text-stone-700 transition-colors hover:border-brand-700 disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1 || isBusy}
                    onClick={() => void handleMove(idx, 1)}
                    aria-label={`Move ${item.clientName} later`}
                    title="Move later in sequence"
                    className="rounded-sm border border-sand-border bg-white p-2 text-stone-700 transition-colors hover:border-brand-700 disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleQuickToggle(item, 'featured')}
                    className={ADMIN_BTN_SECONDARY}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        item.featured ? 'fill-brass-500 text-brass-500' : 'text-stone-400'
                      }`}
                    />
                    {item.featured ? 'Unfeature' : 'Feature'}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleQuickToggle(item, 'published')}
                    className={ADMIN_BTN_SECONDARY}
                  >
                    {item.published ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Hide
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Publish
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className={ADMIN_BTN_SECONDARY}
                  >
                    <Pencil className="h-3.5 w-3.5 text-brand-700" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item.id)}
                    className={ADMIN_BTN_DANGER}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editor && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Testimonial editor"
          className={ADMIN_MODAL_BACKDROP}
        >
          <form onSubmit={handleSave} className={`${ADMIN_MODAL_PANEL} max-w-xl`}>
            <div className={ADMIN_MODAL_HEADER}>
              <div>
                <span className="block text-[9.5px] font-semibold uppercase tracking-[0.22em] text-brand-700">
                  Client Record
                </span>
                <h3 className="mt-0.5 font-display text-xl font-semibold text-stone-900">
                  {editor.id === null ? 'Add Testimonial' : 'Edit Testimonial'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditor(null)}
                aria-label="Close testimonial editor"
                className="rounded-sm p-1.5 text-stone-500 transition-colors hover:bg-travertine hover:text-stone-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              {actionError && <div className={ADMIN_ERROR_BANNER}>{actionError}</div>}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Client Name *</label>
                  <input
                    type="text"
                    required
                    value={editor.clientName}
                    onChange={(e) => setEditor({ ...editor, clientName: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Project Label</label>
                  <input
                    type="text"
                    value={editor.projectLabel}
                    onChange={(e) => setEditor({ ...editor, projectLabel: e.target.value })}
                    placeholder="e.g. 1 Kanal House, Islamabad"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Rating (1-5)</label>
                  <select
                    value={editor.rating}
                    onChange={(e) => setEditor({ ...editor, rating: Number(e.target.value) })}
                    className={ADMIN_SELECT_CLASS}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Review Date</label>
                  <input
                    type="text"
                    value={editor.reviewDate}
                    onChange={(e) => setEditor({ ...editor, reviewDate: e.target.value })}
                    placeholder="2026"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Display Order</label>
                  <input
                    type="number"
                    value={editor.displayOrder}
                    onChange={(e) =>
                      setEditor({ ...editor, displayOrder: Number(e.target.value) || 0 })
                    }
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={ADMIN_LABEL_CLASS}>Quote *</label>
                <textarea
                  required
                  rows={4}
                  value={editor.quote}
                  onChange={(e) => setEditor({ ...editor, quote: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="flex flex-wrap gap-6 border-y border-sand-border py-3.5">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-stone-800">
                  <input
                    type="checkbox"
                    checked={editor.published}
                    onChange={(e) => setEditor({ ...editor, published: e.target.checked })}
                    className="h-4 w-4 rounded-sm border-sand-border text-brand-800"
                  />
                  Published (visible on /testimonials)
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-stone-800">
                  <input
                    type="checkbox"
                    checked={editor.featured}
                    onChange={(e) => setEditor({ ...editor, featured: e.target.checked })}
                    className="h-4 w-4 rounded-sm border-sand-border text-brand-800"
                  />
                  Featured on Home Screen
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-sand-border bg-brand-50/60 px-6 py-4">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className={ADMIN_BTN_SECONDARY}
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className={ADMIN_BTN_PRIMARY}>
                {saving ? 'Saving...' : 'Save Testimonial'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
