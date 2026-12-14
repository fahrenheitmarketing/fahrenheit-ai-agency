import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { PATHS } from '@/components/pricingguide/pricingPaths';

const loadPanels = () => import('@/components/pricingguide/PricingPanels');
const loadBelowFold = () => import('@/components/pricingguide/PricingBelowFold');
const PricingPanels = lazy(loadPanels);
const PricingBelowFold = lazy(loadBelowFold);

const TITLE = 'Marketing and Website Pricing Guide | Fahrenheit Marketing';
const CANONICAL = 'https://fahrenheitmarketing.com/promo-pricing-guide';
const DESCRIPTION = "See what a website, marketing retainer or cold email program costs at Fahrenheit Marketing, what's included, and how to compare agencies before you hire.";
const PRICE_LINES = {
  website: 'from $7,500',
  retainer: 'from $3,500/mo',
  cold_email: 'from $2,500/mo',
  not_sure: "We'll point you to the right fit",
};

const WHY = [
  { number: '01', title: 'No surprises', body: 'The price you see is where your quote starts. Anything extra, like integrations or e-commerce, is quoted in writing before work begins.' },
  { number: '02', title: 'A team, not a freelancer', body: 'Strategy, SEO, ads and content come from one team, with a dedicated account manager and direct access to the people doing the work.' },
  { number: '03', title: 'No lock-in', body: 'Retainers are month-to-month. Clients stay because the work holds up, not because a contract says so.' },
];

const STORE_KEY = 'fm_pricing_path';

const readStoredPath = () => {
  try {
    const v = sessionStorage.getItem(STORE_KEY);
    return PATHS.some((p) => p.value === v) ? v : '';
  } catch {
    return '';
  }
};

