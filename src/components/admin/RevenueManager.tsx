'use client';

import { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Plus, X } from 'lucide-react';
import { parseApiJson, readApiError } from '@/lib/admin-client';
import { REVENUE_CATEGORIES, type RevenueCategory } from '@/lib/domain-constants';

interface Revenue {
  _id: string;
  title: string;
  amount: number;
  currency: string;
  category: RevenueCategory;
  client: string;
  project: string;
  status: 'received' | 'pending' | 'overdue';
  date: string;
  notes: string;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--accent)]';
const LABEL_CLASS =
  'mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]';

const emptyForm = () => ({
  title: '',
  amount: 0,
  currency: 'USD',
  category: 'solutions' as RevenueCategory,
  client: '',
  project: '',
  status: 'pending' as 'received' | 'pending' | 'overdue',
  date: new Date().toISOString().split('T')[0],
  notes: '',
});

const CATEGORY_LABELS: Record<RevenueCategory, string> = {
  academy: 'Willfort Academy',
  solutions: 'Applied Solutions',
  research_grant: 'Research Grant',
  advisory: 'Advisory',
  saas: 'SaaS / Platform',
  freelance: 'Freelance (Legacy)',
  course: 'Course (Legacy)',
  consulting: 'Consulting (Legacy)',
  other: 'Other',
};

export default function RevenueManager() {
  const [entries, setEntries] = useState<Revenue[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/revenue');
      const data = await parseApiJson<Revenue[]>(res, 'Failed to load revenue ledger');
      setEntries(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load revenue ledger');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await fetchEntries();
    };
    void load();
  }, [fetchEntries]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/revenue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to record revenue entry'));
        return;
      }
      setShowForm(false);
      setForm(emptyForm());
      await fetchEntries();
    } catch {
      setError('Network error while recording revenue entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this revenue entry?')) return;
    setError(null);
    try {
      const res = await fetch(`/api/revenue/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to delete revenue entry'));
        return;
      }
      await fetchEntries();
    } catch {
      setError('Network error while deleting revenue entry.');
    }
  };

  const updateStatus = async (id: string, status: Revenue['status']) => {
    setError(null);
    try {
      const res = await fetch(`/api/revenue/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to update status'));
        return;
      }
      await fetchEntries();
    } catch {
      setError('Network error while updating status.');
    }
  };

  const visibleEntries =
    filterCategory === 'all' ? entries : entries.filter((e) => e.category === filterCategory);

  const totalReceived = visibleEntries
    .filter((e) => e.status === 'received')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalPending = visibleEntries
    .filter((e) => e.status === 'pending')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalOverdue = visibleEntries
    .filter((e) => e.status === 'overdue')
    .reduce((sum, e) => sum + e.amount, 0);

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

      {/* KPI summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: 'Total Received',
            value: totalReceived,
            Icon: CheckCircle2,
            tone: 'text-emerald-500',
          },
          { label: 'Pending Invoices', value: totalPending, Icon: Clock, tone: 'text-amber-500' },
          { label: 'Overdue', value: totalOverdue, Icon: AlertTriangle, tone: 'text-red-500' },
        ].map(({ label, value, Icon, tone }) => (
          <div
            key={label}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <Icon className={`h-5 w-5 ${tone}`} aria-hidden="true" />
              <span className="font-mono text-[10px] tracking-wider text-[var(--ink-muted)] uppercase">
                Ledger
              </span>
            </div>
            <div className={`font-mono text-2xl font-bold ${tone}`}>${value.toLocaleString()}</div>
            <div className="mt-1 text-xs text-[var(--ink-muted)]">{label}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="font-mono text-xs text-[var(--ink-muted)]">
            {visibleEntries.length} entries &middot; Tracked total: $
            {(totalReceived + totalPending + totalOverdue).toLocaleString()}
          </div>
          <select
            aria-label="Filter revenue stream"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--ink-primary)]"
          >
            <option value="all">All Revenue Streams</option>
            {REVENUE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setError(null);
            setShowForm(true);
          }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
        >
          <Plus className="h-4 w-4" />
          Add Entry
        </button>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                Record Firm Revenue Entry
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
                  placeholder="Enterprise pilot deployment, Academy cohort tuition..."
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>Amount *</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    className={INPUT_CLASS}
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                    required
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Currency</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.currency}
                    onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  >
                    {['USD', 'GHS', 'EUR', 'GBP'].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Revenue Stream</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as RevenueCategory })
                    }
                  >
                    {REVENUE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {CATEGORY_LABELS[c]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Client / Partner</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.client}
                    onChange={(e) => setForm({ ...form, client: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Linked Project / Track</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.project}
                    onChange={(e) => setForm({ ...form, project: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Status</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as Revenue['status'] })
                    }
                  >
                    <option value="pending">Pending</option>
                    <option value="received">Received</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Date</label>
                  <input
                    type="date"
                    className={INPUT_CLASS}
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Notes</label>
                <textarea
                  className={`${INPUT_CLASS} min-h-[72px] resize-y`}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 cursor-pointer rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
                >
                  {saving ? 'Recording...' : 'Add Entry'}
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

      {/* Entries List */}
      {loading ? (
        <div className="py-12 text-center font-mono text-xs text-[var(--ink-muted)]">
          Loading ledger...
        </div>
      ) : visibleEntries.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-12 text-center font-mono text-xs text-[var(--ink-muted)]">
          No revenue entries recorded for this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleEntries.map((entry) => (
            <div
              key={entry._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-[var(--accent-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)] uppercase">
                    {CATEGORY_LABELS[entry.category] || entry.category}
                  </span>
                  <span className="font-semibold text-[var(--ink-primary)]">{entry.title}</span>
                </div>
                <div className="mt-1 text-xs text-[var(--ink-muted)]">
                  {[
                    entry.client ? `Client: ${entry.client}` : '',
                    entry.project ? `Project: ${entry.project}` : '',
                    entry.date ? new Date(entry.date).toLocaleDateString() : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              </div>

              <div className="font-mono text-lg font-bold text-[var(--ink-primary)]">
                {entry.currency} {entry.amount.toLocaleString()}
              </div>

              <div className="flex items-center gap-2">
                <select
                  aria-label="Payment status"
                  value={entry.status}
                  onChange={(e) => updateStatus(entry._id, e.target.value as Revenue['status'])}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink-primary)] uppercase"
                >
                  <option value="pending">Pending</option>
                  <option value="received">Received</option>
                  <option value="overdue">Overdue</option>
                </select>
                <button
                  type="button"
                  onClick={() => handleDelete(entry._id)}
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
