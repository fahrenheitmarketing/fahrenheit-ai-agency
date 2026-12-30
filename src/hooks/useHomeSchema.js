import { useEffect } from 'react';
import { SITE_URL, SITE_NAME, ORGANIZATION_ID, WEBSITE_ID } from '@/lib/siteConfig';

const PAGE_ID = `${SITE_URL}/#webpage`;
const PAGE_NAME = 'Fahrenheit Marketing | AI-First Digital Marketing Agency | Austin, TX';
const PAGE_DESCRIPTION = 'Fahrenheit Marketing is an AI-first digital marketing agency specializing in SEO, SEM, social media, CRO, and strategic planning. Month-to-month retainers starting at $3,500. No long-term contracts.';

// Adds WebPage and Service JSON-LD for the home page. The MarketingAgency and WebSite
// entities live in index.html and are referenced here by @id. Only facts shown on the page are used.
export default function useHomeSchema(services) {
  useEffect(() => {
    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': PAGE_ID,
          url: `${SITE_URL}/`,
          name: PAGE_NAME,
          description: PAGE_DESCRIPTION,
          inLanguage: 'en-US',
          isPartOf: { '@id': WEBSITE_ID },
          about: { '@id': ORGANIZATION_ID },
          publisher: { '@id': ORGANIZATION_ID },
        },
        ...services.map((s) => ({
          '@type': 'Service',
          '@id': `${SITE_URL}${s.link}#service`,
          name: s.title,
          description: s.description,
          url: `${SITE_URL}${s.link}`,
          provider: { '@id': ORGANIZATION_ID, name: SITE_NAME },
          mainEntityOfPage: { '@id': PAGE_ID },
        })),
      ],
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'home-schema';
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
    return () => {
      document.getElementById('home-schema')?.remove();
    };
  }, [services]);
}