export default function PromoPricingGuide() {
  const [selected, setSelected] = useState(null);
  const [storedPath, setStoredPath] = useState(readStoredPath);
  const [showSticky, setShowSticky] = useState(false);
  const heroRef = useRef(null);

  // Title and robots meta (noindex, follow) while this page is shown.
  useEffect(() => {
    const prevTitle = document.title;
    document.title = TITLE;
    const meta = document.createElement('meta');
    meta.setAttribute('name', 'robots');
    meta.setAttribute('content', 'noindex, follow');
    document.head.appendChild(meta);

    // Canonical and meta description; previous values are restored on unmount.
    const upsert = (selector, create) => {
      let el = document.head.querySelector(selector);
      const created = !el;
      if (!el) {
        el = create();
        document.head.appendChild(el);
      }
      return { el, created };
    };
    const desc = upsert('meta[name="description"]', () => {
      const m = document.createElement('meta');
      m.setAttribute('name', 'description');
      return m;
    });
    const prevDesc = desc.created ? null : desc.el.getAttribute('content');
    desc.el.setAttribute('content', DESCRIPTION);
    const canonical = upsert('link[rel="canonical"]', () => {
      const l = document.createElement('link');
      l.setAttribute('rel', 'canonical');
      return l;
    });
    const prevHref = canonical.created ? null : canonical.el.getAttribute('href');
    canonical.el.setAttribute('href', CANONICAL);

    return () => {
      document.title = prevTitle;
      meta.remove();
      if (desc.created) desc.el.remove();
      else if (prevDesc !== null) desc.el.setAttribute('content', prevDesc);
      if (canonical.created) canonical.el.remove();
      else if (prevHref !== null) canonical.el.setAttribute('href', prevHref);
    };
  }, []);

  // Fetch the lazy chunks once the browser is idle so taps open instantly.
  useEffect(() => {
    const run = () => { loadPanels(); loadBelowFold(); };
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(run, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(run, 1500);
    return () => clearTimeout(t);
  }, []);

  // Sticky bar: after the hero scrolls away, until the quote form is on screen.
  useEffect(() => {
    const update = () => {
      const heroBottom = heroRef.current?.getBoundingClientRect().bottom ?? 1;
      const quote = document.getElementById('quote')?.getBoundingClientRect();
      const quoteVisible = !!quote && quote.top < window.innerHeight && quote.bottom > 0;
      setShowSticky(heroBottom < 0 && !quoteVisible);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const choose = (value) => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'pricing_path_select', pricing_path: value });
    try { sessionStorage.setItem(STORE_KEY, value); } catch { /* storage unavailable */ }
    setStoredPath(value);
    setSelected(value);
  };

  const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const goToQuote = () => scrollToId('quote');

  return (
    <div className="promo-brand bg-background">
      <section ref={heroRef} className="py-8 px-5 lg:px-10 lg:py-14 border-b border-border bg-foreground text-background">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs uppercase tracking-widest text-accent-on-dark mb-3 font-body">Fahrenheit Marketing · Austin, TX</p>
          <h1 className="font-heading text-3xl md:text-5xl font-normal leading-[1.1] mb-3 text-background">
            Agency pricing, without the sales call
          </h1>
          <p className="text-background/80 font-body text-[15px] md:text-lg leading-relaxed mb-3">
            You shouldn't have to book a call to find out what an agency costs. We publish our prices, explain what's in them, and show you how to compare us with anyone else you're considering.
          </p>
          <p className="text-background/70 font-body text-xs md:text-sm mb-5">
            Websites from $7,500 · Marketing retainers from $3,500/mo · Cold email from $2,500/mo
          </p>
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <button
              type="button"
              onClick={() => scrollToId('pricing-guide')}
              className="bg-accent text-white text-sm font-body font-medium px-6 py-3.5 rounded-sm hover:bg-accent/90 active:scale-[0.97] transition-all"
            >
              See our prices
            </button>
            <button
              type="button"
              onClick={() => scrollToId('quote')}
              className="border border-background/40 text-background text-sm font-body font-medium px-6 py-3.5 rounded-sm hover:border-background/70 active:scale-[0.97] transition-all"
            >
              Get a quote
            </button>
          </div>
          <p className="text-background/60 font-body text-xs md:text-sm">
            Austin agency since 2008 · 350+ clients served · Month-to-month retainers
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16 px-5 lg:px-10 border-b border-border bg-card/40">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8 md:mb-10 text-center max-w-2xl mx-auto">
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3 font-body">Why we show our prices</p>
            <h2 className="font-heading text-3xl md:text-4xl font-normal leading-[1.1]">Straight talk, starting with the price</h2>
            <p className="text-muted-foreground font-body text-base leading-relaxed mt-4 max-w-[640px] mx-auto">
              Fahrenheit Marketing is a digital marketing agency in Austin, Texas, working with clients across healthcare, eCommerce, legal and beyond. We'd rather earn your business with clear numbers than a sales pitch.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-border rounded-sm overflow-hidden">
            {WHY.map((item, i) => (
              <div key={item.number} className={`p-6 md:p-10 bg-background ${i < 2 ? 'border-b md:border-b-0 md:border-r border-border' : ''}`}>
                <span className="font-heading text-4xl md:text-5xl font-normal text-border mb-4 md:mb-6 block">{item.number}</span>
                <h3 className="font-heading text-xl font-normal mb-3 md:mb-4">{item.title}</h3>
                <p className="text-sm font-body text-muted-foreground leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing-guide" className="py-12 md:py-16 px-5 lg:px-10 border-b border-border bg-secondary/30 scroll-mt-24">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3 font-body">Pricing guide</p>
          <h2 className="font-heading text-3xl md:text-4xl font-normal leading-[1.1] mb-3">What should a website or marketing agency cost?</h2>
          <p className="text-muted-foreground font-body text-base leading-relaxed mb-6 max-w-2xl">
            Pick what you're pricing to see what's included and what changes the cost.
          </p>
          <div role="group" aria-label="What are you pricing?" className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {PATHS.map((p) => {
              const active = selected === p.value;
              return (
                <button
                  key={p.value}
                  type="button"
                  aria-pressed={active}
                  aria-controls="pricing-panel"
                  onClick={() => choose(p.value)}
                  className={`min-h-[60px] px-3 py-3 rounded-sm border font-body text-center transition-colors active:scale-[0.97] flex flex-col items-center justify-center gap-0.5 ${
                    active ? 'bg-accent border-accent text-white' : 'border-border bg-background text-foreground hover:border-foreground/40'
                  }`}
                >
                  <span className="text-sm font-medium">{p.label}</span>
                  <span className={`text-xs font-normal leading-tight ${active ? 'text-white/80' : 'text-muted-foreground'}`}>{PRICE_LINES[p.value]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div id="pricing-panel" aria-live="polite">
        {selected && (
          <section className="py-10 px-5 lg:px-10 border-b border-border bg-secondary/20">
            <Suspense fallback={<div className="min-h-[200px]" />}>
              <PricingPanels selected={selected} />
            </Suspense>
          </section>
        )}
      </div>

      <Suspense fallback={null}>
        <PricingBelowFold pricingPath={storedPath} />
      </Suspense>

      {showSticky && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-sm border-t border-border px-4 py-3">
          <button
            type="button"
            onClick={goToQuote}
            className="w-full bg-accent text-white text-sm font-body font-medium px-6 py-3.5 rounded-sm active:scale-[0.98] transition-transform"
          >
            Get a quote
          </button>
        </div>
      )}
    </div>
  );
}