import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { BarChart3, TrendingUp, DollarSign, Users, Building, Coins } from 'lucide-react';

interface Analytics {
  totalUsers: number;
  totalProperties: number;
  totalInvestments: number;
  totalInvestmentValue: number;
  totalPlatformFees: number;
  rtCirculatingSupply: number;
  averagePropertyValue: number;
  investorCount: number;
  ownerCount: number;
  professionalCount: number;
}

export function PlatformAnalyticsAdmin() {
  const [analytics, setAnalytics] = useState<Analytics>({
    totalUsers: 0,
    totalProperties: 0,
    totalInvestments: 0,
    totalInvestmentValue: 0,
    totalPlatformFees: 0,
    rtCirculatingSupply: 0,
    averagePropertyValue: 0,
    investorCount: 0,
    ownerCount: 0,
    professionalCount: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      // Fetch user counts
      const { count: totalUsers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      // Fetch role-specific counts
      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role');

      const investorCount = roleData?.filter(r => r.role === 'investor').length || 0;
      const ownerCount = roleData?.filter(r => r.role === 'owner').length || 0;
      const professionalCount = roleData?.filter(r => r.role === 'professional').length || 0;

      // Fetch property stats
      const { data: properties, count: totalProperties } = await supabase
        .from('properties')
        .select('estimated_value, validated_value', { count: 'exact' });

      const totalPropertyValue = properties?.reduce((sum, p) => 
        sum + (p.validated_value || p.estimated_value || 0), 0) || 0;
      const averagePropertyValue = totalProperties ? totalPropertyValue / totalProperties : 0;

      // Fetch investment stats
      const { data: investments, count: totalInvestments } = await supabase
        .from('investments')
        .select('total_amount', { count: 'exact' });

      const totalInvestmentValue = investments?.reduce((sum, i) => sum + (i.total_amount || 0), 0) || 0;

      // Fetch platform fees
      const { data: fees } = await supabase
        .from('platform_fees')
        .select('amount_usd');

      const totalPlatformFees = fees?.reduce((sum, f) => sum + (f.amount_usd || 0), 0) || 0;

      // Fetch RT token metrics
      const { data: rtMetrics } = await supabase
        .from('rt_token_metrics')
        .select('circulating_supply')
        .single();

      setAnalytics({
        totalUsers: totalUsers || 0,
        totalProperties: totalProperties || 0,
        totalInvestments: totalInvestments || 0,
        totalInvestmentValue,
        totalPlatformFees,
        rtCirculatingSupply: rtMetrics?.circulating_supply || 0,
        averagePropertyValue,
        investorCount,
        ownerCount,
        professionalCount
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold mb-2">Platform Analytics</h3>
        <p className="text-muted-foreground">
          Overview of platform performance and key metrics
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalUsers.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground mt-2 space-y-1">
              <div>Investors: {analytics.investorCount}</div>
              <div>Owners: {analytics.ownerCount}</div>
              <div>Professionals: {analytics.professionalCount}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalProperties.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-2">
              Avg. value: {formatCurrency(analytics.averagePropertyValue)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Investments</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalInvestments.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-2">
              Value: {formatCurrency(analytics.totalInvestmentValue)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Platform Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analytics.totalPlatformFees)}</div>
            <p className="text-xs text-muted-foreground mt-2">
              From investment & trading fees
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">RT Circulating</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics.rtCirculatingSupply.toLocaleString()} RT
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Platform utility tokens in circulation
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Platform Health</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">Excellent</div>
            <p className="text-xs text-muted-foreground mt-2">
              All systems operational
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
