import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { escapeHtml, clip } from '../../shared/escapeHtml.ts';
import { allow, clientIp } from '../../shared/rateLimit.ts';

const RCASAS = 'rcasas@fahrenheitmarketing.com';
const SBOSCH = 'sbosch@fahrenheitmarketing.com';

// Narrow, fixed set of lead forms: each defines its subject prefix, recipients and allowed fields.
const KINDS: Record<string, { title: string; subject: string; to: string[]; fromName: string; fields: [string, string][]; subjectFor?: (v: Record<string, string>) => string }> = {
  cybermonday: {
    title: 'New Cyber Monday offer claim', subject: 'Cyber Monday offer', to: [RCASAS, SBOSCH], fromName: 'Fahrenheit Website',
    fields: [['name', 'Name'], ['email', 'Email'], ['company', 'Company'], ['website', 'Website'], ['interest', 'Offer'], ['message', 'Message']],
    subjectFor: (v) => `Cyber Monday offer: ${v.interest} from ${v.company}`.replace(/[\r\n]+/g, ' ').slice(0, 200),
  },
  contact: {
    title: 'New Contact Submission', subject: 'New Contact Form', to: [RCASAS, SBOSCH], fromName: 'Fahrenheit Website',
    fields: [['name', 'Name'], ['email', 'Email'], ['company', 'Company'], ['phone', 'Phone'], ['service_interest', 'Service Interest'], ['message', 'Message']],
  },
  promo: {
    title: 'New inquiry from the Fahrenheit Promo page', subject: 'Promo Page Inquiry', to: [RCASAS, SBOSCH], fromName: 'Fahrenheit Website',
    fields: [['name', 'Name'], ['email', 'Email'], ['company', 'Company'], ['phone', 'Phone'], ['interest', 'Service Interest'], ['message', 'Message']],
  },
  retainer: {
    title: 'New retainer inquiry from the Fahrenheit Retainer landing page', subject: 'Retainer Inquiry', to: [RCASAS, SBOSCH], fromName: 'Fahrenheit Website',
    fields: [['name', 'Name'], ['email', 'Email'], ['company', 'Company'], ['phone', 'Phone'], ['tier', 'Interested Tier'], ['message', 'Message']],
  },
  website: {
    title: 'New website redesign inquiry from the Fahrenheit Website Redesign landing page', subject: 'Website Redesign Inquiry', to: [RCASAS, SBOSCH], fromName: 'Fahrenheit Website',
    fields: [['name', 'Name'], ['email', 'Email'], ['company', 'Company'], ['phone', 'Phone'], ['website', 'Current Website'], ['message', 'Message']],
  },
  emailMarketing: {
    title: 'New inquiry from the Email Marketing page', subject: 'Email Marketing Inquiry', to: [RCASAS, SBOSCH], fromName: 'Fahrenheit Website',
    fields: [['name', 'Name'], ['email', 'Email'], ['company', 'Company'], ['phone', 'Phone'], ['message', 'Message']],
  },
  pricingGuide: {
    title: 'New quote request from the Pricing Guide landing page', subject: 'Pricing Guide Quote Request', to: [RCASAS, SBOSCH], fromName: 'Fahrenheit Website',
    fields: [['name', 'Name'], ['email', 'Email'], ['interest', 'What they need'], ['pricing_path', 'Selected pricing path']],
  },
  pricingGuideChecklist: {
    title: 'New checklist request from the Pricing Guide landing page', subject: 'Pricing Guide Checklist Request', to: [RCASAS, SBOSCH], fromName: 'Fahrenheit Website',
    fields: [['name', 'Name'], ['email', 'Email']],
  },
  quick: {
    title: 'Quick lead from the Promo page', subject: 'Get in Touch Request', to: [RCASAS, SBOSCH], fromName: 'Fahrenheit Website',
    fields: [['name', 'Name'], ['email', 'Email'], ['url', 'Business URL']],
  },
};

const REQUIRED: Record<string, string[]> = {
  contact: ['name', 'email', 'company', 'phone', 'service_interest', 'message'],
  promo: ['name', 'email', 'company', 'phone', 'interest', 'message'],
  retainer: ['name', 'email', 'company', 'phone', 'tier', 'message'],
  website: ['name', 'email', 'company', 'phone', 'message'],
  emailMarketing: ['name', 'email', 'company', 'phone', 'message'],
  quick: ['name', 'email', 'url'],
  cybermonday: ['name', 'email', 'company', 'website', 'interest'],
  pricingGuide: ['name', 'email', 'interest'],
  pricingGuideChecklist: ['name', 'email'],
};

const PRICING_GUIDE_NEEDS = ['Website redesign', 'Marketing retainer', 'Cold email', 'Not sure yet'];

const CYBER_MONDAY_OFFERS = ['Email Marketing', 'Managed Hosting', 'Both'];

// Phrases that mark a pitch (guest posts, backlinks, white label) rather than a service inquiry.
const PARTNERSHIP_SIGNALS = ['we help businesses', 'our team specializes', 'partnership', 'white label', 'guest post', 'backlinks'];

