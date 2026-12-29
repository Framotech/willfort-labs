'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  Images,
  LayoutGrid,
  List,
  Palette,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import AdminMediaUpload from '@/components/admin/AdminMediaUpload';
import { parseApiJson, readApiError } from '@/lib/admin-client';

interface StudioItem {
  _id: string;
  title: string;
  description: string;
  category: 'UI Design' | 'Web Graphics' | 'Branding' | 'Motion';
  tools: string[];
  coverImage: string;
  images: string[];
  figmaLink: string;
  behanceLink: string;
  dribbbleLink: string;
  liveLink: string;
  published: boolean;
  featured: boolean;
  order: number;
}

const CATEGORIES: readonly StudioItem['category'][] = [
  'UI Design',
  'Web Graphics',
  'Branding',
  'Motion',
];

const CATEGORY_BADGES: Record<StudioItem['category'], string> = {
  'UI Design': 'bg-blue-500/12 text-blue-600 dark:text-blue-400 border-blue-500/25',
  'Web Graphics': 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
  Branding: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 border-indigo-500/25',
  Motion: 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25',
};

const INPUT_CLASS =
  'w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--accent)]';
const LABEL_CLASS = 'mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]';

const emptyForm = () => ({
  title: '',
  description: '',
  category: 'UI Design' as StudioItem['category'],
  tools: '',
  coverImage: '',
  images: '',
  figmaLink: '',
  behanceLink: '',
  dribbbleLink: '',
  liveLink: '',
  published: false,
  featured: false,
  order: 0,
});

