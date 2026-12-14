import React from 'react';
import { mediaUrl } from '@/lib/media';
import ChecklistForm from './ChecklistForm';
import PricingQuoteForm from './PricingQuoteForm';

const QUESTIONS = [
  'Is copywriting included, or billed separately?',
  'How many pages does the price cover, and what counts as extra?',
  'Is there a minimum contract?',
  'Who owns the website and accounts if you leave?',
  'How are monthly hours used, and how is the work reported?',
];

const WORK = [
  { name: 'Greenspoint Dental', url: 'https://greenspoint.fmkt.agency', img: 'https://media.base44.com/images/public/69e6c4bd9bbd15c86a9a4b38/398a28bf1_greenspoint.webp' },
  { name: 'Spring Systems EDI', url: 'https://springstream.fmkt.agency', img: 'https://media.base44.com/images/public/69e6c4bd9bbd15c86a9a4b38/037d4081c_Springsystems.webp' },
  { name: 'WestLoop Law', url: 'https://westlaw.fmkt.agency/', img: 'https://media.base44.com/images/public/69e6c4bd9bbd15c86a9a4b38/fba292e2c_westlaw.webp' },
  { name: 'ZOMMA Group CPAs', url: 'https://zomma-group.fmkt.agency', img: 'https://media.base44.com/images/public/69e6c4bd9bbd15c86a9a4b38/15eea9c58_zomma.webp' },
  { name: 'Briaud Financial Advisors', url: 'https://briaudfinal.fmkt.agency', img: 'https://media.base44.com/images/public/69e6c4bd9bbd15c86a9a4b38/1f353ad8a_briaud.webp' },
  { name: 'MacLeod & Co. Commercial Real Estate', url: 'https://macleod.fmkt.agency', img: 'https://media.base44.com/images/public/69e6c4bd9bbd15c86a9a4b38/aa65a90a0_macleod.webp' },
];

const FAQS = [
  { q: 'Is there a contract?', a: 'Retainers are month-to-month; a website redesign is a one-time fixed price.' },
  { q: 'What costs extra?', a: 'Integrations, web applications, e-commerce and membership portals are quoted in writing before work starts.' },
  { q: 'Is ad spend included?', a: 'No. Ad budgets are paid directly to the platforms.' },
  { q: 'Is website content included?', a: 'Yes, SEO copywriting for every page.' },
];

export default function PricingBelowFold({ pricingPath }) {
  return (
    <>
      {/* Questions to ask any agency */}
      <section className="py-14 px-6 lg:px-10 border-b border-border">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-heading text-3xl md:text-4xl font-normal leading-[1.15] mb-6">Five questions to ask any agency before you sign</h2>
          <ol className="list-decimal pl-6 space-y-3 font-body text-base text-foreground/80 leading-snug mb-8">
            {QUESTIONS.map((q) => <li key={q}>{q}</li>)}
          </ol>
          <div className="bg-secondary/50 border border-border rounded-sm p-5">
            <ChecklistForm />
          </div>
        </div>
      </section>

      {/* Proof */}
      <section className="py-14 px-6 lg:px-10 border-b border-border bg-secondary/20">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-heading text-3xl md:text-4xl font-normal leading-[1.15] mb-6">Recent work</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {WORK.map((p) => (
              <a key={p.name} href={p.url} target="_blank" rel="noopener noreferrer" className="group block border border-border rounded-sm overflow-hidden bg-background hover:border-accent transition-colors">
                <img src={mediaUrl(p.img)} alt={`${p.name} website homepage`} loading="lazy" decoding="async" className="w-full h-28 md:h-36 object-cover object-top" />
                <span className="block px-3 py-2 text-xs font-body font-medium leading-tight">{p.name}</span>
              </a>
            ))}
          </div>
          <p className="mt-8 border-l-2 border-accent pl-4 font-heading text-xl md:text-2xl leading-snug">
            +833% organic query growth across 9 locations for a Texas acute care network
          </p>
        </div>
      </section>

      {/* Quote form */}
      <section id="quote" className="py-14 px-6 lg:px-10 border-b border-border scroll-mt-20">
        <div className="max-w-xl mx-auto">
          <h2 className="font-heading text-3xl md:text-4xl font-normal leading-[1.15] mb-6">Get a quote within one business day</h2>
          <div className="bg-card border border-border rounded-sm p-6 md:p-8">
            <PricingQuoteForm pricingPath={pricingPath} />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 px-6 lg:px-10 pb-24 lg:pb-14">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-heading text-3xl md:text-4xl font-normal leading-[1.15] mb-6">Frequently asked questions</h2>
          <div className="border-b border-border">
            {FAQS.map((f) => (
              <details key={f.q} className="group border-t border-border">
                <summary className="flex items-center justify-between gap-4 py-4 cursor-pointer list-none font-heading text-lg [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden="true" className="text-accent text-xl leading-none group-open:hidden">+</span>
                  <span aria-hidden="true" className="text-accent text-xl leading-none hidden group-open:inline">−</span>
                </summary>
                <p className="pb-4 text-sm font-body text-muted-foreground leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}