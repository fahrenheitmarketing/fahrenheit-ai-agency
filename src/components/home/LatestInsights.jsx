import React from 'react';
import { Link } from 'react-router-dom';

const articles = [
  {
    to: '/services/strategy/top-10-marketing-agencies-usa',
    category: 'Strategy',
    title: 'Top 10 marketing agencies in the USA, compared',
    blurb: 'A ranked comparison with the criteria used, so you can shortlist agencies with confidence.',
  },
  {
    to: '/services/sem/most-expensive-ppc-segments',
    category: 'SEM / PPC',
    title: 'The 10 most expensive PPC segments and why knowing them changes how you bid',
    blurb: 'Why some keywords cost $100 a click, and what that tells you about customer value.',
  },
  {
    to: '/services/seo/seo-answer-engine-optimization',
    category: 'SEO',
    title: 'Why your 2027 SEO strategy must shift to earning AI citations',
    blurb: 'How traditional SEO is evolving into answer engine optimization as generative AI reshapes search.',
  },
  {
    to: '/services/strategy/2027-marketing-budget',
    category: 'Strategy',
    title: 'A 2027 marketing budget the CFO will approve',
    blurb: 'How to combine two budgeting methods into a plan a CFO can sign off on.',
  },
  {
    to: '/services/seo/website-redesign-seo-risk',
    category: 'SEO',
    title: 'What a website redesign can cost you in organic revenue, and how to protect it',
    blurb: 'Five checks to require before a redesign puts your URLs, redirects or indexing at risk.',
  },
];

export default function LatestInsights() {
  return (
    <section className="py-24 px-6 lg:px-10 border-t border-border">
      <div className="max-w-7xl mx-auto">
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-8 font-body">Latest insights</p>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <h2 className="font-heading text-4xl md:text-5xl font-normal leading-[1.15] max-w-2xl">
            Guides from our team on search, paid media and strategy.
          </h2>
          <Link to="/blog" className="text-sm font-semibold text-foreground/80 hover:text-accent transition-colors font-body">
            Read all articles →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {articles.map((a) => (
            <article key={a.to} className="bg-card border border-border rounded-sm shadow-sm transition-colors hover:border-accent/50">
              <Link to={a.to} className="group block p-8 h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                <p className="text-xs uppercase tracking-widest text-accent mb-4 font-body">{a.category}</p>
                <h3 className="font-heading text-xl font-normal leading-snug mb-3 group-hover:text-accent transition-colors">{a.title}</h3>
                <p className="text-sm text-muted-foreground font-body leading-relaxed">{a.blurb}</p>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}