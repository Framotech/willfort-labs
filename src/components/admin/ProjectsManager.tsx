'use client';

import { useState, useEffect, useCallback } from 'react';
import { CheckSquare, ExternalLink, Layers, Plus, Trash2, X } from 'lucide-react';
import AdminMediaUpload from '@/components/admin/AdminMediaUpload';
import { parseApiJson, readApiError } from '@/lib/admin-client';
import {
  LIFECYCLE_STAGES,
  SOLUTION_DOMAINS,
  WORK_ITEM_PRIORITIES,
  WORK_ITEM_STATUSES,
  WORK_ITEM_TYPES,
  type LifecycleStage,
  type SolutionDomain,
  type WorkItemPriority,
  type WorkItemStatus,
  type WorkItemType,
} from '@/lib/domain-constants';

interface Project {
  _id: string;
  name: string;
  slug?: string;
  image: string;
  description: string;
  techStack: string[];
  status: 'running' | 'exited' | 'paused';
  port: string;
  published: boolean;
  featured: boolean;
  githubLink: string;
  liveLink: string;
  docsUrl?: string;
  order: number;
  division?: string;
  domain?: SolutionDomain;
  lifecycleStage?: LifecycleStage;
  partnerName?: string;
  architectureSummary?: string;
  metrics?: string[];
}

interface WorkItemRecord {
  _id: string;
  projectId: string;
  title: string;
  description: string;
  type: WorkItemType;
  status: WorkItemStatus;
  priority: WorkItemPriority;
  assigneeId: string;
  dueDate?: string;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--accent)]';
const LABEL_CLASS =
  'mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]';

const emptyForm = () => ({
  name: '',
  slug: '',
  image: '',
  description: '',
  githubLink: '',
  liveLink: '',
  docsUrl: '',
  techStack: '',
  status: 'running' as 'running' | 'exited' | 'paused',
  port: ':3000',
  published: false,
  featured: false,
  order: 0,
  division: 'Willfort Labs',
  domain: 'AI & ML' as SolutionDomain,
  lifecycleStage: 'prototype' as LifecycleStage,
  partnerName: '',
  architectureSummary: '',
  metrics: '',
});

