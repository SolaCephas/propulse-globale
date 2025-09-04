import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { User, Session } from '@supabase/supabase-js';
import { 
  Building, 
  TrendingUp, 
  Wallet, 
  LogOut, 
  User as UserIcon,
  PieChart,
  AlertCircle,
  Eye
} from 'lucide-react';
import { MarketplaceSection } from '@/components/marketplace-section';
import { RTTokenSection } from '@/components/rt-token-section';
import { InvestmentProjectsSection } from '@/components/investment-projects-section';
import { WalletSection } from '@/components/wallet-section';
import { REAMTokenizationWorkflow } from '@/components/ream-tokenization-workflow';

const InvestorDashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState<any[]>([]);
  const [investments, setInvestments] = useState<any[]>([]);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (!session) {
          navigate('/auth');
        } else {
          setTimeout(() => {
            fetchUserRole(session.user.id);
            fetchInvestorData(session.user.id);
          }, 0);
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (!session) {
        navigate('/auth');
      } else {
        fetchUserRole(session.user.id);
        fetchInvestorData(session.user.id);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchUserRole = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching user role:', error);
        return;
      }

      setUserRole(data?.role || null);
      
      if (data?.role !== 'investor') {
        toast({
          title: "Access Restricted",
          description: "This dashboard is only available for investor users.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error fetching user role:', error);
    }
  };

  const fetchInvestorData = async (userId: string) => {
    try {
      // Fetch available properties
      const { data: propertiesData, error: propertiesError } = await supabase
        .from('properties')
        .select('*')
        .in('status', ['verified', 'tokenized']);

      if (propertiesError) throw propertiesError;
      setProperties(propertiesData || []);

      // Fetch user investments
      const { data: investmentsData, error: investmentsError } = await supabase
        .from('investments')
        .select('*, properties(*)')
        .eq('investor_id', userId);

      if (investmentsError) throw investmentsError;
      setInvestments(investmentsData || []);
    } catch (error) {
      console.error('Error fetching investor data:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      toast({
        title: "Signed out",
        description: "You have been successfully signed out.",
      });
      
      navigate('/');
    } catch (error: any) {
      toast({
        title: "Sign out failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Building className="h-8 w-8 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user || userRole !== 'investor') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Access Restricted
            </CardTitle>
            <CardDescription>
              This dashboard is only available for investor users.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/')} className="w-full">
              Return to Homepage
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalInvestment = investments.reduce((sum, inv) => sum + Number(inv.total_amount), 0);
  const totalTokens = investments.reduce((sum, inv) => sum + Number(inv.tokens_purchased), 0);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Building className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-foreground">REAM Investor</h1>
                <p className="text-sm text-muted-foreground">Investment Dashboard</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <UserIcon className="h-4 w-4" />
                <span className="text-sm text-foreground">{user.email}</span>
                <Badge variant="secondary">{userRole}</Badge>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleSignOut}
                className="flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Investment Dashboard</h2>
          <p className="text-muted-foreground">
            Manage your real estate investments and explore new opportunities.
          </p>
        </div>

        {/* Portfolio Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Invested</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalInvestment.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                Across {investments.length} properties
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Tokens</CardTitle>
              <PieChart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalTokens.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                Real estate tokens owned
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Portfolio Value</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalInvestment.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                Current estimated value
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="marketplace" className="w-full">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="marketplace" className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Marketplace
            </TabsTrigger>
            <TabsTrigger value="portfolio" className="flex items-center gap-2">
              <PieChart className="h-4 w-4" />
              My Portfolio
            </TabsTrigger>
            <TabsTrigger value="rt-trading" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              RT Trading
            </TabsTrigger>
            <TabsTrigger value="projects" className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              Projects
            </TabsTrigger>
            <TabsTrigger value="ream" className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              REAM Protocol
            </TabsTrigger>
            <TabsTrigger value="wallet" className="flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              Wallet
            </TabsTrigger>
          </TabsList>

          <TabsContent value="marketplace" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Available Properties</CardTitle>
                <CardDescription>
                  Explore verified properties available for investment.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <MarketplaceSection />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="portfolio" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>My Investments</CardTitle>
                <CardDescription>
                  Track your current real estate investments and their performance.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {investments.length === 0 ? (
                  <div className="text-center py-8">
                    <Building className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">No investments yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Start investing in verified real estate properties.
                    </p>
                    <Button onClick={() => {
                      const marketplaceTab = document.querySelector('[value="marketplace"]') as HTMLElement;
                      marketplaceTab?.click();
                    }}>
                      Explore Properties
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {investments.map((investment) => (
                      <Card key={investment.id} className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium text-foreground">{investment.properties?.title}</h4>
                            <p className="text-sm text-muted-foreground">{investment.properties?.address}</p>
                            <div className="flex items-center gap-4 mt-2">
                              <span className="text-sm">Tokens: {investment.tokens_purchased}</span>
                              <span className="text-sm">Investment: ${Number(investment.total_amount).toLocaleString()}</span>
                            </div>
                          </div>
                          <Badge variant="secondary">
                            ${Number(investment.price_per_token).toFixed(2)}/token
                          </Badge>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rt-trading" className="mt-6">
            <RTTokenSection />
          </TabsContent>

          <TabsContent value="projects" className="mt-6">
            <InvestmentProjectsSection />
          </TabsContent>

          <TabsContent value="ream" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>REAM Protocol</CardTitle>
                <CardDescription>
                  Monitor real estate tokenization workflows and processes.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <REAMTokenizationWorkflow />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="wallet" className="mt-6">
            <WalletSection />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default InvestorDashboard;