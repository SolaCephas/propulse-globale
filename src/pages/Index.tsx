import React from 'react';
import { Navbar } from '@/components/ui/navbar';
import { HeroSection } from '@/components/hero-section';
import { MarketplaceSection } from '@/components/marketplace-section';
import { DashboardSection } from '@/components/dashboard-section';
import { FeaturesSection } from '@/components/features-section';
import { PlatformCapabilities as Capabilities } from '@/components/platform-capabilities';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
      <HeroSection />
      <DashboardSection />
      <MarketplaceSection />
      <Capabilities />
      <FeaturesSection />
      </main>
    </div>
  );
};

export default Index;
