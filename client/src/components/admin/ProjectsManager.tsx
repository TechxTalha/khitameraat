import { ArrowDown, ArrowUp, Eye, EyeOff, FolderPlus, ImagePlus, Pencil, Star, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  createAdminProject,
  deleteAdminProject,
  getAdminProject,
  listAdminProjects,
  toggleProjectPublish,
  updateAdminProject,
} from '../../lib/adminApi';
import { ApiError, mediaUrl } from '../../lib/api';
import type {
  MediaAsset,
  ProjectCategory,
  ProjectStatus,
  ProjectSummary,
  ProjectUpsertInput,
} from '../../lib/types';
import { useAsyncQuery } from '../../lib/useAsyncQuery';
import { StatusNotice } from '../StatusNotice';
import { MediaPickerModal } from './MediaPickerModal';
import { MediaUploadZone } from './MediaUploadZone';

interface EditableGalleryItem {
  media: MediaAsset;
  caption: string;
}

interface ProjectFormState {
  id: number | null;
  title: string;
  slug: string;
  category: ProjectCategory;
  status: ProjectStatus;
  location: string;
  areaLabel: string;
  completionYear: string;
  summary: string;
  description: string;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  coverMediaId: number | null;
  gallery: EditableGalleryItem[];
}

const EMPTY_FORM: ProjectFormState = {
  id: null,
  title: '',
  slug: '',
  category: 'RESIDENTIAL',
  status: 'COMPLETED',
  location: '',
  areaLabel: '',
  completionYear: '',
  summary: '',
  description: '',
  featured: false,
  published: true,
  displayOrder: 0,
  coverMediaId: null,
  gallery: [],
};

