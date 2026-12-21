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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-stone-900">Team Directory</h2>
          <p className="text-xs text-stone-500">Manage leadership, engineering, and design profiles.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setActionError(null);
            setEditor({ ...EMPTY_TEAM });
          }}
          className="inline-flex items-center gap-2 rounded-full bg-brand-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-900"
        >
          <UserPlus className="h-4 w-4" />
          Add Member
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
        <StatusNotice variant="error" title="Unable to Load Team" message={error} onRetry={retry} />
      ) : !data || data.content.length === 0 ? (
        <StatusNotice
          variant="empty"
          title="No Team Members Added Yet"
          message="Add leadership and project engineers to display on the public /team page."
        />
      ) : (
        <div className="divide-y divide-stone-100 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          {data.content.map((member) => (
            <div
              key={member.id}
              className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-brand-900">
                  {member.photo ? (
                    <img
                      src={mediaUrl(member.photo.thumbUrl)}
                      alt={member.name}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div>
                  <p className="font-display text-sm font-semibold text-stone-900">{member.name}</p>
                  <p className="text-xs text-stone-500">
                    {member.roleTitle} &bull; {member.department} &bull;{' '}
                    {member.published ? 'Published' : 'Hidden'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(member)}
                  className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-brand-800 hover:bg-brand-100/50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(member.id)}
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
          aria-label="Team member editor"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h3 className="font-display text-lg font-bold text-stone-900">
                {editor.id === null ? 'Add Team Member' : 'Edit Team Member'}
              </h3>
              <button
                type="button"
                onClick={() => setEditor(null)}
                aria-label="Close team editor"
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
                  <label className="block text-xs font-semibold text-stone-700 uppercase">Name *</label>
                  <input
                    type="text"
                    required
                    value={editor.name}
                    onChange={(e) => setEditor({ ...editor, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase">
                    Role Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editor.roleTitle}
                    onChange={(e) => setEditor({ ...editor, roleTitle: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase">
                    Department
                  </label>
                  <select
                    value={editor.department}
                    onChange={(e) =>
                      setEditor({ ...editor, department: e.target.value as Department })
                    }
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="LEADERSHIP">Leadership</option>
                    <option value="MANAGEMENT">Management</option>
                    <option value="ENGINEERING">Engineering</option>
                    <option value="DESIGN">Design</option>
                  </select>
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
                <label className="block text-xs font-semibold text-stone-700 uppercase">Bio</label>
                <textarea
                  rows={3}
                  value={editor.bio}
                  onChange={(e) => setEditor({ ...editor, bio: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-stone-50 p-3">
                <div className="flex items-center gap-3">
                  {editor.photo ? (
                    <img
                      src={mediaUrl(editor.photo.thumbUrl)}
                      alt={editor.name || 'Portrait'}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-stone-200 text-xs text-stone-500">
                      None
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-semibold text-stone-800">Portrait Image (WebP)</p>
                    {editor.photo && (
                      <button
                        type="button"
                        onClick={() => setEditor({ ...editor, photo: null })}
                        className="text-[11px] font-medium text-red-600 hover:underline"
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand-700 px-3.5 py-1.5 text-xs font-semibold text-brand-800 hover:bg-brand-100/50"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  Select / Upload
                </button>
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-stone-800">
                <input
                  type="checkbox"
                  checked={editor.published}
                  onChange={(e) => setEditor({ ...editor, published: e.target.checked })}
                  className="h-4 w-4 rounded border-stone-300 text-brand-800"
                />
                Published publicly
              </label>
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
