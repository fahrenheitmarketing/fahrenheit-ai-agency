import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { scrollToQuote } from './pricingPaths';

const BLS_URL = 'https://www.bls.gov/ooh/management/advertising-promotions-and-marketing-managers.htm';

function Included({ items }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3">
          <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-accent" aria-hidden="true" />
          <span className="text-sm font-body text-foreground/80 leading-snug">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Label({ children }) {
  return <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3 font-body">{children}</p>;
}

function QuoteButton({ children }) {
  return (
    <button
      type="button"
      onClick={scrollToQuote}
      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-accent text-white text-sm font-body font-medium px-6 py-3.5 rounded-sm hover:bg-accent/90 active:scale-[0.97] transition-all shadow-sm"
    >
      {children}
    </button>
  );
}

function Compare({ title, children }) {
  return (
    <div className="bg-secondary/60 rounded-sm p-5">
      <strong className="block text-xs uppercase tracking-widest text-muted-foreground mb-2 font-body">{title}</strong>
      <p className="text-sm font-body text-foreground/70 leading-relaxed">{children}</p>
    </div>
  );
}

const PANELS = {
  website: () => (
    <>
      <h2 className="font-heading text-2xl md:text-3xl font-normal leading-[1.15]">Custom website: from $7,500, one-time</h2>
      <div><Label>What's included</Label>
        <Included items={['Up to 50 custom pages', 'SEO copywriting for every page', 'Conversion-focused design', 'WordPress + Elementor build', 'On-page SEO', 'QA-tested launch']} />
      </div>
      <div><Label>What changes the price</Label>
        <p className="text-sm font-body text-foreground/80 leading-relaxed">Integrations, web applications, e-commerce and membership portals are quoted in writing before work starts.</p>
      </div>
      <Compare title="Website builder or custom site?">
        A website builder can be the right call if you need a simple site quickly and you're happy to write and maintain it yourself. A custom site makes more sense when the site has to bring in leads: you get copy written for your buyers, SEO built in from the start, and a team that tests everything before launch.
      </Compare>
      <QuoteButton>Get a website quote</QuoteButton>
    </>
  ),
  retainer: () => (
    <>
      <h2 className="font-heading text-2xl md:text-3xl font-normal leading-[1.15]">Marketing retainer: from $3,500/month, month-to-month</h2>
      <div><Label>What's included</Label>
        <p className="text-sm font-body text-foreground/80 leading-relaxed mb-3">Two paths, both with a dedicated account manager.</p>
        <Included items={['Support Retainer: website updates and design, technical support, and SEO and reporting', 'Strategic Marketing Retainer: a strategic roadmap, execution across channels, and quarterly reviews']} />
      </div>
      <div><Label>What changes the price</Label>
        <p className="text-sm font-body text-foreground/80 leading-relaxed">The number of hours each month and the channels you need. Ad spend isn't included; it's paid directly to the platforms.</p>
      </div>
      <Compare title="Agency or in-house?">
        The median marketing manager in the US earns $166,790 a year in salary alone (
        <a href={BLS_URL} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2">U.S. Bureau of Labor Statistics, May 2025</a>
        ), before benefits, payroll taxes and tools. A retainer from $3,500 a month comes to $42,000 a year. It buys a set block of hours each month rather than a full-time employee, but those hours come from a team covering strategy, SEO, ads and content instead of one person.
      </Compare>
      <QuoteButton>Get a retainer quote</QuoteButton>
    </>
  ),
  cold_email: () => (
    <>
      <h2 className="font-heading text-2xl md:text-3xl font-normal leading-[1.15]">Managed cold email: from $2,500/month, plus a one-time $1,500 setup fee</h2>
      <div><Label>What's included (Growth plan)</Label>
        <Included items={['25,000 emails delivered each month', 'Sequencing', 'List sourcing', 'Copywriting and A/B testing', 'Deliverability management', 'Monthly reporting']} />
      </div>
      <div><Label>What changes the price</Label>
        <p className="text-sm font-body text-foreground/80 leading-relaxed">Volume. Scale is $5,000/month for 60,000 emails, and Enterprise is $7,500/month for 100,000.</p>
      </div>
      <Link to="/services/email-marketing#estimator" className="text-sm font-body font-medium text-accent underline underline-offset-2 self-start">Estimate your pipeline</Link>
      <QuoteButton>Get a cold email quote</QuoteButton>
    </>
  ),
  not_sure: () => (
    <>
      <h2 className="font-heading text-2xl md:text-3xl font-normal leading-[1.15]">Not sure which one you need?</h2>
      <p className="text-sm font-body text-foreground/80 leading-relaxed">Tell us what you're trying to fix, and we'll tell you which of these fits, or whether none of them does.</p>
      <QuoteButton>Get a recommendation</QuoteButton>
    </>
  ),
};

export default function PricingPanels({ selected }) {
  const Panel = PANELS[selected];
  if (!Panel) return null;
  return (
    <div className="max-w-3xl mx-auto">
      <div className="border border-border rounded-sm bg-background p-6 md:p-8 flex flex-col gap-6">
        <Panel />
      </div>
      <p className="mt-5">
        <Link to="/pricing" className="text-sm font-body font-medium text-accent underline underline-offset-2">See full plan details</Link>
      </p>
    </div>
  );
}