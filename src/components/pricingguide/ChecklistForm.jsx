import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { isValidEmail } from '@/lib/formValidation';
import { getLeadSource } from '@/lib/leadSource';
import HoneypotField from '@/components/shared/HoneypotField';

export default function ChecklistForm() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await base44.functions.invoke('submitLead', {
        kind: 'pricingGuideChecklist',
        data: { email: email.trim() },
        hp: e.target.elements.fx_trap_7?.value || '',
        source: getLeadSource(),
      });
      setSubmitted(true);
    } catch {
      setError('Something went wrong. Please try again.');
    }
    setSubmitting(false);
  };

  if (submitted) {
    return <p className="text-sm font-body font-medium text-foreground" role="status">Sent. Check your inbox in a few minutes.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <HoneypotField />
      <label htmlFor="checklist-email" className="block text-sm font-body text-foreground">Want these for your calls? We'll email you the checklist.</label>
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          id="checklist-email"
          required
          type="email"
          autoComplete="email"
          aria-label="Email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 border border-border bg-background rounded-sm px-4 py-3 text-base font-body focus:outline-none focus:border-accent transition-colors"
        />
        <button type="submit" disabled={submitting} className="border border-foreground text-foreground text-sm font-body font-medium px-5 py-3 rounded-sm hover:bg-foreground hover:text-background transition-colors disabled:opacity-60">
          {submitting ? 'Sending…' : 'Email me the checklist'}
        </button>
      </div>
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
    </form>
  );
}