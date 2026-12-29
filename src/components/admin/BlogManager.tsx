'use client';

import { useState, useEffect, useCallback } from 'react';
import { ExternalLink, Plus, X } from 'lucide-react';
import AdminMediaUpload from '@/components/admin/AdminMediaUpload';
import { parseApiJson, readApiError } from '@/lib/admin-client';
import { RESEARCH_TYPES, SOLUTION_DOMAINS, type ResearchType } from '@/lib/domain-constants';

interface Post {
  _id: string;
  title: string;
  slug: string;
  body: string;
  coverImage: string;
  category: 'Blog' | 'Article' | 'Event' | 'Hackathon';
  externalLink: string;
  published: boolean;
  tags: string[];
  readTime: number;
  researchType?: ResearchType;
  domain?: string;
  abstract?: string;
  citations?: string[];
}

const CATEGORIES: readonly Post['category'][] = ['Article', 'Blog', 'Event', 'Hackathon'];
const INPUT_CLASS =
  'w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--accent)]';
const LABEL_CLASS =
  'mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]';

const emptyForm = () => ({
  title: '',
  slug: '',
  body: '',
  coverImage: '',
  category: 'Article' as Post['category'],
  externalLink: '',
  published: false,
  tags: '',
  readTime: 6,
  researchType: 'Technical Report' as ResearchType,
  domain: 'AI & ML',
  abstract: '',
  citations: '',
});

const autoSlug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export default function BlogManager() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Post | null>(null);
  const [form, setForm] = useState(emptyForm);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/posts');
      const data = await parseApiJson<Post[]>(res, 'Failed to load publications');
      setPosts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load publications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await fetchPosts();
    };
    void load();
  }, [fetchPosts]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      title: form.title.trim(),
      slug: (form.slug || autoSlug(form.title)).trim(),
      body: form.body,
      coverImage: form.coverImage.trim(),
      category: form.category,
      externalLink: form.externalLink.trim(),
      published: form.published,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      readTime: form.readTime,
      researchType: form.researchType,
      domain: form.domain.trim(),
      abstract: form.abstract.trim(),
      citations: form.citations
        .split('\n')
        .map((c) => c.trim())
        .filter(Boolean),
    };

    try {
      const method = editing ? 'PUT' : 'POST';
      const url = editing ? `/api/posts/${editing._id}` : '/api/posts';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to save publication'));
        return;
      }
      setShowForm(false);
      setEditing(null);
      setForm(emptyForm());
      await fetchPosts();
    } catch {
      setError('Network error while saving publication.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this research publication?')) return;
    setError(null);
    try {
      const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to delete publication'));
        return;
      }
      await fetchPosts();
    } catch {
      setError('Network error while deleting publication.');
    }
  };

  const handleEdit = (post: Post) => {
    setEditing(post);
    setError(null);
    setForm({
      title: post.title,
      slug: post.slug,
      body: post.body || '',
      coverImage: post.coverImage || '',
      category: post.category || 'Article',
      externalLink: post.externalLink || '',
      published: post.published,
      tags: (post.tags || []).join(', '),
      readTime: post.readTime || 5,
      researchType: post.researchType || 'Technical Report',
      domain: post.domain || 'AI & ML',
      abstract: post.abstract || '',
      citations: (post.citations || []).join('\n'),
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
          {posts.length} publications &middot; {posts.filter((p) => p.published).length} live on
          /research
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
          New Publication
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                {editing ? 'Edit Publication' : 'New DeepMinds Publication'}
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
              <div>
                <label className={LABEL_CLASS}>Title *</label>
                <input
                  className={INPUT_CLASS}
                  value={form.title}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      title: e.target.value,
                      slug: editing ? form.slug : autoSlug(e.target.value),
                    })
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>Slug *</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Research Type</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.researchType}
                    onChange={(e) =>
                      setForm({ ...form, researchType: e.target.value as ResearchType })
                    }
                  >
                    {RESEARCH_TYPES.map((rt) => (
                      <option key={rt} value={rt}>
                        {rt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Domain</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.domain}
                    onChange={(e) => setForm({ ...form, domain: e.target.value })}
                  >
                    {SOLUTION_DOMAINS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Executive Abstract</label>
                <textarea
                  className={`${INPUT_CLASS} min-h-[76px] resize-y`}
                  value={form.abstract}
                  placeholder="Concise summary displayed on /research cards and article headers..."
                  onChange={(e) => setForm({ ...form, abstract: e.target.value })}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Cover Image URL</label>
                <input
                  className={INPUT_CLASS}
                  value={form.coverImage}
                  placeholder="https://..."
                  onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                />
                <div className="mt-2">
                  <AdminMediaUpload
                    label="Upload Cover Image"
                    namespace="blog"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onUploaded={(url) => setForm((current) => ({ ...current, coverImage: url }))}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Body (Markdown supported)</label>
                <textarea
                  className={`${INPUT_CLASS} min-h-[180px] resize-y font-mono text-xs`}
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Citations / References (one per line)</label>
                <textarea
                  className={`${INPUT_CLASS} min-h-[76px] resize-y font-mono text-xs`}
                  value={form.citations}
                  placeholder="Amoako, F. (2026). Distributed Clinical Inference. Willfort Labs."
                  onChange={(e) => setForm({ ...form, citations: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>Legacy Category</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as Post['category'] })
                    }
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Tags (comma separated)</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.tags}
                    placeholder="AI, Systems, Clinical"
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Read Time (min)</label>
                  <input
                    type="number"
                    min={1}
                    className={INPUT_CLASS}
                    value={form.readTime}
                    onChange={(e) => setForm({ ...form, readTime: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>DOI / External Paper Link (optional)</label>
                <input
                  className={INPUT_CLASS}
                  value={form.externalLink}
                  placeholder="https://doi.org/..."
                  onChange={(e) => setForm({ ...form, externalLink: e.target.value })}
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--ink-secondary)]">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                />
                Published on /research
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 cursor-pointer rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editing ? 'Update Publication' : 'Save Publication'}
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
          Loading publications...
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-12 text-center font-mono text-xs text-[var(--ink-muted)]">
          No publications yet. Click &ldquo;New Publication&rdquo; to publish to DeepMinds.
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <div
              key={post._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 transition-colors hover:border-[var(--border-green)]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-[var(--accent-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)] uppercase">
                    {post.researchType || post.category}
                  </span>
                  {post.domain && (
                    <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
                      {post.domain}
                    </span>
                  )}
                  <h3 className="text-base font-bold text-[var(--ink-primary)]">{post.title}</h3>
                </div>
                <div className="mt-1 font-mono text-xs text-[var(--ink-muted)]">
                  /research/{post.slug} &middot; {post.readTime} min read
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                    post.published
                      ? 'border-[var(--border-green)] bg-[var(--accent-tint)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)]'
                  }`}
                >
                  {post.published ? 'Published' : 'Draft'}
                </span>
                {post.published && (
                  <a
                    href={`/research/${post.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Open published article"
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 text-[var(--ink-muted)] hover:text-[var(--accent)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleEdit(post)}
                  className="cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(post._id)}
                  className="cursor-pointer rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-500/20"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
