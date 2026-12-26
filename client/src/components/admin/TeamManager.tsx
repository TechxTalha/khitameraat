import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  ImagePlus,
  Lock,
  Pencil,
  Plus,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import {
  createAdminTeamMember,
  createAdminTeamRole,
  deleteAdminTeamMember,
  deleteAdminTeamRole,
  listAdminTeam,
  listAdminTeamRoles,
  updateAdminTeamMember,
  updateAdminTeamRole,
} from '../../lib/adminApi';
import { ApiError, mediaUrl } from '../../lib/api';
import type { Department, MediaAsset, TeamMember, TeamRoleGroup } from '../../lib/types';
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
  linkedinUrl: string;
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
  linkedinUrl: '',
  photo: null,
  displayOrder: 0,
  published: true,
};

/** Staff directory and role category manager for the KHI Tameraat admin workspace. */
export function TeamManager() {
  const [editor, setEditor] = useState<TeamFormState | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reorderingId, setReorderingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Role category management state
  const [roleFormOpen, setRoleFormOpen] = useState(false);
  const [newRoleLabel, setNewRoleLabel] = useState('');
  const [newRoleOrder, setNewRoleOrder] = useState(2);
  const [roleSaving, setRoleSaving] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState<number | null>(null);
  const [editingRoleLabel, setEditingRoleLabel] = useState('');
  const [reorderingRoleId, setReorderingRoleId] = useState<number | null>(null);

  // Quick role creator inside member modal
  const [modalNewRoleOpen, setModalNewRoleOpen] = useState(false);
  const [modalNewRoleLabel, setModalNewRoleLabel] = useState('');

  const { data, error, loading, retry } = useAsyncQuery('admin:team', (signal) =>
    listAdminTeam(0, 50, signal)
  );
  const rolesQuery = useAsyncQuery('admin:team-roles', (signal) => listAdminTeamRoles(signal));

  const roleGroups = useMemo(() => rolesQuery.data ?? [], [rolesQuery.data]);
  const roleLabelMap = useMemo(
    () => new Map(roleGroups.map((role) => [role.code, role.label])),
    [roleGroups]
  );
  const memberCountByRole = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of data?.content ?? []) {
      counts.set(m.department, (counts.get(m.department) ?? 0) + 1);
    }
    return counts;
  }, [data]);

  const refreshAll = () => {
    retry();
    rolesQuery.retry();
  };

  const openCreateMember = () => {
    setActionError(null);
    setModalNewRoleOpen(false);
    setModalNewRoleLabel('');
    const items = data?.content ?? [];
    const maxOrder = items.reduce((max, item) => Math.max(max, item.displayOrder), 0);
    setEditor({
      ...EMPTY_TEAM,
      department: roleGroups[0]?.code ?? 'LEADERSHIP',
      displayOrder: maxOrder + 1,
    });
  };

  const openEdit = (member: TeamMember) => {
    setActionError(null);
    setModalNewRoleOpen(false);
    setModalNewRoleLabel('');
    setEditor({
      id: member.id,
      name: member.name,
      roleTitle: member.roleTitle,
      department: member.department,
      bio: member.bio ?? '',
      linkedinUrl: member.linkedinUrl ?? '',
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
      linkedinUrl: editor.linkedinUrl.trim() || null,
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
      refreshAll();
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
      refreshAll();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to delete team member.');
    }
  };

  const handleMoveMember = async (member: TeamMember, direction: -1 | 1) => {
    const items = data?.content ?? [];
    const targetOrder = member.displayOrder + direction;
    if (targetOrder < 1 || targetOrder > items.length) return;
    setReorderingId(member.id);
    setActionError(null);
    try {
      await updateAdminTeamMember(member.id, {
        name: member.name,
        roleTitle: member.roleTitle,
        department: member.department,
        bio: member.bio ?? undefined,
        linkedinUrl: member.linkedinUrl ?? null,
        photoMediaId: member.photo?.id ?? null,
        displayOrder: targetOrder,
        published: member.published,
      });
      retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to reorder team member.');
    } finally {
      setReorderingId(null);
    }
  };

  const handleCreateRole = async (e: FormEvent) => {
    e.preventDefault();
    const label = newRoleLabel.trim();
    if (!label) return;
    setRoleSaving(true);
    setActionError(null);
    try {
      await createAdminTeamRole({
        label,
        displayOrder: Math.max(2, newRoleOrder),
      });
      setNewRoleLabel('');
      setRoleFormOpen(false);
      rolesQuery.retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to create role category.');
    } finally {
      setRoleSaving(false);
    }
  };

  const handleQuickCreateRoleInModal = async () => {
    const label = modalNewRoleLabel.trim();
    if (!label) return;
    setRoleSaving(true);
    setActionError(null);
    try {
      const created = await createAdminTeamRole({
        label,
        displayOrder: Math.max(2, roleGroups.length + 1),
      });
      setModalNewRoleLabel('');
      setModalNewRoleOpen(false);
      setEditor((prev) => (prev ? { ...prev, department: created.code } : prev));
      rolesQuery.retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to create role category.');
    } finally {
      setRoleSaving(false);
    }
  };

  const handleRenameRole = async (role: TeamRoleGroup) => {
    const label = editingRoleLabel.trim();
    if (!label) return;
    setRoleSaving(true);
    setActionError(null);
    try {
      await updateAdminTeamRole(role.id, {
        label,
        displayOrder: role.displayOrder,
      });
      setEditingRoleId(null);
      setEditingRoleLabel('');
      refreshAll();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to rename role category.');
    } finally {
      setRoleSaving(false);
    }
  };

  const handleMoveRole = async (role: TeamRoleGroup, direction: -1 | 1) => {
    if (role.locked) return;
    const targetOrder = role.displayOrder + direction;
    if (targetOrder < 2 || targetOrder > roleGroups.length) return;
    setReorderingRoleId(role.id);
    setActionError(null);
    try {
      await updateAdminTeamRole(role.id, {
        label: role.label,
        displayOrder: targetOrder,
      });
      rolesQuery.retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to reorder role category.');
    } finally {
      setReorderingRoleId(null);
    }
  };

  const handleDeleteRole = async (role: TeamRoleGroup) => {
    if (role.locked) return;
    if (!window.confirm(`Delete the "${role.label}" role category?`)) return;
    setActionError(null);
    try {
      await deleteAdminTeamRole(role.id);
      rolesQuery.retry();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Unable to delete role category.');
    }
  };

  const items = data?.content ?? [];
  const resolveRoleLabel = (code: string) => roleLabelMap.get(code) ?? formatAdminLabel(code);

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
            Manage team role categories and personnel profiles displayed on the public `/team` page.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setActionError(null);
              setNewRoleOrder(Math.max(2, roleGroups.length + 1));
              setRoleFormOpen((open) => !open);
            }}
            className={ADMIN_BTN_SECONDARY}
          >
            <Plus className="h-4 w-4 text-brand-700" />
            New Role Category
          </button>
          <button type="button" onClick={openCreateMember} className={ADMIN_BTN_PRIMARY}>
            <UserPlus className="h-4 w-4" />
            Add Member
          </button>
        </div>
      </div>

      {actionError && !editor && <div className={ADMIN_ERROR_BANNER}>{actionError}</div>}

      {/* Role Categories Panel */}
      <div className="rounded-sm border border-sand-border bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-border bg-brand-50/55 px-4 py-3 sm:px-5">
          <div>
            <span className="block text-[9.5px] font-semibold uppercase tracking-[0.22em] text-brand-700">
              Practice Structure
            </span>
            <p className="mt-0.5 text-xs text-stone-600">
              <strong className="font-semibold text-stone-800">Leadership</strong> remains fixed as
              the primary executive division (#1). Add, rename, or reorder other roles freely.
            </p>
          </div>
          <span className="rounded-sm border border-sand-border bg-white px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-stone-600">
            {roleGroups.length} Role {roleGroups.length === 1 ? 'Group' : 'Groups'}
          </span>
        </div>

        {roleFormOpen && (
          <form
            onSubmit={handleCreateRole}
            className="flex flex-wrap items-end gap-3 border-b border-sand-border bg-travertine/65 px-4 py-3.5 sm:px-5"
          >
            <div className="min-w-[180px] flex-1">
              <label className={ADMIN_LABEL_CLASS}>New Role Name *</label>
              <input
                type="text"
                required
                maxLength={80}
                placeholder="e.g. Marketing, Finance, Architecture"
                value={newRoleLabel}
                onChange={(e) => setNewRoleLabel(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="w-full sm:w-28">
              <label className={ADMIN_LABEL_CLASS}>Position (2+)</label>
              <input
                type="number"
                min={2}
                value={newRoleOrder}
                onChange={(e) => setNewRoleOrder(Math.max(2, Number(e.target.value) || 2))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <button type="submit" disabled={roleSaving} className={ADMIN_BTN_PRIMARY}>
                {roleSaving ? 'Creating...' : 'Create Role'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRoleFormOpen(false);
                  setNewRoleLabel('');
                }}
                className={ADMIN_BTN_SECONDARY}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {rolesQuery.loading ? (
          <div className={`m-4 h-16 ${ADMIN_SKELETON_CLASS}`} />
        ) : rolesQuery.error ? (
          <div className="p-4">
            <StatusNotice
              variant="error"
              title="Unable to Load Role Categories"
              message={rolesQuery.error}
              onRetry={rolesQuery.retry}
            />
          </div>
        ) : (
          <div className="divide-y divide-sand-border">
            {roleGroups.map((role, index) => {
              const assignedCount = memberCountByRole.get(role.code) ?? 0;
              const isEditing = editingRoleId === role.id;

              return (
                <div
                  key={role.id}
                  className="flex flex-col justify-between gap-3 px-4 py-2.5 text-sm sm:flex-row sm:items-center sm:gap-6 sm:px-5"
                >
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
                    <span className="inline-flex min-w-[2.25rem] shrink-0 items-center justify-center rounded-sm border border-sand-border bg-brand-50 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-brand-800">
                      #{String(role.displayOrder).padStart(2, '0')}
                    </span>

                    {isEditing ? (
                      <div className="flex w-full min-w-0 flex-1 items-center gap-1.5 sm:w-auto sm:flex-none">
                        <input
                          type="text"
                          value={editingRoleLabel}
                          maxLength={80}
                          onChange={(e) => setEditingRoleLabel(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              void handleRenameRole(role);
                            } else if (e.key === 'Escape') {
                              setEditingRoleId(null);
                            }
                          }}
                          className="h-8 min-w-0 flex-1 rounded-sm border border-brand-600 bg-white px-2.5 text-sm text-stone-900 outline-none sm:flex-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => void handleRenameRole(role)}
                          disabled={roleSaving}
                          aria-label="Save role name"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-brand-800 text-white hover:bg-brand-900"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingRoleId(null)}
                          aria-label="Cancel rename"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-sand-border text-stone-600 hover:bg-travertine"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span className="font-medium text-stone-900">{role.label}</span>
                    )}

                    <span className="shrink-0 text-[11px] whitespace-nowrap text-stone-500">
                      {assignedCount} {assignedCount === 1 ? 'member' : 'members'}
                    </span>

                    {role.locked && (
                      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm border border-brand-700/20 bg-brand-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-800">
                        <Lock className="h-2.5 w-2.5" />
                        Fixed Executive Tier
                      </span>
                    )}
                  </div>

                  {!role.locked && (
                    <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:flex-nowrap">
                      <div className="inline-flex shrink-0 items-center rounded-sm border border-sand-border bg-brand-50/70">
                        <button
                          type="button"
                          title="Move role up"
                          disabled={role.displayOrder <= 2 || reorderingRoleId !== null}
                          onClick={() => void handleMoveRole(role, -1)}
                          className="inline-flex h-7 w-7 items-center justify-center text-stone-700 transition-colors hover:bg-white hover:text-brand-800 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Move role down"
                          disabled={index === roleGroups.length - 1 || reorderingRoleId !== null}
                          onClick={() => void handleMoveRole(role, 1)}
                          className="inline-flex h-7 w-7 items-center justify-center border-l border-sand-border text-stone-700 transition-colors hover:bg-white hover:text-brand-800 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingRoleId(role.id);
                          setEditingRoleLabel(role.label);
                        }}
                        title="Rename role"
                        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm border border-sand-border bg-white px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-stone-700 hover:bg-travertine"
                      >
                        <Pencil className="h-3 w-3 text-brand-700" />
                        Rename
                      </button>

                      <button
                        type="button"
                        disabled={assignedCount > 0}
                        title={
                          assignedCount > 0
                            ? 'Reassign or remove members in this role before deleting'
                            : 'Delete unused role'
                        }
                        onClick={() => void handleDeleteRole(role)}
                        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm border border-red-200 bg-white px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:border-sand-border disabled:text-stone-400"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Staff Directory List */}
      {loading ? (
        <div className={`h-48 ${ADMIN_SKELETON_CLASS}`} />
      ) : error ? (
        <StatusNotice variant="error" title="Unable to Load Team" message={error} onRetry={retry} />
      ) : items.length === 0 ? (
        <StatusNotice
          variant="empty"
          title="No Team Members Added Yet"
          message="Add leadership, project managers, engineers, or marketing personnel to display on the public /team page."
        />
      ) : (
        <div className={ADMIN_LIST_CLASS}>
          {items.map((member, index) => (
            <div
              key={member.id}
              className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-brand-50/45 sm:flex-row sm:items-center sm:gap-6 sm:p-5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-sm border border-sand-border bg-brand-950">
                  {member.photo ? (
                    <img
                      src={mediaUrl(member.photo.thumbUrl)}
                      alt={member.name}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg font-semibold leading-tight text-stone-900">
                    {member.name}
                  </p>
                  <p className="mt-1 text-xs text-stone-500">
                    <span className="font-semibold text-brand-800">
                      #{String(member.displayOrder).padStart(2, '0')}
                    </span>{' '}
                    &middot; {member.roleTitle} &middot; {resolveRoleLabel(member.department)}{' '}
                    &middot; {member.published ? 'Published' : 'Hidden'}
                    {member.linkedinUrl && (
                      <>
                        {' '}
                        &middot;{' '}
                        <a
                          href={member.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 font-medium text-brand-700 hover:underline"
                        >
                          LinkedIn
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
                <div className="inline-flex shrink-0 items-center rounded-sm border border-sand-border bg-brand-50/70">
                  <button
                    type="button"
                    title="Move earlier"
                    disabled={index === 0 || reorderingId !== null}
                    onClick={() => void handleMoveMember(member, -1)}
                    className="inline-flex h-8 w-8 items-center justify-center text-stone-700 transition-colors hover:bg-white hover:text-brand-800 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Move later"
                    disabled={index === items.length - 1 || reorderingId !== null}
                    onClick={() => void handleMoveMember(member, 1)}
                    className="inline-flex h-8 w-8 items-center justify-center border-l border-sand-border text-stone-700 transition-colors hover:bg-white hover:text-brand-800 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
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

            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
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
                  <div className="flex items-center justify-between">
                    <label className={ADMIN_LABEL_CLASS}>Role Category *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setModalNewRoleOpen((v) => !v);
                        setModalNewRoleLabel('');
                      }}
                      className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-brand-700 hover:underline"
                    >
                      {modalNewRoleOpen ? 'Close' : '+ New Role'}
                    </button>
                  </div>
                  <select
                    value={editor.department}
                    onChange={(e) =>
                      setEditor({ ...editor, department: e.target.value as Department })
                    }
                    className={ADMIN_SELECT_CLASS}
                  >
                    {roleGroups.map((role) => (
                      <option key={role.id} value={role.code}>
                        {role.label}
                      </option>
                    ))}
                    {!roleGroups.some((r) => r.code === editor.department) && (
                      <option value={editor.department}>
                        {formatAdminLabel(editor.department)}
                      </option>
                    )}
                  </select>

                  {modalNewRoleOpen && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-sm border border-sand-border bg-brand-50/70 p-2 sm:flex-nowrap">
                      <input
                        type="text"
                        placeholder="Role name (e.g. Finance)"
                        value={modalNewRoleLabel}
                        onChange={(e) => setModalNewRoleLabel(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void handleQuickCreateRoleInModal();
                          }
                        }}
                        className="h-8 min-w-0 flex-1 rounded-sm border border-sand-border bg-white px-2.5 text-xs text-stone-900 outline-none focus:border-brand-700"
                      />
                      <button
                        type="button"
                        disabled={roleSaving || !modalNewRoleLabel.trim()}
                        onClick={() => void handleQuickCreateRoleInModal()}
                        className="h-8 rounded-sm bg-brand-800 px-3 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white hover:bg-brand-900 disabled:opacity-50"
                      >
                        Add
                      </button>
                    </div>
                  )}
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

              <div>
                <label className={ADMIN_LABEL_CLASS}>LinkedIn Profile URL (Optional)</label>
                <input
                  type="text"
                  inputMode="url"
                  maxLength={500}
                  placeholder="https://www.linkedin.com/in/username"
                  value={editor.linkedinUrl}
                  onChange={(e) => setEditor({ ...editor, linkedinUrl: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
                <p className="mt-1 text-[11px] text-stone-500">
                  Leave empty to omit LinkedIn from this member&apos;s public profile card.
                </p>
              </div>

              <div className="flex flex-col items-start justify-between gap-3 rounded-sm border border-sand-border bg-brand-50/75 p-3.5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  {editor.photo ? (
                    <img
                      src={mediaUrl(editor.photo.thumbUrl)}
                      alt={editor.name || 'Portrait'}
                      className="h-12 w-12 shrink-0 rounded-sm border border-sand-border object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-sand-border bg-travertine text-[10px] font-semibold uppercase tracking-wider text-stone-500">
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
                  className={`${ADMIN_BTN_SECONDARY} w-full sm:w-auto`}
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

            <div className="flex flex-wrap justify-end gap-2.5 border-t border-sand-border bg-brand-50/60 px-4 py-3.5 sm:px-6 sm:py-4">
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
                setPickerOpen(false);
              }}
              onClose={() => setPickerOpen(false)}
            />
          )}
        </div>
      )}
    </div>
  );
}
