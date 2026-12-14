import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { validateLead } from '@/lib/formValidation';
import { getLeadSource } from '@/lib/leadSource';
import HoneypotField from '@/components/shared/HoneypotField';
import { NEEDS, needForPath } from './pricingPaths';

const inputCls = 'w-full border border-border bg-background rounded-sm px-4 py-3 text-base font-body focus:outline-none focus:border-accent transition-colors';
const labelCls = 'block text-xs uppercase tracking-widest text-muted-foreground mb-2 font-body';

export default function PricingQuoteForm({ pricingPath }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [need, setNeed] = useState(needForPath(pricingPath));
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // A new panel tap preselects the matching option.
  useEffect(() => {
    if (pricingPath) setNeed(needForPath(pricingPath));
  }, [pricingPath]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validateLead({ name, email, interest: need }, ['name', 'email', 'interest']);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await base44.functions.invoke('submitLead', {
        kind: 'pricingGuide',
        data: { name, email, interest: need, pricing_path: pricingPath || '' },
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
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center gap-4">
        <CheckCircle className="w-12 h-12 text-accent" />
        <h3 className="font-heading text-2xl font-normal text-foreground">We've got your message.</h3>
        <p className="text-muted-foreground font-body text-sm max-w-xs leading-relaxed">Someone from our team will be in touch within one business day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <HoneypotField />
      <div>
        <label htmlFor="pg-name" className={labelCls}>Name *</label>
        <input id="pg-name" required type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
      </div>
      <div>
        <label htmlFor="pg-email" className={labelCls}>Email *</label>
        <input id="pg-email" required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
      </div>
      <div>
        <label htmlFor="pg-need" className={labelCls}>What do you need? *</label>
        <select id="pg-need" required value={need} onChange={(e) => setNeed(e.target.value)} className={inputCls}>
          <option value="" disabled>Select one</option>
          {NEEDS.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>
      <button type="submit" disabled={submitting} className="w-full bg-accent text-white text-sm font-body font-medium px-6 py-4 rounded-sm hover:bg-accent/90 transition-colors disabled:opacity-60">
        {submitting ? 'Sending…' : 'Send me a quote'}
      </button>
      {error && <p className="text-sm text-destructive text-center" role="alert">{error}</p>}
      <p className="text-sm text-muted-foreground font-body text-center">
        Prefer to talk it through? <Link to="/contact" className="text-accent underline underline-offset-2">Book a free consult</Link>
      </p>
    </form>
  );
}