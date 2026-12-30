'use client';

import { useState, useEffect, useCallback } from 'react';
import { Building2, Mail, Trash2 } from 'lucide-react';
import { parseApiJson, readApiError } from '@/lib/admin-client';
import {
  DEAL_STAGES,
  INQUIRY_TYPES,
  type DealStage,
  type InquiryType,
} from '@/lib/domain-constants';

interface Lead {
  _id: string;
  name: string;
  email: string;
  organization?: string;
  inquiryType?: InquiryType;
  stage?: DealStage;
  source?: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied' | 'archived';
  createdAt: string;
}

export default function LeadsManager() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Lead | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStage, setFilterStage] = useState<string>('all');

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/leads');
      const data = await parseApiJson<Lead[]>(res, 'Failed to load leads');
      const list = Array.isArray(data) ? data : [];
      setLeads(list);
      setSelected((prev) => (prev ? (list.find((l) => l._id === prev._id) ?? null) : null));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load leads');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await fetchLeads();
    };
    void load();
  }, [fetchLeads]);

  const updateLead = async (id: string, patch: Partial<Pick<Lead, 'status' | 'stage'>>) => {
    setError(null);
    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to update lead'));
        return;
      }
      await fetchLeads();
    } catch {
      setError('Network error while updating lead.');
    }
  };

  const deleteLead = async (id: string) => {
    if (!confirm('Delete this inquiry?')) return;
    setError(null);
    try {
      const res = await fetch(`/api/leads/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to delete lead'));
        return;
      }
      setSelected(null);
      await fetchLeads();
    } catch {
      setError('Network error while deleting lead.');
    }
  };

  const filteredLeads = leads.filter((lead) => {
    if (filterType !== 'all' && (lead.inquiryType || 'general') !== filterType) return false;
    if (filterStage !== 'all' && (lead.stage || 'new') !== filterStage) return false;
    return true;
  });

  return (
    <div className="space-y-5 p-6 lg:p-8">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500"
        >
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-[var(--ink-muted)]">
          Showing {filteredLeads.length} of {leads.length} inquiries
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by inquiry type"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)]"
          >
            <option value="all">All Categories</option>
            {INQUIRY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by stage"
            value={filterStage}
            onChange={(e) => setFilterStage(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)]"
          >
            <option value="all">All Stages</option>
            {DEAL_STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Leads List */}
        <div className="space-y-2.5 lg:col-span-5">
          {loading ? (
            <div className="py-12 text-center text-sm text-[var(--ink-muted)]">
              Loading inquiries...
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-10 text-center text-sm text-[var(--ink-muted)]">
              No matching inquiries.
            </div>
          ) : (
            filteredLeads.map((lead) => {
              const isSelected = selected?._id === lead._id;
              return (
                <button
                  key={lead._id}
                  type="button"
                  onClick={() => setSelected(lead)}
                  className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition-colors ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent-tint)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent)]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="truncate font-semibold text-[var(--ink-primary)]">
                      {lead.name}
                    </div>
                    <span className="shrink-0 rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[var(--accent)]">
                      {lead.stage || lead.status}
                    </span>
                  </div>
                  {lead.organization && (
                    <div className="mt-0.5 flex items-center gap-1 text-xs text-[var(--ink-secondary)]">
                      <Building2 className="h-3 w-3 text-[var(--ink-muted)]" />
                      {lead.organization}
                    </div>
                  )}
                  <div className="mt-1 truncate text-xs text-[var(--ink-muted)]">
                    {lead.subject || lead.email}
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-[11px] capitalize text-[var(--ink-muted)]">
                    <span>{lead.inquiryType || 'general'}</span>
                    <span>&middot;</span>
                    <span>{lead.status}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Lead Detail Panel */}
        <div className="sticky top-24 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 lg:col-span-7">
          {!selected ? (
            <div className="py-16 text-center text-sm text-[var(--ink-muted)]">
              Select an inquiry to view the message and update its status.
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <h3 className="text-lg font-bold text-[var(--ink-primary)]">{selected.name}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[var(--ink-muted)]">
                    <a
                      href={`mailto:${selected.email}`}
                      className="inline-flex items-center gap-1 text-[var(--accent)] no-underline hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {selected.email}
                    </a>
                    {selected.organization && (
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5" />
                        {selected.organization}
                      </span>
                    )}
                    <span className="rounded-full bg-[var(--accent-tint)] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[var(--accent)]">
                      {selected.inquiryType || 'general'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteLead(selected._id)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-red-500/20 bg-red-500/10 px-3.5 py-1.5 text-xs font-medium text-red-500 hover:bg-red-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>

              {selected.subject && (
                <div>
                  <div className="mb-1 text-xs font-semibold text-[var(--ink-muted)]">Subject</div>
                  <div className="text-sm font-medium text-[var(--ink-primary)]">
                    {selected.subject}
                  </div>
                </div>
              )}

              <div>
                <div className="mb-1.5 text-xs font-semibold text-[var(--ink-muted)]">Message</div>
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm leading-relaxed whitespace-pre-wrap text-[var(--ink-secondary)]">
                  {selected.message}
                </div>
              </div>

              {/* Pipeline Stage */}
              <div>
                <div className="mb-2 text-xs font-semibold text-[var(--ink-muted)]">Stage</div>
                <div className="flex flex-wrap gap-2">
                  {DEAL_STAGES.map((stage) => {
                    const active = (selected.stage || 'new') === stage;
                    return (
                      <button
                        key={stage}
                        type="button"
                        onClick={() => updateLead(selected._id, { stage })}
                        className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-tint)] font-semibold text-[var(--accent)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {stage}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Inbox Status */}
              <div>
                <div className="mb-2 text-xs font-semibold text-[var(--ink-muted)]">Status</div>
                <div className="flex flex-wrap gap-2">
                  {(['new', 'read', 'replied', 'archived'] as const).map((status) => {
                    const active = selected.status === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => updateLead(selected._id, { status })}
                        className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent)] font-semibold text-white'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {status}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