export function ProjectsManager() {
  const [page, setPage] = useState(0);
  const [editor, setEditor] = useState<ProjectFormState | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, error, loading, retry } = useAsyncQuery(`admin:projects:${page}`, (signal) =>
    listAdminProjects(page, 20, signal)
  );

  const openCreate = () => {
    setActionError(null);
    setEditor({ ...EMPTY_FORM });
  };

  const openEdit = async (summary: ProjectSummary) => {
    setActionError(null);
    try {
      const detail = await getAdminProject(summary.id);
      setEditor({
        id: detail.id,
        title: detail.title,
        slug: detail.slug,
        category: detail.category,
        status: detail.status,
        location: detail.location,
        areaLabel: detail.areaLabel ?? '',
        completionYear: detail.completionYear ? String(detail.completionYear) : '',
        summary: detail.summary,
        description: detail.description ?? '',
        featured: detail.featured,
        published: detail.published,
        displayOrder: detail.displayOrder,
        coverMediaId: detail.coverImage?.id ?? null,
        gallery: detail.gallery.map((g) => ({
          media: g.media,
          caption: g.caption ?? '',
        })),
      });
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to load project details.');
    }
  };

  const appendMediaToGallery = (assets: MediaAsset[]) => {
    setEditor((prev) => {
      if (!prev) return prev;
      const existingIds = new Set(prev.gallery.map((g) => g.media.id));
      const newItems: EditableGalleryItem[] = assets
        .filter((a) => !existingIds.has(a.id))
        .map((a) => ({ media: a, caption: '' }));
      const nextGallery = [...prev.gallery, ...newItems];
      const nextCover = prev.coverMediaId ?? nextGallery[0]?.media.id ?? null;
      return { ...prev, gallery: nextGallery, coverMediaId: nextCover };
    });
  };

  const moveGalleryItem = (index: number, delta: -1 | 1) => {
    setEditor((prev) => {
      if (!prev) return prev;
      const target = index + delta;
      if (target < 0 || target >= prev.gallery.length) return prev;
      const copy = [...prev.gallery];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return { ...prev, gallery: copy };
    });
  };

  const removeGalleryItem = (mediaId: number) => {
    setEditor((prev) => {
      if (!prev) return prev;
      const nextGallery = prev.gallery.filter((g) => g.media.id !== mediaId);
      const nextCover =
        prev.coverMediaId === mediaId ? (nextGallery[0]?.media.id ?? null) : prev.coverMediaId;
      return { ...prev, gallery: nextGallery, coverMediaId: nextCover };
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    setSaving(true);
    setActionError(null);

    const parsedYear = editor.completionYear.trim()
      ? Number.parseInt(editor.completionYear.trim(), 10)
      : undefined;

    const payload: ProjectUpsertInput = {
      title: editor.title.trim(),
      slug: editor.slug.trim() || undefined,
      category: editor.category,
      status: editor.status,
      location: editor.location.trim(),
      areaLabel: editor.areaLabel.trim() || undefined,
      completionYear: Number.isFinite(parsedYear) ? parsedYear : undefined,
      summary: editor.summary.trim(),
      description: editor.description.trim() || undefined,
      coverMediaId: editor.coverMediaId,
      featured: editor.featured,
      published: editor.published,
      displayOrder: editor.displayOrder,
      galleryImages: editor.gallery.map((g) => ({
        mediaId: g.media.id,
        caption: g.caption.trim() || undefined,
      })),
    };

    try {
      if (editor.id === null) {
        await createAdminProject(payload);
      } else {
        await updateAdminProject(editor.id, payload);
      }
      setEditor(null);
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (project: ProjectSummary) => {
    setActionError(null);
    try {
      await toggleProjectPublish(project.id, !project.published);
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to update publish status.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this project permanently?')) return;
    setActionError(null);
    try {
      await deleteAdminProject(id);
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to delete project.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-stone-900">Portfolio Projects</h2>
          <p className="text-xs text-stone-500">
            Create projects, upload multi-image WebP galleries, and control public visibility.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-brand-800 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-900"
        >
          <FolderPlus className="h-4 w-4" />
          New Project
        </button>
      </div>

      {actionError && !editor && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-stone-200" />
          ))}
        </div>
      ) : error ? (
        <StatusNotice variant="error" title="Unable to Load Projects" message={error} onRetry={retry} />
      ) : !data || data.content.length === 0 ? (
        <StatusNotice
          variant="empty"
          title="No Projects Created Yet"
          message="Click 'New Project' to add your first construction or design showcase."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div className="divide-y divide-stone-100">
            {data.content.map((project) => (
              <div
                key={project.id}
                className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-brand-950">
                    {project.coverImage ? (
                      <img
                        src={mediaUrl(project.coverImage.thumbUrl)}
                        width={project.coverImage.thumbWidth}
                        height={project.coverImage.thumbHeight}
                        alt={project.title}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-sm font-semibold text-stone-900">
                        {project.title}
                      </p>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          project.published
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-stone-200 text-stone-700'
                        }`}
                      >
                        {project.published ? 'Published' : 'Draft'}
                      </span>
                      {project.featured && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      {project.category} &bull; {project.status} &bull; {project.location}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleTogglePublish(project)}
                    className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
                  >
                    {project.published ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Unpublish
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Publish
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => void openEdit(project)}
                    className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-brand-800 hover:bg-brand-100/50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(project.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 border-t border-stone-100 py-3">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="rounded-full border border-stone-300 px-4 py-1.5 text-xs font-medium disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-stone-600">
                Page {data.page + 1} of {data.totalPages}
              </span>
              <button
                type="button"
                disabled={data.last}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-full border border-stone-300 px-4 py-1.5 text-xs font-medium disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {/* Project Create / Edit Modal */}
      {editor && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Project editor"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <form
            onSubmit={handleSave}
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
              <h3 className="font-display text-lg font-bold text-stone-900">
                {editor.id === null ? 'Create Project' : 'Edit Project'}
              </h3>
              <button
                type="button"
                onClick={() => setEditor(null)}
                aria-label="Close project editor"
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {actionError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                  {actionError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editor.title}
                    onChange={(e) => setEditor({ ...editor, title: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase">
                    URL Slug (auto-generated if blank)
                  </label>
                  <input
                    type="text"
                    value={editor.slug}
                    onChange={(e) => setEditor({ ...editor, slug: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase">
                    Category
                  </label>
                  <select
                    value={editor.category}
                    onChange={(e) =>
                      setEditor({ ...editor, category: e.target.value as ProjectCategory })
                    }
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="RESIDENTIAL">Residential</option>
                    <option value="COMMERCIAL">Commercial</option>
                    <option value="RENOVATION">Renovation</option>
                    <option value="DESIGN">Design</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase">
                    Status
                  </label>
                  <select
                    value={editor.status}
                    onChange={(e) =>
                      setEditor({ ...editor, status: e.target.value as ProjectStatus })
                    }
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="COMPLETED">Completed</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="UPCOMING">Upcoming</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase">
                    Plot Size / Area
                  </label>
                  <input
                    type="text"
                    value={editor.areaLabel}
                    onChange={(e) => setEditor({ ...editor, areaLabel: e.target.value })}
                    placeholder="e.g. 1 Kanal"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase">
                    Year
                  </label>
                  <input
                    type="number"
                    min={1990}
                    max={2100}
                    value={editor.completionYear}
                    onChange={(e) => setEditor({ ...editor, completionYear: e.target.value })}
                    placeholder="2026"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 uppercase">
                    Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={editor.location}
                    onChange={(e) => setEditor({ ...editor, location: e.target.value })}
                    placeholder="e.g. Samundri, Faisalabad"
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
                  Summary *
                </label>
                <input
                  type="text"
                  required
                  maxLength={500}
                  value={editor.summary}
                  onChange={(e) => setEditor({ ...editor, summary: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase">
                  Full Description
                </label>
                <textarea
                  rows={3}
                  maxLength={4000}
                  value={editor.description}
                  onChange={(e) => setEditor({ ...editor, description: e.target.value })}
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
                  Published (visible publicly)
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-stone-800">
                  <input
                    type="checkbox"
                    checked={editor.featured}
                    onChange={(e) => setEditor({ ...editor, featured: e.target.checked })}
                    className="h-4 w-4 rounded border-stone-300 text-brand-800"
                  />
                  Featured on Homepage
                </label>
              </div>

              {/* Project Gallery + Upload */}
              <div className="space-y-3 border-t border-stone-200 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-sm font-bold text-stone-900">
                      Project Gallery ({editor.gallery.length})
                    </h4>
                    <p className="text-xs text-stone-500">
                      Upload new photos directly or select from the Media Library, then order &amp; pick cover.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-700 px-4 py-1.5 text-xs font-semibold text-brand-800 hover:bg-brand-100/50"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    Pick from Library
                  </button>
                </div>

                <MediaUploadZone
                  multiple
                  label="Drop project photos here to upload & add to this gallery"
                  onUploaded={appendMediaToGallery}
                />

                {editor.gallery.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    {editor.gallery.map((item, idx) => {
                      const isCover = editor.coverMediaId === item.media.id;
                      return (
                        <div
                          key={item.media.id}
                          className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-3 sm:flex-row sm:items-center"
                        >
                          <img
                            src={mediaUrl(item.media.thumbUrl)}
                            width={item.media.thumbWidth}
                            height={item.media.thumbHeight}
                            alt={item.media.originalFilename}
                            className="h-16 w-24 shrink-0 rounded-xl object-cover"
                          />
                          <div className="flex-1">
                            <input
                              type="text"
                              value={item.caption}
                              onChange={(e) => {
                                const val = e.target.value;
                                setEditor((prev) => {
                                  if (!prev) return prev;
                                  const next = prev.gallery.map((g, gi) =>
                                    gi === idx ? { ...g, caption: val } : g
                                  );
                                  return { ...prev, gallery: next };
                                });
                              }}
                              placeholder="Optional photo caption..."
                              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs"
                            />
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditor({ ...editor, coverMediaId: item.media.id })}
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                                isCover
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
                              }`}
                            >
                              <Star className={`h-3 w-3 ${isCover ? 'fill-current' : ''}`} />
                              {isCover ? 'Cover' : 'Set Cover'}
                            </button>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveGalleryItem(idx, -1)}
                              aria-label="Move image up"
                              className="rounded-lg border border-stone-300 bg-white p-1.5 text-stone-700 disabled:opacity-35"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === editor.gallery.length - 1}
                              onClick={() => moveGalleryItem(idx, 1)}
                              aria-label="Move image down"
                              className="rounded-lg border border-stone-300 bg-white p-1.5 text-stone-700 disabled:opacity-35"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeGalleryItem(item.media.id)}
                              aria-label="Remove image from gallery"
                              className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-stone-200 px-6 py-4">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="rounded-full border border-stone-300 px-5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-brand-800 px-6 py-2 text-xs font-semibold text-white hover:bg-brand-900 disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </form>

          {pickerOpen && (
            <MediaPickerModal
              multiple
              onSelect={appendMediaToGallery}
              onClose={() => setPickerOpen(false)}
            />
          )}
        </div>
      )}
    </div>
  );
}
