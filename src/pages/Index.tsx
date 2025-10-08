import React from 'react';
import { Navbar } from '@/components/ui/navbar';
import { HeroSection } from '@/components/hero-section';
import { MarketplaceSection } from '@/components/marketplace-section';
import { DashboardSection } from '@/components/dashboard-section';
import { FeaturesSection } from '@/components/features-section';
import { PlatformCapabilities as Capabilities } from '@/components/platform-capabilities';
import { InvestmentProjectsSection } from '@/components/investment-projects-section';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <DashboardSection />
        <MarketplaceSection />
        <section id="explore-projects" className="container mx-auto px-4 py-16">
          <InvestmentProjectsSection />
        </section>
        <Capabilities />
        <FeaturesSection />
      </main>
    </div>
  );
};

export default Index;
