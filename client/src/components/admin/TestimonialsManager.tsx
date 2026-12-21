import { MessageSquarePlus, Pencil, Star, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  createAdminTestimonial,
  deleteAdminTestimonial,
  listAdminTestimonials,
  updateAdminTestimonial,
} from '../../lib/adminApi';
import { ApiError } from '../../lib/api';
import type { Testimonial } from '../../lib/types';
import { useAsyncQuery } from '../../lib/useAsyncQuery';
import { StatusNotice } from '../StatusNotice';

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

const EMPTY_REVIEW: TestimonialFormState = {
  id: null,
  clientName: '',
  projectLabel: '',
  rating: 5,
  quote: '',
  reviewDate: '',
  featured: true,
  published: true,
  displayOrder: 0,
};

export function TestimonialsManager() {
  const [editor, setEditor] = useState<TestimonialFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, error, loading, retry } = useAsyncQuery('admin:testimonials', (signal) =>
    listAdminTestimonials(0, 50, signal)
  );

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

    const payload = {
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-stone-900">Client Testimonials</h2>
          <p className="text-xs text-stone-500">Manage featured slider and public client reviews.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setActionError(null);
            setEditor({ ...EMPTY_REVIEW });
          }}
          className="inline-flex items-center gap-2 rounded-full bg-brand-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-900"
        >
          <MessageSquarePlus className="h-4 w-4" />
          Add Testimonial
        </button>
      </div>

      {actionError && !editor && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-stone-200" />
      ) : error ? (
        <StatusNotice variant="error" title="Unable to Load Testimonials" message={error} onRetry={retry} />
      ) : !data || data.content.length === 0 ? (
        <StatusNotice
          variant="empty"
          title="No Testimonials Added Yet"
          message="Add verified client feedback to display on the homepage and /testimonials."
        />
      ) : (
        <div className="divide-y divide-stone-100 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          {data.content.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-sm font-semibold text-stone-900">
                    {item.clientName}
                  </p>
                  <span className="inline-flex items-center gap-0.5 text-xs text-amber-500">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {item.rating}
                  </span>
                  {item.featured && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                      Featured
                    </span>
                  )}
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-stone-600">&ldquo;{item.quote}&rdquo;</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-brand-800 hover:bg-brand-100/50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(item.id)}
                  className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editor && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Testimonial editor"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h3 className="font-display text-lg font-bold text-stone-900">
                {editor.id === null ? 'Add Testimonial' : 'Edit Testimonial'}
              </h3>
              <button
                type="button"
                onClick={() => setEditor(null)}
                aria-label="Close testimonial editor"
                className="rounded-lg p-1 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {actionError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {actionError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editor.clientName}
                    onChange={(e) => setEditor({ ...editor, clientName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase">
                    Project Label
                  </label>
                  <input
                    type="text"
                    value={editor.projectLabel}
                    onChange={(e) => setEditor({ ...editor, projectLabel: e.target.value })}
                    placeholder="e.g. 1 Kanal House, Islamabad"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase">
                    Rating (1-5)
                  </label>
                  <select
                    value={editor.rating}
                    onChange={(e) => setEditor({ ...editor, rating: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase">
                    Review Date
                  </label>
                  <input
                    type="text"
                    value={editor.reviewDate}
                    onChange={(e) => setEditor({ ...editor, reviewDate: e.target.value })}
                    placeholder="2026"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={editor.displayOrder}
                    onChange={(e) =>
                      setEditor({ ...editor, displayOrder: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase">
                  Quote *
                </label>
                <textarea
                  required
                  rows={4}
                  value={editor.quote}
                  onChange={(e) => setEditor({ ...editor, quote: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-6">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-stone-800">
                  <input
                    type="checkbox"
                    checked={editor.published}
                    onChange={(e) => setEditor({ ...editor, published: e.target.checked })}
                    className="h-4 w-4 rounded border-stone-300 text-brand-800"
                  />
                  Published
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-stone-800">
                  <input
                    type="checkbox"
                    checked={editor.featured}
                    onChange={(e) => setEditor({ ...editor, featured: e.target.checked })}
                    className="h-4 w-4 rounded border-stone-300 text-brand-800"
                  />
                  Featured
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-stone-200 pt-4">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="rounded-full border border-stone-300 px-5 py-2 text-xs font-semibold text-stone-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-brand-800 px-6 py-2 text-xs font-semibold text-white hover:bg-brand-900 disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Testimonial'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
