import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  FolderPlus,
  ImagePlus,
  Pencil,
  Star,
  Trash2,
  X,
} from 'lucide-react';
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
  formatAdminLabel,
} from './adminUi';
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

/** Portfolio project manager for CRUD, publishing, cover selection, and ordered WebP galleries. */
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
    const items = data?.content ?? [];
    const maxOrder = items.reduce((max, item) => Math.max(max, item.displayOrder), 0);
    setEditor({ ...EMPTY_FORM, displayOrder: maxOrder + 1 });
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
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sand-border pb-4">
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-700">
            Portfolio Management
          </span>
          <h2 className="mt-1 font-display text-2xl font-semibold text-stone-900">
            Portfolio Projects
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Create projects, upload multi-image WebP galleries, and control public visibility.
          </p>
        </div>
        <button type="button" onClick={openCreate} className={ADMIN_BTN_PRIMARY}>
          <FolderPlus className="h-4 w-4" />
          New Project
        </button>
      </div>

      {actionError && !editor && <div className={ADMIN_ERROR_BANNER}>{actionError}</div>}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={`h-20 ${ADMIN_SKELETON_CLASS}`} />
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
        <div className={ADMIN_LIST_CLASS}>
          {data.content.map((project) => (
            <div
              key={project.id}
              className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-brand-50/45 sm:flex-row sm:items-center sm:gap-6 sm:p-5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <div className="h-15 w-22 shrink-0 overflow-hidden rounded-sm border border-sand-border bg-brand-950">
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
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg font-semibold leading-snug text-stone-900">
                    {project.title}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-stone-500">
                    <span
                      className={`shrink-0 rounded-sm px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                        project.published
                          ? 'bg-brand-100 text-brand-800'
                          : 'bg-travertine text-stone-600'
                      }`}
                    >
                      {project.published ? 'Published' : 'Draft'}
                    </span>
                    {project.featured && (
                      <span className="shrink-0 rounded-sm border border-brass-500/35 bg-travertine px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brass-500">
                        Featured
                      </span>
                    )}
                    <span>
                      {formatAdminLabel(project.category)} &middot;{' '}
                      {formatAdminLabel(project.status)} &middot; {project.location}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
                <button
                  type="button"
                  onClick={() => void handleTogglePublish(project)}
                  className={ADMIN_BTN_SECONDARY}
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
                  className={ADMIN_BTN_SECONDARY}
                >
                  <Pencil className="h-3.5 w-3.5 text-brand-700" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(project.id)}
                  className={ADMIN_BTN_DANGER}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}

          {data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 bg-brand-50/50 py-3.5">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className={ADMIN_BTN_SECONDARY}
              >
                Previous
              </button>
              <span className="text-xs font-medium text-stone-600">
                Page {data.page + 1} of {data.totalPages}
              </span>
              <button
                type="button"
                disabled={data.last}
                onClick={() => setPage((p) => p + 1)}
                className={ADMIN_BTN_SECONDARY}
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
          className={ADMIN_MODAL_BACKDROP}
        >
          <form onSubmit={handleSave} className={`${ADMIN_MODAL_PANEL} max-w-4xl`}>
            <div className={ADMIN_MODAL_HEADER}>
              <div>
                <span className="block text-[9.5px] font-semibold uppercase tracking-[0.22em] text-brand-700">
                  Portfolio Specification
                </span>
                <h3 className="mt-0.5 font-display text-xl font-semibold text-stone-900">
                  {editor.id === null ? 'Create Project' : 'Edit Project'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditor(null)}
                aria-label="Close project editor"
                className="rounded-sm p-1.5 text-stone-500 transition-colors hover:bg-travertine hover:text-stone-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
              {actionError && <div className={ADMIN_ERROR_BANNER}>{actionError}</div>}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Title *</label>
                  <input
                    type="text"
                    required
                    value={editor.title}
                    onChange={(e) => setEditor({ ...editor, title: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>URL Slug (auto-generated if blank)</label>
                  <input
                    type="text"
                    value={editor.slug}
                    onChange={(e) => setEditor({ ...editor, slug: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid gap-4 min-[420px]:grid-cols-2 sm:grid-cols-4">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Category</label>
                  <select
                    value={editor.category}
                    onChange={(e) =>
                      setEditor({ ...editor, category: e.target.value as ProjectCategory })
                    }
                    className={ADMIN_SELECT_CLASS}
                  >
                    <option value="RESIDENTIAL">Residential</option>
                    <option value="COMMERCIAL">Commercial</option>
                    <option value="RENOVATION">Renovation</option>
                    <option value="DESIGN">Design</option>
                  </select>
                </div>

                <div>
                  <label className={ADMIN_LABEL_CLASS}>Status</label>
                  <select
                    value={editor.status}
                    onChange={(e) =>
                      setEditor({ ...editor, status: e.target.value as ProjectStatus })
                    }
                    className={ADMIN_SELECT_CLASS}
                  >
                    <option value="COMPLETED">Completed</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="UPCOMING">Upcoming</option>
                  </select>
                </div>

                <div>
                  <label className={ADMIN_LABEL_CLASS}>Plot Size / Area</label>
                  <input
                    type="text"
                    value={editor.areaLabel}
                    onChange={(e) => setEditor({ ...editor, areaLabel: e.target.value })}
                    placeholder="e.g. 1 Kanal"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={ADMIN_LABEL_CLASS}>Year</label>
                  <input
                    type="number"
                    min={1990}
                    max={2100}
                    value={editor.completionYear}
                    onChange={(e) => setEditor({ ...editor, completionYear: e.target.value })}
                    placeholder="2026"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className={ADMIN_LABEL_CLASS}>Location *</label>
                  <input
                    type="text"
                    required
                    value={editor.location}
                    onChange={(e) => setEditor({ ...editor, location: e.target.value })}
                    placeholder="e.g. Samundri, Faisalabad"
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
                <label className={ADMIN_LABEL_CLASS}>Summary *</label>
                <input
                  type="text"
                  required
                  maxLength={500}
                  value={editor.summary}
                  onChange={(e) => setEditor({ ...editor, summary: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className={ADMIN_LABEL_CLASS}>Full Description</label>
                <textarea
                  rows={3}
                  maxLength={4000}
                  value={editor.description}
                  onChange={(e) => setEditor({ ...editor, description: e.target.value })}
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
                  Published (visible publicly)
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-stone-800">
                  <input
                    type="checkbox"
                    checked={editor.featured}
                    onChange={(e) => setEditor({ ...editor, featured: e.target.checked })}
                    className="h-4 w-4 rounded-sm border-sand-border text-brand-800"
                  />
                  Featured on Homepage
                </label>
              </div>

              {/* Project Gallery + Upload */}
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-lg font-semibold text-stone-900">
                      Project Gallery ({editor.gallery.length})
                    </h4>
                    <p className="text-xs text-stone-500">
                      Upload new photos directly or select from Media Storage, then order &amp;
                      pick cover.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className={ADMIN_BTN_SECONDARY}
                  >
                    <ImagePlus className="h-3.5 w-3.5 text-brand-700" />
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
                          className="flex flex-col gap-3 rounded-sm border border-sand-border bg-brand-50/75 p-3 sm:flex-row sm:items-center"
                        >
                          <img
                            src={mediaUrl(item.media.thumbUrl)}
                            width={item.media.thumbWidth}
                            height={item.media.thumbHeight}
                            alt={item.media.originalFilename}
                            className="h-16 w-24 shrink-0 rounded-sm border border-sand-border object-cover"
                          />
                          <div className="min-w-0 flex-1">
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
                              className="w-full rounded-sm border border-sand-border bg-white px-3 py-1.5 text-xs outline-none focus:border-brand-700"
                            />
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center justify-between gap-1.5 sm:flex-nowrap sm:justify-end">
                            <button
                              type="button"
                              onClick={() => setEditor({ ...editor, coverMediaId: item.media.id })}
                              className={`inline-flex items-center gap-1 rounded-sm border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                                isCover
                                  ? 'border-brass-500/50 bg-travertine text-brass-500'
                                  : 'border-sand-border bg-white text-stone-700 hover:border-brand-700'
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
                              className="rounded-sm border border-sand-border bg-white p-1.5 text-stone-700 hover:border-brand-700 disabled:opacity-35"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === editor.gallery.length - 1}
                              onClick={() => moveGalleryItem(idx, 1)}
                              aria-label="Move image down"
                              className="rounded-sm border border-sand-border bg-white p-1.5 text-stone-700 hover:border-brand-700 disabled:opacity-35"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeGalleryItem(item.media.id)}
                              aria-label="Remove image from gallery"
                              className="rounded-sm border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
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

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-sand-border bg-brand-50/60 px-4 py-3.5 sm:px-6 sm:py-4">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className={ADMIN_BTN_SECONDARY}
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className={ADMIN_BTN_PRIMARY}>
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