const autoSlug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export default function ProjectsManager() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState(emptyForm);

  // R&D Workboard drawer state
  const [boardProject, setBoardProject] = useState<Project | null>(null);
  const [workItems, setWorkItems] = useState<WorkItemRecord[]>([]);
  const [loadingBoard, setLoadingBoard] = useState(false);
  const [boardError, setBoardError] = useState<string | null>(null);
  const [newItem, setNewItem] = useState<{
    title: string;
    description: string;
    type: WorkItemType;
    priority: WorkItemPriority;
    status: WorkItemStatus;
  }>({
    title: '',
    description: '',
    type: 'milestone',
    priority: 'medium',
    status: 'backlog',
  });

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/projects');
      const data = await parseApiJson<Project[]>(res, 'Failed to load projects');
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchWorkItems = useCallback(async (projectId: string) => {
    setLoadingBoard(true);
    setBoardError(null);
    try {
      const res = await fetch(`/api/work-items?projectId=${encodeURIComponent(projectId)}`);
      const data = await parseApiJson<WorkItemRecord[]>(res, 'Failed to load work items');
      setWorkItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setBoardError(err instanceof Error ? err.message : 'Failed to load work items');
    } finally {
      setLoadingBoard(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await fetchProjects();
    };
    void load();
  }, [fetchProjects]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      name: form.name.trim(),
      slug: (form.slug || autoSlug(form.name)).trim(),
      image: form.image.trim(),
      description: form.description.trim(),
      githubLink: form.githubLink.trim(),
      liveLink: form.liveLink.trim(),
      docsUrl: form.docsUrl.trim(),
      techStack: form.techStack
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      status: form.status,
      port: form.port.trim(),
      published: form.published,
      featured: form.featured,
      order: form.order,
      division: form.division.trim(),
      domain: form.domain,
      lifecycleStage: form.lifecycleStage,
      partnerName: form.partnerName.trim(),
      architectureSummary: form.architectureSummary.trim(),
      metrics: form.metrics
        .split('\n')
        .map((m) => m.trim())
        .filter(Boolean),
    };

    try {
      const method = editing ? 'PUT' : 'POST';
      const url = editing ? `/api/projects/${editing._id}` : '/api/projects';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to save project'));
        return;
      }
      setShowForm(false);
      setEditing(null);
      setForm(emptyForm());
      await fetchProjects();
    } catch {
      setError('Network error while saving project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this project from Willfort Labs?')) return;
    setError(null);
    try {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to delete project'));
        return;
      }
      if (boardProject?._id === id) setBoardProject(null);
      await fetchProjects();
    } catch {
      setError('Network error while deleting project.');
    }
  };

  const togglePublished = async (project: Project) => {
    setError(null);
    try {
      const res = await fetch(`/api/projects/${project._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: !project.published }),
      });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to update showcase visibility'));
        return;
      }
      await fetchProjects();
    } catch {
      setError('Network error while updating visibility.');
    }
  };

  const handleEdit = (project: Project) => {
    setEditing(project);
    setError(null);
    setForm({
      name: project.name,
      slug: project.slug || '',
      image: project.image || '',
      description: project.description,
      githubLink: project.githubLink || '',
      liveLink: project.liveLink || '',
      docsUrl: project.docsUrl || '',
      techStack: (project.techStack || []).join(', '),
      status: project.status || 'running',
      port: project.port || ':3000',
      published: project.published,
      featured: project.featured,
      order: project.order || 0,
      division: project.division || 'Willfort Labs',
      domain: project.domain || 'AI & ML',
      lifecycleStage: project.lifecycleStage || 'prototype',
      partnerName: project.partnerName || '',
      architectureSummary: project.architectureSummary || '',
      metrics: (project.metrics || []).join('\n'),
    });
    setShowForm(true);
  };

  const openBoard = (project: Project) => {
    setBoardProject(project);
    void fetchWorkItems(project._id);
  };

  const handleCreateWorkItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!boardProject || !newItem.title.trim()) return;
    setBoardError(null);
    try {
      const res = await fetch('/api/work-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: boardProject._id,
          ...newItem,
        }),
      });
      if (!res.ok) {
        setBoardError(await readApiError(res, 'Failed to create work item'));
        return;
      }
      setNewItem({
        title: '',
        description: '',
        type: 'milestone',
        priority: 'medium',
        status: 'backlog',
      });
      await fetchWorkItems(boardProject._id);
    } catch {
      setBoardError('Network error while creating work item.');
    }
  };

  const updateWorkItemStatus = async (itemId: string, status: WorkItemStatus) => {
    if (!boardProject) return;
    setBoardError(null);
    try {
      const res = await fetch(`/api/work-items/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        setBoardError(await readApiError(res, 'Failed to update work item'));
        return;
      }
      await fetchWorkItems(boardProject._id);
    } catch {
      setBoardError('Network error while updating work item.');
    }
  };

  const deleteWorkItem = async (itemId: string) => {
    if (!boardProject) return;
    setBoardError(null);
    try {
      const res = await fetch(`/api/work-items/${itemId}`, { method: 'DELETE' });
      if (!res.ok) {
        setBoardError(await readApiError(res, 'Failed to delete work item'));
        return;
      }
      await fetchWorkItems(boardProject._id);
    } catch {
      setBoardError('Network error while deleting work item.');
    }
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

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="font-mono text-xs text-[var(--ink-muted)]">
          {projects.length} builds registered &middot; {projects.filter((p) => p.published).length}{' '}
          live on /solutions
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(emptyForm());
            setEditing(null);
            setError(null);
            setShowForm(true);
          }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
        >
          <Plus className="h-4 w-4" />
          New Solution Build
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                {editing ? 'Edit Solution Build' : 'Register New Solution Build'}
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
                  <label className={LABEL_CLASS}>Solution Name *</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.name}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        name: e.target.value,
                        slug: editing ? form.slug : autoSlug(e.target.value),
                      })
                    }
                    required
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Slug *</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.slug}
                    placeholder="clinical-decision-engine"
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>Domain</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.domain}
                    onChange={(e) => setForm({ ...form, domain: e.target.value as SolutionDomain })}
                  >
                    {SOLUTION_DOMAINS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Lifecycle Stage</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.lifecycleStage}
                    onChange={(e) =>
                      setForm({ ...form, lifecycleStage: e.target.value as LifecycleStage })
                    }
                  >
                    {LIFECYCLE_STAGES.map((stage) => (
                      <option key={stage} value={stage}>
                        {stage}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Partner / Client</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.partnerName}
                    placeholder="Internal R&D or Partner"
                    onChange={(e) => setForm({ ...form, partnerName: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Cover Image URL *</label>
                <input
                  className={INPUT_CLASS}
                  value={form.image}
                  placeholder="https://..."
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  required
                />
                <div className="mt-2">
                  <AdminMediaUpload
                    label="Upload Cover Image"
                    namespace="projects"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onUploaded={(url) => setForm((current) => ({ ...current, image: url }))}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Executive Summary *</label>
                <textarea
                  className={`${INPUT_CLASS} min-h-[84px] resize-y`}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Architecture Summary (Case Study)</label>
                <textarea
                  className={`${INPUT_CLASS} min-h-[96px] resize-y`}
                  value={form.architectureSummary}
                  placeholder="Core system architecture, telemetry, deployment topology..."
                  onChange={(e) => setForm({ ...form, architectureSummary: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Impact Metrics (one per line)</label>
                  <textarea
                    className={`${INPUT_CLASS} min-h-[84px] resize-y font-mono text-xs`}
                    value={form.metrics}
                    placeholder="99.95% uptime&#10;40% latency reduction"
                    onChange={(e) => setForm({ ...form, metrics: e.target.value })}
                  />
                </div>
                <div className="space-y-3">
                  <div>
                    <label className={LABEL_CLASS}>Tech Stack (comma separated)</label>
                    <input
                      className={INPUT_CLASS}
                      value={form.techStack}
                      placeholder="Next.js, Python, MongoDB, Docker"
                      onChange={(e) => setForm({ ...form, techStack: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Division</label>
                    <input
                      className={INPUT_CLASS}
                      value={form.division}
                      onChange={(e) => setForm({ ...form, division: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>Live Link</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.liveLink}
                    placeholder="https://..."
                    onChange={(e) => setForm({ ...form, liveLink: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Repository Link</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.githubLink}
                    placeholder="https://github.com/..."
                    onChange={(e) => setForm({ ...form, githubLink: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Docs URL</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.docsUrl}
                    placeholder="https://..."
                    onChange={(e) => setForm({ ...form, docsUrl: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>Runtime Status</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as 'running' | 'exited' | 'paused',
                      })
                    }
                  >
                    <option value="running">Running</option>
                    <option value="paused">Paused</option>
                    <option value="exited">Exited</option>
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Port</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.port}
                    onChange={(e) => setForm({ ...form, port: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Sort Order</label>
                  <input
                    type="number"
                    className={INPUT_CLASS}
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--ink-secondary)]">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  />
                  Public Showcase (/solutions)
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--ink-secondary)]">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  Featured on Home
                </label>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 cursor-pointer rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editing ? 'Update Build' : 'Create Build'}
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

      {/* Milestones & WorkItems Board Drawer */}
      {boardProject && (
        <div className="rounded-2xl border border-[var(--border-green)] bg-[var(--bg-elevated)] p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <div className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[var(--accent)] uppercase">
                R&amp;D Delivery Workboard
              </div>
              <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                {boardProject.name} &middot; Milestones &amp; Tasks
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setBoardProject(null)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)]"
            >
              <X className="h-3.5 w-3.5" />
              Close Board
            </button>
          </div>

          {boardError && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500"
            >
              {boardError}
            </div>
          )}

          {/* Quick Add WorkItem */}
          <form
            onSubmit={handleCreateWorkItem}
            className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 md:grid-cols-12"
          >
            <input
              className={`${INPUT_CLASS} md:col-span-5`}
              placeholder="New milestone, experiment, or engineering task..."
              value={newItem.title}
              onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
              required
            />
            <select
              className={`${INPUT_CLASS} md:col-span-2`}
              value={newItem.type}
              onChange={(e) => setNewItem({ ...newItem, type: e.target.value as WorkItemType })}
            >
              {WORK_ITEM_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select
              className={`${INPUT_CLASS} md:col-span-2`}
              value={newItem.priority}
              onChange={(e) =>
                setNewItem({ ...newItem, priority: e.target.value as WorkItemPriority })
              }
            >
              {WORK_ITEM_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] md:col-span-3"
            >
              + Add Work Item
            </button>
          </form>

          {/* 4-column Kanban board */}
          {loadingBoard ? (
            <div className="py-8 text-center font-mono text-xs text-[var(--ink-muted)]">
              Loading R&amp;D work items...
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              {WORK_ITEM_STATUSES.map((colStatus) => {
                const colItems = workItems.filter((w) => w.status === colStatus);
                return (
                  <div
                    key={colStatus}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
                  >
                    <div className="mb-3 flex items-center justify-between font-mono text-[10px] font-semibold tracking-wider text-[var(--ink-muted)] uppercase">
                      <span>{colStatus.replace('_', ' ')}</span>
                      <span className="rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[var(--ink-primary)]">
                        {colItems.length}
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {colItems.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-[var(--border-subtle)] py-4 text-center font-mono text-[10px] text-[var(--ink-muted)]">
                          Empty
                        </div>
                      ) : (
                        colItems.map((item) => (
                          <div
                            key={item._id}
                            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="text-sm font-semibold text-[var(--ink-primary)]">
                                {item.title}
                              </div>
                              <button
                                type="button"
                                aria-label="Delete work item"
                                onClick={() => deleteWorkItem(item._id)}
                                className="cursor-pointer text-[var(--ink-muted)] hover:text-red-500"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <div className="mt-2 flex items-center justify-between gap-2">
                              <span className="rounded bg-[var(--accent-tint)] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[var(--accent)] uppercase">
                                {item.type} &middot; {item.priority}
                              </span>
                              <select
                                aria-label="Work item status"
                                value={item.status}
                                onChange={(e) =>
                                  updateWorkItemStatus(item._id, e.target.value as WorkItemStatus)
                                }
                                className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-secondary)]"
                              >
                                {WORK_ITEM_STATUSES.map((s) => (
                                  <option key={s} value={s}>
                                    {s.replace('_', ' ')}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Projects List */}
      {loading ? (
        <div className="py-12 text-center font-mono text-xs text-[var(--ink-muted)]">
          Loading solutions portfolio...
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-12 text-center font-mono text-xs text-[var(--ink-muted)]">
          No builds yet. Click &ldquo;New Solution Build&rdquo; to register your first system.
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((project) => (
            <div
              key={project._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 transition-colors hover:border-[var(--border-green)]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      project.status === 'running' ? 'bg-emerald-500' : 'bg-[var(--ink-muted)]'
                    }`}
                  />
                  <h3 className="text-base font-bold text-[var(--ink-primary)]">{project.name}</h3>
                  {project.domain && (
                    <span className="rounded-md bg-[var(--accent-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)]">
                      {project.domain}
                    </span>
                  )}
                  {project.lifecycleStage && (
                    <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-secondary)] uppercase">
                      {project.lifecycleStage}
                    </span>
                  )}
                </div>
                <p className="mt-1 line-clamp-1 text-sm text-[var(--ink-muted)]">
                  {project.description}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {(project.techStack || []).slice(0, 5).map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-muted)] uppercase"
                    >
                      {tag}
                    </span>
                  ))}
                  {project.partnerName && (
                    <span className="ml-2 font-mono text-[10px] text-[var(--ink-muted)]">
                      Partner: {project.partnerName}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => togglePublished(project)}
                  className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase transition-colors ${
                    project.published
                      ? 'border-[var(--border-green)] bg-[var(--accent-tint)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)]'
                  }`}
                >
                  {project.published ? 'Live Showcase' : 'Internal Draft'}
                </button>
                <button
                  type="button"
                  onClick={() => openBoard(project)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent)]"
                >
                  <CheckSquare className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Milestones
                </button>
                {project.published && project.slug && (
                  <a
                    href={`/solutions/${project.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Open public case study"
                    className="inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 text-[var(--ink-muted)] hover:text-[var(--accent)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleEdit(project)}
                  className="cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(project._id)}
                  className="cursor-pointer rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-500/20"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {projects.length > 0 && !boardProject && (
        <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink-muted)]">
          <Layers className="h-3.5 w-3.5 text-[var(--accent)]" />
          Tip: Click &ldquo;Milestones&rdquo; on any solution build to manage its R&amp;D WorkItems
          Kanban board.
        </div>
      )}
    </div>
  );
}
