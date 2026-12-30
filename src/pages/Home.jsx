import React from 'react';
import HeroSection from '../components/home/HeroSection';
import ClientMarquee from '../components/home/ClientMarquee';
import ServicesOverview, { services } from '../components/home/ServicesOverview';
import ServiceAreasSection from '../components/home/ServiceAreasSection';
import ReposSection from '../components/home/ReposSection';
import OutcomesSection from '../components/home/OutcomesSection';
import ProcessSection from '../components/home/ProcessSection';
import LatestInsights from '../components/home/LatestInsights';
import CTASection from '../components/shared/CTASection';
import useHomeSchema from '@/hooks/useHomeSchema';

export default function Home() {
  useHomeSchema(services);
  return (
    <>
      <HeroSection />
      <ClientMarquee />
      <ServicesOverview />
      <ServiceAreasSection />
      <ReposSection />
      <OutcomesSection />
      <ProcessSection />
      <LatestInsights />
      <CTASection className="bg-card text-foreground border-t border-border" secondaryText="See our work" secondaryLink="/portfolio" />
    </>
  );
}