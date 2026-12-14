import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { PATHS } from '@/components/pricingguide/pricingPaths';

const loadPanels = () => import('@/components/pricingguide/PricingPanels');
const loadBelowFold = () => import('@/components/pricingguide/PricingBelowFold');
const PricingPanels = lazy(loadPanels);
const PricingBelowFold = lazy(loadBelowFold);

const TITLE = 'Marketing and Website Pricing Guide | Fahrenheit Marketing';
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
    return () => {
      document.title = prevTitle;
      meta.remove();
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

  const goToQuote = () => document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="promo-brand bg-background">
      <section ref={heroRef} className="py-8 px-5 lg:px-10 lg:py-14 border-b border-border bg-foreground text-background">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs uppercase tracking-widest text-accent-on-dark mb-3 font-body">Pricing guide</p>
          <h1 className="font-heading text-3xl md:text-5xl font-normal leading-[1.1] mb-3 text-background">
            What should a website or marketing agency cost?
          </h1>
          <p className="text-background/80 font-body text-[15px] md:text-lg leading-relaxed mb-6">
            Here's what we charge, in plain numbers: marketing retainers from $3,500/month, custom websites from $7,500, and managed cold email from $2,500/month. Pick what you're pricing to see what's included and what changes the cost.
          </p>
          <p id="pricing-selector-label" className="text-xs uppercase tracking-widest text-background/60 mb-3 font-body">What are you pricing?</p>
          <div role="group" aria-labelledby="pricing-selector-label" className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {PATHS.map((p) => {
              const active = selected === p.value;
              return (
                <button
                  key={p.value}
                  type="button"
                  aria-pressed={active}
                  aria-controls="pricing-panel"
                  onClick={() => choose(p.value)}
                  className={`min-h-[60px] px-3 py-3 rounded-sm border text-sm font-body font-medium text-center transition-colors active:scale-[0.97] ${
                    active ? 'bg-accent border-accent text-white' : 'border-background/30 text-background hover:border-background/60'
                  }`}
                >
                  {p.label}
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