function looksLikePartnership(message: string): boolean {
  const text = ` ${message.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;
  return PARTNERSHIP_SIGNALS.some((signal) => text.includes(` ${signal} `));
}

// Forwards a validated lead to GoHighLevel. Never throws; never logs the payload or URL.
type LeadSource = { source: string; medium: string; page: string };

async function sendToGoHighLevel(kind: string, values: Record<string, string>, src: LeadSource): Promise<void> {
  const url = (Deno.env.get('GHL_WEBHOOK_URL') || '').trim();
  if (!url) return;
  const [firstName = '', ...rest] = (values.name || '').trim().split(/\s+/);
  const payload = {
    kind,
    firstName,
    lastName: rest.join(' '),
    email: values.email || '',
    phone: values.phone || '',
    companyName: values.company || '',
    website: kind === 'website' || kind === 'cybermonday' ? values.website || '' : kind === 'quick' ? values.url || '' : '',
    message: values.message || '',
    serviceInterest: values.service_interest || values.interest || '',
    tier: values.tier || '',
    pricingPath: values.pricing_path || '',
    sourcePage: kind,
    source: src.source,
    medium: src.medium,
    formPage: src.page,
  };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.warn(`submitLead: GoHighLevel forward failed (kind=${kind}, status=${res.status})`);
  } catch (error) {
    const reason = error instanceof Error && error.name === 'TimeoutError' ? 'timeout' : 'network error';
    console.warn(`submitLead: GoHighLevel forward failed (kind=${kind}, status=${reason})`);
  }
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const { kind, data, hp, source } = await req.json().catch(() => ({}));
    const cfg = KINDS[kind];
    if (!cfg || !data || typeof data !== 'object') {
      return Response.json({ error: 'Invalid request' }, { status: 400 });
    }
    // Spam trap filled in: pretend it worked, send nothing.
    if (hp) {
      console.warn(`submitLead: spam trap filled, submission dropped (kind=${kind}, trap length=${String(hp).length})`);
      return Response.json({ success: true });
    }
    if (!(await allow(base44, `lead:${clientIp(req)}`, 5, 3600))) {
      return Response.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const values: Record<string, string> = {};
    for (const [key] of cfg.fields) {
      values[key] = clip((data as Record<string, unknown>)[key], key === 'message' ? 3000 : 300);
    }
    // The checklist form only asks for an email; use it as the display name.
    if (kind === 'pricingGuideChecklist' && !values.name) values.name = values.email;
    if (!values.name || !values.email) {
      return Response.json({ error: 'Name and email are required' }, { status: 400 });
    }

    // Where the lead came from: captured by the form from UTM tags, the referring site or the page itself.
    const rawSource = (source && typeof source === 'object' ? source : {}) as Record<string, unknown>;
    const src: LeadSource = {
      source: clip(rawSource.source, 80),
      medium: clip(rawSource.medium, 80),
      page: clip(rawSource.page, 200),
    };

    const required = REQUIRED[kind];
    const phoneDigits = (values.phone || '').replace(/\D/g, '');
    const valid = required.every((k) => values[k])
      && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)
      && (!required.includes('phone') || (/^[\d\s()+\-.]+$/.test(values.phone) && phoneDigits.length >= 7 && phoneDigits.length <= 15));
    if (kind === 'cybermonday' && !CYBER_MONDAY_OFFERS.includes(values.interest)) {
      return Response.json({ error: 'Please choose an offer' }, { status: 400 });
    }
    if (kind === 'pricingGuide' && !PRICING_GUIDE_NEEDS.includes(values.interest)) {
      return Response.json({ error: 'Please choose what you need' }, { status: 400 });
    }
    if (!valid) {
      return Response.json({ error: 'Please complete all required fields with a valid email and phone number' }, { status: 400 });
    }

    // A pitch in the message wins over the dropdown choice, so the lead is stored, emailed and
    // forwarded as a partnership.
    if (values.service_interest && looksLikePartnership(values.message || '')) {
      values.service_interest = 'partnership';
    }

    await sendToGoHighLevel(kind, values, src);

    // Contact submissions are also stored as leads, server-side
    if (kind === 'contact') {
      const SERVICE_INTERESTS = ['seo', 'sem', 'smm', 'cro', 'strategy', 'automation', 'software-development', 'email-marketing', 'hosting', 'general', 'partnership'];
      await base44.asServiceRole.entities.ContactSubmission.create({
        name: values.name,
        email: values.email,
        company: values.company,
        phone: values.phone,
        message: values.message,
        service_interest: SERVICE_INTERESTS.includes(values.service_interest) ? values.service_interest : 'general',
        status: 'new',
      });
    }

    const subject = cfg.subjectFor
      ? cfg.subjectFor(values)
      : `${cfg.subject} — ${values.name.replace(/[\r\n]+/g, ' ').slice(0, 100)}${values.company ? ` (${values.company.replace(/[\r\n]+/g, ' ').slice(0, 100)})` : ''}`;
    const rows = cfg.fields
      .map(([key, label]) => `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(values[key] || 'Not provided').replace(/\n/g, '<br/>')}</p>`)
      .join('');
    const attribution = `<p><strong>Source / Medium:</strong> ${escapeHtml(`${src.source || 'Unknown'} / ${src.medium || 'Unknown'}`)}${src.page ? `<br/><strong>Form Page:</strong> ${escapeHtml(src.page)}` : ''}</p>`;
    const body = `<h2>${escapeHtml(cfg.title)}</h2>${rows}${attribution}`;

    // Internal lead notification: transactional, so a recipient's marketing opt-out never blocks it.
    const results = await Promise.all(
      cfg.to.map((to) =>
        base44.asServiceRole.integrations.Core.SendEmail({ to, subject, from_name: cfg.fromName, body, category: 'transactional' })
      )
    );
    results.forEach((result, i) => {
      if (result && result.success === false) {
        console.error(`submitLead: notification to ${cfg.to[i]} not delivered — ${result.reason}: ${result.message}`);
      }
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('submitLead error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}