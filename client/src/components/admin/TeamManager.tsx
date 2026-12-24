import { ImagePlus, Pencil, Trash2, UserPlus, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  createAdminTeamMember,
  deleteAdminTeamMember,
  listAdminTeam,
  updateAdminTeamMember,
} from '../../lib/adminApi';
import { ApiError, mediaUrl } from '../../lib/api';
import type { Department, MediaAsset, TeamMember } from '../../lib/types';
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

interface TeamFormState {
  id: number | null;
  name: string;
  roleTitle: string;
  department: Department;
  bio: string;
  photo: MediaAsset | null;
  displayOrder: number;
  published: boolean;
}

const EMPTY_TEAM: TeamFormState = {
  id: null,
  name: '',
  roleTitle: '',
  department: 'LEADERSHIP',
  bio: '',
  photo: null,
  displayOrder: 0,
  published: true,
};

/** Staff directory manager for leadership, engineering, management, and architectural roles. */
export function TeamManager() {
  const [editor, setEditor] = useState<TeamFormState | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, error, loading, retry } = useAsyncQuery('admin:team', (signal) =>
    listAdminTeam(0, 50, signal)
  );

  const openEdit = (member: TeamMember) => {
    setActionError(null);
    setEditor({
      id: member.id,
      name: member.name,
      roleTitle: member.roleTitle,
      department: member.department,
      bio: member.bio ?? '',
      photo: member.photo,
      displayOrder: member.displayOrder,
      published: member.published,
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    setSaving(true);
    setActionError(null);

    const payload = {
      name: editor.name.trim(),
      roleTitle: editor.roleTitle.trim(),
      department: editor.department,
      bio: editor.bio.trim() || undefined,
      photoMediaId: editor.photo?.id ?? null,
      displayOrder: editor.displayOrder,
      published: editor.published,
    };

    try {
      if (editor.id === null) {
        await createAdminTeamMember(payload);
      } else {
        await updateAdminTeamMember(editor.id, payload);
      }
      setEditor(null);
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to save team member.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this team member?')) return;
    setActionError(null);
    try {
      await deleteAdminTeamMember(id);
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to delete team member.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sand-border pb-4">
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-700">
            Staff Profiles
          </span>
          <h2 className="mt-1 font-display text-2xl font-semibold text-stone-900">
            Team Directory
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Manage leadership, engineering, and design profiles.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setActionError(null);
            const items = data?.content ?? [];
            const maxOrder = items.reduce((max, item) => Math.max(max, item.displayOrder), 0);
            setEditor({ ...EMPTY_TEAM, displayOrder: maxOrder + 1 });
          }}
          className={ADMIN_BTN_PRIMARY}
        >
          <UserPlus className="h-4 w-4" />
          Add Member
        </button>
      </div>

      {actionError && !editor && <div className={ADMIN_ERROR_BANNER}>{actionError}</div>}

      {loading ? (
        <div className={`h-48 ${ADMIN_SKELETON_CLASS}`} />
      ) : error ? (
        <StatusNotice variant="error" title="Unable to Load Team" message={error} onRetry={retry} />
      ) : !data || data.content.length === 0 ? (
        <StatusNotice
          variant="empty"
          title="No Team Members Added Yet"
          message="Add leadership and project engineers to display on the public /team page."
        />
      ) : (
        <div className={ADMIN_LIST_CLASS}>
          {data.content.map((member) => (
            <div
              key={member.id}
              className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-brand-50/45 sm:flex-row sm:items-center sm:p-5"
            >
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-sm border border-sand-border bg-brand-950">
                  {member.photo ? (
                    <img
                      src={mediaUrl(member.photo.thumbUrl)}
                      alt={member.name}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : null}
                </div>
                <div>
                  <p className="font-display text-lg font-semibold leading-tight text-stone-900">
                    {member.name}
                  </p>
                  <p className="mt-1 text-xs text-stone-500">
                    {member.roleTitle} &middot; {formatAdminLabel(member.department)} &middot;{' '}
                    {member.published ? 'Published' : 'Hidden'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(member)}
                  className={ADMIN_BTN_SECONDARY}
                >
                  <Pencil className="h-3.5 w-3.5 text-brand-700" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(member.id)}
                  className={ADMIN_BTN_DANGER}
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
          aria-label="Team member editor"
          className={ADMIN_MODAL_BACKDROP}
        >
          <form onSubmit={handleSave} className={`${ADMIN_MODAL_PANEL} max-w-xl`}>
            <div className={ADMIN_MODAL_HEADER}>
              <div>
                <span className="block text-[9.5px] font-semibold uppercase tracking-[0.22em] text-brand-700">
                  Personnel Profile
                </span>
                <h3 className="mt-0.5 font-display text-xl font-semibold text-stone-900">
                  {editor.id === null ? 'Add Team Member' : 'Edit Team Member'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditor(null)}
                aria-label="Close team editor"
                className="rounded-sm p-1.5 text-stone-500 transition-colors hover:bg-travertine hover:text-stone-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              {actionError && <div className={ADMIN_ERROR_BANNER}>{actionError}</div>}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Name *</label>
                  <input
                    type="text"
                    required
                    value={editor.name}
                    onChange={(e) => setEditor({ ...editor, name: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Role Title *</label>
                  <input
                    type="text"
                    required
                    value={editor.roleTitle}
                    onChange={(e) => setEditor({ ...editor, roleTitle: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Department</label>
                  <select
                    value={editor.department}
                    onChange={(e) =>
                      setEditor({ ...editor, department: e.target.value as Department })
                    }
                    className={ADMIN_SELECT_CLASS}
                  >
                    <option value="LEADERSHIP">Leadership</option>
                    <option value="MANAGEMENT">Management</option>
                    <option value="ENGINEERING">Engineering</option>
                    <option value="DESIGN">Design</option>
                  </select>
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
                <label className={ADMIN_LABEL_CLASS}>Bio</label>
                <textarea
                  rows={3}
                  value={editor.bio}
                  onChange={(e) => setEditor({ ...editor, bio: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="flex items-center justify-between rounded-sm border border-sand-border bg-brand-50/75 p-3.5">
                <div className="flex items-center gap-3">
                  {editor.photo ? (
                    <img
                      src={mediaUrl(editor.photo.thumbUrl)}
                      alt={editor.name || 'Portrait'}
                      className="h-12 w-12 rounded-sm border border-sand-border object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-sm border border-sand-border bg-travertine text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                      None
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-semibold text-stone-800">Portrait Image (WebP)</p>
                    {editor.photo && (
                      <button
                        type="button"
                        onClick={() => setEditor({ ...editor, photo: null })}
                        className="text-[11px] font-medium text-red-700 hover:underline"
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className={ADMIN_BTN_SECONDARY}
                >
                  <ImagePlus className="h-3.5 w-3.5 text-brand-700" />
                  Select / Upload
                </button>
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-stone-800">
                <input
                  type="checkbox"
                  checked={editor.published}
                  onChange={(e) => setEditor({ ...editor, published: e.target.checked })}
                  className="h-4 w-4 rounded-sm border-sand-border text-brand-800"
                />
                Published publicly
              </label>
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
                {saving ? 'Saving...' : 'Save Member'}
              </button>
            </div>
          </form>

          {pickerOpen && (
            <MediaPickerModal
              multiple={false}
              onSelect={(assets) => {
                if (assets[0]) {
                  setEditor((prev) => (prev ? { ...prev, photo: assets[0] } : prev));
                }
              }}
              onClose={() => setPickerOpen(false)}
            />
          )}
        </div>
      )}
    </div>
  );
}
