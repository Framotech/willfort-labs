'use client';

import { useState, useEffect, useCallback } from 'react';
import { parseApiJson, readApiError } from '@/lib/admin-client';

interface SiteConfigForm {
  name: string;
  title: string;
  bio: string;
  email: string;
  location: string;
  availability: string;
  avatar: string;
  resume: string;
  github: string;
  twitter: string;
  linkedin: string;
  youtube: string;
  website: string;
  theme: 'light' | 'dark' | 'system';
  seoTitle: string;
  seoDesc: string;
  showBlog: boolean;
  showVideos: boolean;
  showCourses: boolean;
  showHireMe: boolean;
}

type SocialKey = 'github' | 'twitter' | 'linkedin' | 'youtube' | 'website';
type FeatureKey = 'showBlog' | 'showVideos' | 'showCourses' | 'showHireMe';

const defaultForm: SiteConfigForm = {
  name: 'Willfort Labs',
  title: 'Applied Technology & Scientific Research Firm',
  bio: '',
  email: '',
  location: 'Accra, Ghana',
  availability: 'open',
  avatar: '',
  resume: '',
  github: 'https://github.com/Framotech',
  twitter: '',
  linkedin: 'https://www.linkedin.com/in/francisamoako',
  youtube: '',
  website: 'https://willfortlabs.com',
  theme: 'system',
  seoTitle: '',
  seoDesc: '',
  showBlog: true,
  showVideos: true,
  showCourses: true,
  showHireMe: true,
};

const INPUT_CLASS =
  'w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--accent)]';
const LABEL_CLASS =
  'mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]';

export default function SettingsManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<SiteConfigForm>(defaultForm);

  const fetchConfig = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/config');
      const data = await parseApiJson<Partial<SiteConfigForm>>(res, 'Failed to load firm settings');
      setForm({ ...defaultForm, ...data });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load firm settings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await fetchConfig();
    };
    void load();
  }, [fetchConfig]);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch('/api/config', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to save firm settings'));
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    } catch {
      setError('Network error while saving firm settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center font-mono text-xs text-[var(--ink-muted)]">
        Loading firm settings...
      </div>
    );
  }

  const socials: { key: SocialKey; label: string }[] = [
    { key: 'github', label: 'GitHub' },
    { key: 'linkedin', label: 'LinkedIn' },
    { key: 'youtube', label: 'YouTube (Academy Channel)' },
    { key: 'twitter', label: 'Twitter / X' },
    { key: 'website', label: 'Official Website' },
  ];

  const features: { key: FeatureKey; label: string }[] = [
    { key: 'showBlog', label: 'Show DeepMinds Research' },
    { key: 'showVideos', label: 'Show Video Library' },
    { key: 'showCourses', label: 'Show Willfort Academy' },
    { key: 'showHireMe', label: 'Show Partnerships Intake' },
  ];

  return (
    <div className="max-w-3xl space-y-6 p-6 lg:p-8">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
          <div className="mb-4 border-b border-[var(--border-subtle)] pb-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--accent)] uppercase">
            Institutional Identity
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLASS}>Firm / Display Name</label>
                <input
                  className={INPUT_CLASS}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Institutional Tagline</label>
                <input
                  className={INPUT_CLASS}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className={LABEL_CLASS}>Mission Bio</label>
              <textarea
                className={`${INPUT_CLASS} min-h-[96px] resize-y`}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className={LABEL_CLASS}>Contact Email</label>
                <input
                  type="email"
                  className={INPUT_CLASS}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Headquarters</label>
                <input
                  className={INPUT_CLASS}
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Default Theme</label>
                <select
                  className={INPUT_CLASS}
                  value={form.theme}
                  onChange={(e) =>
                    setForm({ ...form, theme: e.target.value as 'light' | 'dark' | 'system' })
                  }
                >
                  <option value="light">Light Editorial</option>
                  <option value="dark">Dark Lab</option>
                  <option value="system">System Preference</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className={LABEL_CLASS}>Avatar / Mark URL</label>
                <input
                  className={INPUT_CLASS}
                  value={form.avatar}
                  placeholder="https://..."
                  onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Founder Dossier URL</label>
                <input
                  className={INPUT_CLASS}
                  value={form.resume}
                  placeholder="https://..."
                  onChange={(e) => setForm({ ...form, resume: e.target.value })}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Partnership Availability</label>
                <select
                  className={INPUT_CLASS}
                  value={form.availability}
                  onChange={(e) => setForm({ ...form, availability: e.target.value })}
                >
                  <option value="open">Open for Partnerships</option>
                  <option value="busy">Limited Capacity</option>
                  <option value="closed">Waitlist Only</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
          <div className="mb-4 border-b border-[var(--border-subtle)] pb-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--accent)] uppercase">
            Social &amp; Distribution Channels
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {socials.map(({ key, label }) => (
              <div key={key}>
                <label className={LABEL_CLASS}>{label}</label>
                <input
                  className={INPUT_CLASS}
                  value={form[key]}
                  placeholder="https://..."
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
          <div className="mb-4 border-b border-[var(--border-subtle)] pb-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--accent)] uppercase">
            SEO &amp; Surface Flags
          </div>
          <div className="space-y-4">
            <div>
              <label className={LABEL_CLASS}>SEO Title</label>
              <input
                className={INPUT_CLASS}
                value={form.seoTitle}
                onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>SEO Description</label>
              <textarea
                className={`${INPUT_CLASS} min-h-[76px] resize-y`}
                value={form.seoDesc}
                onChange={(e) => setForm({ ...form, seoDesc: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
              {features.map(({ key, label }) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
                >
                  <input
                    type="checkbox"
                    checked={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                  />
                  <div>
                    <div className="text-sm font-semibold text-[var(--ink-primary)]">{label}</div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      {form[key] ? 'Visible on public site' : 'Hidden from public site'}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </section>

        <div>
          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-lg bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            {saving ? 'Saving...' : saved ? 'Saved Successfully' : 'Save Firm Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
