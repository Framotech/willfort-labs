'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Shield, X } from 'lucide-react';
import AdminMediaUpload from '@/components/admin/AdminMediaUpload';
import { parseApiJson, readApiError } from '@/lib/admin-client';
import { APP_ROLES, type AppRole } from '@/lib/domain-constants';

interface TeamMemberRow {
  _id: string;
  clerkUserId?: string;
  name: string;
  role: AppRole;
  title: string;
  bio: string;
  specialties: string[];
  avatar: string;
  linkedin: string;
  github: string;
  showOnAbout: boolean;
  order: number;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--accent)]';
const LABEL_CLASS =
  'mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]';

const emptyForm = () => ({
  clerkUserId: '',
  name: '',
  role: 'team_member' as AppRole,
  title: '',
  bio: '',
  specialties: '',
  avatar: '',
  linkedin: '',
  github: '',
  showOnAbout: true,
  order: 0,
});

export default function TeamManager() {
  const [members, setMembers] = useState<TeamMemberRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<TeamMemberRow | null>(null);
  const [form, setForm] = useState(emptyForm);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/team');
      const data = await parseApiJson<TeamMemberRow[]>(res, 'Failed to load team roster');
      setMembers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load team roster');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await fetchMembers();
    };
    void load();
  }, [fetchMembers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      clerkUserId: form.clerkUserId.trim(),
      name: form.name.trim(),
      role: form.role,
      title: form.title.trim(),
      bio: form.bio.trim(),
      specialties: form.specialties
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      avatar: form.avatar.trim(),
      linkedin: form.linkedin.trim(),
      github: form.github.trim(),
      showOnAbout: form.showOnAbout,
      order: form.order,
    };

    try {
      const method = editing ? 'PUT' : 'POST';
      const url = editing ? `/api/team/${editing._id}` : '/api/team';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to save team member'));
        return;
      }
      setShowForm(false);
      setEditing(null);
      setForm(emptyForm());
      await fetchMembers();
    } catch {
      setError('Network error while saving team member.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this team member from the roster?')) return;
    setError(null);
    try {
      const res = await fetch(`/api/team/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to delete team member'));
        return;
      }
      await fetchMembers();
    } catch {
      setError('Network error while deleting team member.');
    }
  };

  const handleEdit = (member: TeamMemberRow) => {
    setEditing(member);
    setError(null);
    setForm({
      clerkUserId: member.clerkUserId || '',
      name: member.name,
      role: member.role,
      title: member.title,
      bio: member.bio || '',
      specialties: (member.specialties || []).join(', '),
      avatar: member.avatar || '',
      linkedin: member.linkedin || '',
      github: member.github || '',
      showOnAbout: member.showOnAbout,
      order: member.order || 0,
    });
    setShowForm(true);
  };

  return (
    <div className="space-y-6 p-6 lg:p-8">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500"
        >
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="font-mono text-xs text-[var(--ink-muted)]">
          {members.length} team profiles &middot; {members.filter((m) => m.showOnAbout).length}{' '}
          displayed on /about
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(emptyForm());
            setEditing(null);
            setError(null);
            setShowForm(true);
          }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
        >
          <Plus className="h-4 w-4" />
          Add Team Member
        </button>
      </div>

      {/* RBAC Hint */}
      <div className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-xs text-[var(--ink-secondary)]">
        <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
        <p>
          Access permissions are enforced server-side via Clerk{' '}
          <code className="rounded bg-[var(--bg-surface)] px-1 py-0.5 font-mono">
            publicMetadata.role
          </code>{' '}
          (<code className="font-mono">founder_admin</code>,{' '}
          <code className="font-mono">team_member</code>,{' '}
          <code className="font-mono">instructor</code>, <code className="font-mono">student</code>
          ). Record each member&apos;s Clerk User ID here to keep roster ownership synchronized.
        </p>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                {editing ? 'Edit Team Member' : 'Add Team Member'}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowForm(false)}
                className="cursor-pointer rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-surface)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Full Name *</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Role Title *</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.title}
                    placeholder="Principal AI Systems Engineer"
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>RBAC Role</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value as AppRole })}
                  >
                    {APP_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Clerk User ID</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.clerkUserId}
                    placeholder="user_2..."
                    onChange={(e) => setForm({ ...form, clerkUserId: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Display Order</label>
                  <input
                    type="number"
                    className={INPUT_CLASS}
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Biography</label>
                <textarea
                  className={`${INPUT_CLASS} min-h-[84px] resize-y`}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Specialties (comma separated)</label>
                <input
                  className={INPUT_CLASS}
                  value={form.specialties}
                  placeholder="Biomedical Systems, ML Engineering, Distributed Cloud"
                  onChange={(e) => setForm({ ...form, specialties: e.target.value })}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Avatar URL</label>
                <input
                  className={INPUT_CLASS}
                  value={form.avatar}
                  placeholder="https://..."
                  onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                />
                <div className="mt-2">
                  <AdminMediaUpload
                    label="Upload Portrait"
                    namespace="team"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onUploaded={(url) => setForm((current) => ({ ...current, avatar: url }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>LinkedIn URL</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.linkedin}
                    placeholder="https://linkedin.com/in/..."
                    onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>GitHub URL</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.github}
                    placeholder="https://github.com/..."
                    onChange={(e) => setForm({ ...form, github: e.target.value })}
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--ink-secondary)]">
                <input
                  type="checkbox"
                  checked={form.showOnAbout}
                  onChange={(e) => setForm({ ...form, showOnAbout: e.target.checked })}
                />
                Show on public /about leadership grid
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 cursor-pointer rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editing ? 'Update Profile' : 'Add Member'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--ink-secondary)]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center font-mono text-xs text-[var(--ink-muted)]">
          Loading team roster...
        </div>
      ) : members.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-12 text-center font-mono text-xs text-[var(--ink-muted)]">
          No team members registered yet. Add leadership profiles to populate /about.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {members.map((member) => (
            <div
              key={member._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[var(--ink-primary)]">{member.name}</h3>
                    <p className="text-xs text-[var(--ink-secondary)]">{member.title}</p>
                  </div>
                  <span className="rounded bg-[var(--accent-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)] uppercase">
                    {member.role}
                  </span>
                </div>
                {member.bio && (
                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {member.bio}
                  </p>
                )}
                {member.specialties?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {member.specialties.map((spec) => (
                      <span
                        key={spec}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-muted)]"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                <span className="font-mono text-[10px] text-[var(--ink-muted)] uppercase">
                  {member.showOnAbout ? 'Public on /about' : 'Internal only'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(member)}
                    className="cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(member._id)}
                    className="cursor-pointer rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-500 hover:bg-red-500/20"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