export default function StudioManager() {
  const [items, setItems] = useState<StudioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<StudioItem | null>(null);
  const [form, setForm] = useState(emptyForm);

  // Pro studio filters & view
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | StudioItem['category']>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'draft' | 'featured'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [previewItem, setPreviewItem] = useState<StudioItem | null>(null);
  const [previewImageIdx, setPreviewImageIdx] = useState(0);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/studio');
      const data = await parseApiJson<StudioItem[]>(res, 'Failed to load studio items');
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load studio items');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const loadItems = async () => {
      await fetchItems();
    };
    void loadItems();
  }, [fetchItems]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (statusFilter === 'live' && !item.published) return false;
      if (statusFilter === 'draft' && item.published) return false;
      if (statusFilter === 'featured' && !item.featured) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.tools || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [items, query, selectedCategory, statusFilter]);

  const totalAssetsCount = useMemo(
    () =>
      items.reduce((sum, item) => sum + (item.coverImage ? 1 : 0) + (item.images?.length ?? 0), 0),
    [items],
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      tools: form.tools
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      coverImage: form.coverImage.trim(),
      images: form.images
        .split('\n')
        .map((i) => i.trim())
        .filter(Boolean),
      figmaLink: form.figmaLink.trim(),
      behanceLink: form.behanceLink.trim(),
      dribbbleLink: form.dribbbleLink.trim(),
      liveLink: form.liveLink.trim(),
      published: form.published,
      featured: form.featured,
      order: form.order,
    };

    const method = editing ? 'PUT' : 'POST';
    const url = editing ? `/api/studio/${editing._id}` : '/api/studio';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to save studio work'));
        return;
      }
      setShowForm(false);
      setEditing(null);
      setForm(emptyForm());
      await fetchItems();
    } catch {
      setError('Network error while saving studio work.');
    } finally {
      setSaving(false);
    }
  };

  const quickPatch = async (
    id: string,
    patch: Partial<Pick<StudioItem, 'published' | 'featured'>>,
  ) => {
    setError(null);
    try {
      const res = await fetch(`/api/studio/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to update studio item'));
        return;
      }
      await fetchItems();
    } catch {
      setError('Network error while updating studio item.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this piece from Admin Studio?')) return;
    setError(null);
    try {
      const res = await fetch(`/api/studio/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to delete studio work'));
        return;
      }
      if (previewItem?._id === id) setPreviewItem(null);
      await fetchItems();
    } catch {
      setError('Network error while deleting studio work.');
    }
  };

  const handleEdit = (item: StudioItem) => {
    setEditing(item);
    setError(null);
    setForm({
      title: item.title,
      description: item.description || '',
      category: item.category,
      tools: (item.tools || []).join(', '),
      coverImage: item.coverImage || '',
      images: (item.images || []).join('\n'),
      figmaLink: item.figmaLink || '',
      behanceLink: item.behanceLink || '',
      dribbbleLink: item.dribbbleLink || '',
      liveLink: item.liveLink || '',
      published: item.published,
      featured: item.featured,
      order: item.order || 0,
    });
    setShowForm(true);
  };

  const openPreview = (item: StudioItem) => {
    setPreviewItem(item);
    setPreviewImageIdx(0);
  };

  const previewGallery = useMemo(() => {
    if (!previewItem) return [];
    const list: string[] = [];
    if (previewItem.coverImage) list.push(previewItem.coverImage);
    for (const img of previewItem.images || []) {
      if (img && !list.includes(img)) list.push(img);
    }
    return list;
  }, [previewItem]);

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

      {/* Studio KPI Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
            <span>Total Pieces</span>
            <Palette className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[var(--ink-primary)]">{items.length}</div>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
            <span>Live Published</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {items.filter((i) => i.published).length}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
            <span>Featured</span>
            <Sparkles className="h-4 w-4 text-amber-500" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-600 dark:text-amber-400">
            {items.filter((i) => i.featured).length}
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
            <span>Visual Assets</span>
            <Images className="h-4 w-4 text-indigo-500" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[var(--ink-primary)]">
            {totalAssetsCount}
          </div>
        </div>
      </section>

      {/* Pro Control Bar */}
      <section className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, tools, or categories..."
              aria-label="Search studio works"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-4 pl-10 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
              {(
                [
                  { key: 'all', label: 'All' },
                  { key: 'live', label: 'Live' },
                  { key: 'draft', label: 'Drafts' },
                  { key: 'featured', label: 'Featured' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                    statusFilter === tab.key
                      ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-2xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
              <button
                type="button"
                aria-label="Gallery grid view"
                onClick={() => setViewMode('grid')}
                className={`cursor-pointer rounded-lg p-1.5 transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-2xs'
                    : 'text-[var(--ink-muted)]'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Table list view"
                onClick={() => setViewMode('table')}
                className={`cursor-pointer rounded-lg p-1.5 transition-colors ${
                  viewMode === 'table'
                    ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-2xs'
                    : 'text-[var(--ink-muted)]'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setForm(emptyForm());
                setEditing(null);
                setError(null);
                setShowForm(true);
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              <Plus className="h-4 w-4" />
              <span>Add Studio Piece</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              selectedCategory === 'all'
                ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            All Categories ({items.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                  : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {cat} ({items.filter((i) => i.category === cat).length})
            </button>
          ))}
        </div>
      </section>

      {/* Lightbox Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${CATEGORY_BADGES[previewItem.category]}`}
                >
                  {previewItem.category}
                </span>
                <h2 className="text-lg font-bold text-[var(--ink-primary)]">{previewItem.title}</h2>
              </div>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setPreviewItem(null)}
                className="cursor-pointer rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-surface)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {previewGallery.length > 0 && (
              <div className="bg-[var(--bg-surface)] p-4">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-slate-950">
                  <Image
                    src={previewGallery[previewImageIdx] || previewGallery[0]}
                    alt={previewItem.title}
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 896px"
                    className="object-contain"
                  />
                </div>
                {previewGallery.length > 1 && (
                  <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                    {previewGallery.map((imgUrl, idx) => (
                      <button
                        key={imgUrl}
                        type="button"
                        onClick={() => setPreviewImageIdx(idx)}
                        className={`relative h-14 w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 ${
                          previewImageIdx === idx
                            ? 'border-[var(--accent)]'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <Image
                          src={imgUrl}
                          alt={`${previewItem.title} shot ${idx + 1}`}
                          fill
                          unoptimized
                          sizes="96px"
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-4 p-6">
              {previewItem.description && (
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {previewItem.description}
                </p>
              )}
              {previewItem.tools?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {previewItem.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-4 text-xs font-semibold">
                {previewItem.figmaLink && (
                  <a
                    href={previewItem.figmaLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--accent)] no-underline hover:underline"
                  >
                    Figma <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {previewItem.behanceLink && (
                  <a
                    href={previewItem.behanceLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--accent)] no-underline hover:underline"
                  >
                    Behance <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {previewItem.dribbbleLink && (
                  <a
                    href={previewItem.dribbbleLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--accent)] no-underline hover:underline"
                  >
                    Dribbble <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {previewItem.liveLink && (
                  <a
                    href={previewItem.liveLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--accent)] no-underline hover:underline"
                  >
                    Live Preview <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                {editing ? 'Edit Studio Piece' : 'Add New Studio Piece'}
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
                  <label className={LABEL_CLASS}>Title *</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Category *</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as StudioItem['category'] })
                    }
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Description</label>
                <textarea
                  rows={3}
                  className={INPUT_CLASS}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Tools &amp; Craft (comma separated)</label>
                <input
                  className={INPUT_CLASS}
                  value={form.tools}
                  placeholder="Figma, After Effects, Blender, Illustrator"
                  onChange={(e) => setForm({ ...form, tools: e.target.value })}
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
                    label="Upload Cover Visual"
                    namespace="studio"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onUploaded={(url) => setForm((current) => ({ ...current, coverImage: url }))}
                  />
                </div>
                {form.coverImage && (
                  <div className="relative mt-2.5 aspect-[16/9] w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                    <Image
                      src={form.coverImage}
                      alt="Cover preview"
                      fill
                      unoptimized
                      sizes="600px"
                      className="object-cover"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className={LABEL_CLASS}>Gallery Shots (one URL per line)</label>
                <textarea
                  rows={3}
                  className={`${INPUT_CLASS} font-mono text-xs`}
                  value={form.images}
                  placeholder="https://image1.webp&#10;https://image2.webp"
                  onChange={(e) => setForm({ ...form, images: e.target.value })}
                />
                <div className="mt-2">
                  <AdminMediaUpload
                    label="Upload Additional Gallery Shot"
                    namespace="studio"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onUploaded={(url) =>
                      setForm((current) => ({
                        ...current,
                        images: current.images ? `${current.images}\n${url}` : url,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="mb-3 text-xs font-bold text-[var(--ink-primary)]">
                  External Showcase Links
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className={LABEL_CLASS}>Figma</label>
                    <input
                      className={INPUT_CLASS}
                      value={form.figmaLink}
                      placeholder="https://figma.com/..."
                      onChange={(e) => setForm({ ...form, figmaLink: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Behance</label>
                    <input
                      className={INPUT_CLASS}
                      value={form.behanceLink}
                      placeholder="https://behance.net/..."
                      onChange={(e) => setForm({ ...form, behanceLink: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Dribbble</label>
                    <input
                      className={INPUT_CLASS}
                      value={form.dribbbleLink}
                      placeholder="https://dribbble.com/..."
                      onChange={(e) => setForm({ ...form, dribbbleLink: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Live Demo</label>
                    <input
                      className={INPUT_CLASS}
                      value={form.liveLink}
                      placeholder="https://..."
                      onChange={(e) => setForm({ ...form, liveLink: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--ink-secondary)]">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  />
                  Published Live
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--ink-secondary)]">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  Featured Piece
                </label>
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

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 cursor-pointer rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editing ? 'Update Studio Piece' : 'Publish to Studio'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="cursor-pointer rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--ink-secondary)]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Gallery Grid or Compact Table */}
      {loading ? (
        <div className="py-16 text-center text-sm text-[var(--ink-muted)]">
          Loading Studio workspace...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-12 text-center">
          <Palette className="mx-auto h-8 w-8 text-[var(--accent)]" aria-hidden="true" />
          <p className="mt-3 text-base font-semibold text-[var(--ink-primary)]">
            No studio pieces match your filter
          </p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Upload your first UI system, brand identity, or motion piece to populate Admin Studio.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => {
            const extraShots = item.images?.length ?? 0;
            return (
              <article
                key={item._id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/60 hover:shadow-md"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  {item.coverImage ? (
                    <Image
                      src={item.coverImage}
                      alt={item.title}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[var(--accent-tint)] via-[var(--bg-surface)] to-[var(--accent-secondary-tint)]">
                      <Palette className="h-8 w-8 text-[var(--accent)]/60" aria-hidden="true" />
                    </div>
                  )}

                  <span
                    className={`absolute top-3 left-3 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm ${CATEGORY_BADGES[item.category]}`}
                  >
                    {item.category}
                  </span>

                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    {extraShots > 0 && (
                      <span className="rounded-full bg-slate-900/75 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                        +{extraShots}
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label="Preview studio piece"
                      onClick={() => openPreview(item)}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-900/75 text-white backdrop-blur-xs transition-colors hover:bg-[var(--accent)]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-[var(--ink-primary)]">{item.title}</h3>
                    <button
                      type="button"
                      aria-label={item.featured ? 'Unfeature piece' : 'Feature piece'}
                      onClick={() => quickPatch(item._id, { featured: !item.featured })}
                      className={`shrink-0 cursor-pointer rounded-lg p-1.5 transition-colors ${
                        item.featured
                          ? 'bg-amber-500/15 text-amber-500'
                          : 'text-[var(--ink-muted)] hover:bg-[var(--bg-surface)]'
                      }`}
                    >
                      <Star
                        className="h-4 w-4"
                        fill={item.featured ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {item.description && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {item.description}
                    </p>
                  )}

                  {item.tools?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.tools.slice(0, 4).map((tool) => (
                        <span
                          key={tool}
                          className="rounded-md bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4">
                    <button
                      type="button"
                      onClick={() => quickPatch(item._id, { published: !item.published })}
                      className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        item.published
                          ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {item.published ? 'Live' : 'Draft'}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        aria-label="Delete piece"
                        onClick={() => handleDelete(item._id)}
                        className="cursor-pointer rounded-lg border border-red-500/20 bg-red-500/10 p-1.5 text-red-500 hover:bg-red-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--ink-muted)]">
              <tr>
                <th className="px-4 py-3">Piece</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredItems.map((item) => (
                <tr key={item._id} className="hover:bg-[var(--bg-surface)]/50">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[var(--ink-primary)]">{item.title}</div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      {(item.tools || []).slice(0, 3).join(' · ') || 'Studio asset'}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${CATEGORY_BADGES[item.category]}`}
                    >
                      {item.category}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => quickPatch(item._id, { published: !item.published })}
                      className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        item.published
                          ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {item.published ? 'Live' : 'Draft'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => quickPatch(item._id, { featured: !item.featured })}
                      className={`cursor-pointer rounded-lg p-1.5 ${
                        item.featured ? 'text-amber-500' : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      <Star className="h-4 w-4" fill={item.featured ? 'currentColor' : 'none'} />
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openPreview(item)}
                        className="cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)]"
                      >
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        className="cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="cursor-pointer rounded-lg border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-500"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
