'use client';

import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import type { InquiryType } from '@/lib/domain-constants';

const INQUIRY_OPTIONS: readonly { value: InquiryType; label: string }[] = [
  { value: 'partnership', label: 'Institutional Research Collaboration' },
  { value: 'solution', label: 'Custom Applied System / Engineering' },
  { value: 'academy', label: 'Corporate & Institutional Academy Training' },
  { value: 'advisory', label: 'Technical & Systems Advisory' },
  { value: 'research', label: 'DeepMinds Publication / Fellowship' },
];

export default function PartnershipsIntakeForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [inquiryType, setInquiryType] = useState<InquiryType>('partnership');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          organization,
          inquiryType,
          subject: subject.trim() || `Partnership Inquiry (${inquiryType})`,
          message,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        fieldErrors?: Record<string, string[]>;
        transmissionID?: string;
      } | null;

      if (!response.ok) {
        const firstFieldError = payload?.fieldErrors
          ? Object.values(payload.fieldErrors).flat()[0]
          : null;
        setErrorMessage(
          firstFieldError ||
            payload?.error ||
            'Unable to submit inquiry. Please review your input.',
        );
        return;
      }

      setSubmittedId(payload?.transmissionID ?? 'received');
      setName('');
      setEmail('');
      setOrganization('');
      setSubject('');
      setMessage('');
    } catch {
      setErrorMessage('Network error while submitting your inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedId) {
    return (
      <div className="rounded-3xl border border-emerald-500/30 bg-[var(--bg-elevated)] p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" aria-hidden="true" />
        <h3 className="mt-4 text-xl font-bold text-[var(--ink-primary)]">
          Partnership Inquiry Received
        </h3>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          Your brief has been routed to the Willfort Labs Partnerships Desk. We typically respond
          within 2 business days.
        </p>
        <p className="mt-3 font-mono text-xs text-[var(--ink-muted)]">Reference: {submittedId}</p>
        <button
          type="button"
          onClick={() => setSubmittedId(null)}
          className="mt-6 cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2 text-sm font-semibold text-[var(--ink-primary)] hover:border-[var(--accent)]"
        >
          Submit Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-xs sm:p-8"
    >
      <h3 className="text-xl font-bold tracking-tight text-[var(--ink-primary)]">
        Initiate a Collaboration Brief
      </h3>
      <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
        Share your scope, operational context, or training objectives. All submissions route
        directly to DevOS Pro Partner CRM.
      </p>

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400"
        >
          {errorMessage}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="partner-name"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
          >
            Full Name *
          </label>
          <input
            id="partner-name"
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Dr. Ama Mensah"
            className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="partner-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
          >
            Work Email *
          </label>
          <input
            id="partner-email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@institution.org"
            className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="partner-org"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
          >
            Organization / Institution
          </label>
          <input
            id="partner-org"
            type="text"
            value={organization}
            onChange={(event) => setOrganization(event.target.value)}
            placeholder="Hospital, Lab, University, or Enterprise"
            className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="partner-track"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
          >
            Engagement Track
          </label>
          <select
            id="partner-track"
            value={inquiryType}
            onChange={(event) => setInquiryType(event.target.value as InquiryType)}
            className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
          >
            {INQUIRY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label
          htmlFor="partner-subject"
          className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
        >
          Brief Title
        </label>
        <input
          id="partner-subject"
          type="text"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          placeholder="e.g., Clinical Triage Pilot or Enterprise AI Workshop"
          className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      <div className="mt-4">
        <label
          htmlFor="partner-message"
          className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
        >
          Scope &amp; Objectives *
        </label>
        <textarea
          id="partner-message"
          required
          minLength={10}
          rows={5}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Describe the problem statement, timeline, and desired outcome..."
          className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>{submitting ? 'Submitting...' : 'Submit Partnership Brief'}</span>
      </button>
    </form>
  );
}
