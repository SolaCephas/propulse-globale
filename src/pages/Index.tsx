import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { AppNavbar } from '@/components/layout/AppNavbar';
import { MinerDashboard } from '@/components/dashboards/MinerDashboard';
import { TraderDashboard } from '@/components/dashboards/TraderDashboard';
import { OwnerTenantDashboard } from '@/components/dashboards/OwnerTenantDashboard';
import { GuestLanding } from '@/components/dashboards/GuestLanding';

const Index = () => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 bg-gradient-primary rounded-lg animate-pulse mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading REAM...</p>
        </div>
      </div>
    );
  }

  const renderDashboard = () => {
    if (!isAuthenticated || !user) {
      return <GuestLanding />;
    }

    switch (user.role) {
      case 'miner':
        return <MinerDashboard />;
      case 'trader':
        return <TraderDashboard />;
      case 'owner':
      case 'tenant':
        return <OwnerTenantDashboard />;
      default:
        return <GuestLanding />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AppNavbar />
      <main className="pt-16">
        <div className="container mx-auto px-4 lg:px-6 py-8">
          {renderDashboard()}
        </div>
      </main>
    </div>
  );
};

export default Index;
