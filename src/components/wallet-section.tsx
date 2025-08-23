import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Wallet, TrendingUp, TrendingDown, DollarSign, Coins, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface UserWallet {
  id: string;
  balance_usd: number;
  balance_rt: number;
  wallet_type: string;
}

interface RTTrade {
  id: string;
  trade_type: string;
  rt_amount: number;
  price_per_rt: number;
  total_usd: number;
  platform_fee: number;
  executed_at: string;
}

interface Investment {
  id: string;
  tokens_purchased: number;
  total_amount: number;
  purchased_at: string;
  property: {
    title: string;
    address: string;
  };
}

interface ProjectInvestment {
  id: string;
  shares_purchased: number;
  rt_amount: number;
  purchased_at: string;
  project: {
    title: string;
    project_type: string;
  };
}

export function WalletSection() {
  const [wallet, setWallet] = useState<UserWallet | null>(null);
  const [rtTrades, setRtTrades] = useState<RTTrade[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [projectInvestments, setProjectInvestments] = useState<ProjectInvestment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWalletData();
  }, []);

  const fetchWalletData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      // Fetch wallet
      const { data: walletData, error: walletError } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (walletError && walletError.code !== 'PGRST116') throw walletError;
      setWallet(walletData);

      // Fetch RT trades
      const { data: tradesData, error: tradesError } = await supabase
        .from('rt_trades')
        .select('*')
        .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
        .order('executed_at', { ascending: false })
        .limit(10);

      if (tradesError) throw tradesError;
      setRtTrades(tradesData || []);

      // Fetch property investments
      const { data: investmentsData, error: investmentsError } = await supabase
        .from('investments')
        .select(`
          *,
          property:properties(title, address)
        `)
        .eq('investor_id', user.id)
        .order('purchased_at', { ascending: false });

      if (investmentsError) throw investmentsError;
      setInvestments(investmentsData || []);

      // Fetch project investments
      const { data: projectInvestmentsData, error: projectInvestmentsError } = await supabase
        .from('project_investments')
        .select(`
          *,
          project:investment_projects(title, project_type)
        `)
        .eq('investor_id', user.id)
        .order('purchased_at', { ascending: false });

      if (projectInvestmentsError) throw projectInvestmentsError;
      setProjectInvestments(projectInvestmentsData || []);

    } catch (error) {
      console.error('Error fetching wallet data:', error);
      toast.error('Failed to load wallet data');
    } finally {
      setLoading(false);
    }
  };

  const calculatePortfolioValue = () => {
    if (!wallet) return 0;
    
    const propertyInvestmentValue = investments.reduce((sum, inv) => sum + inv.total_amount, 0);
    const projectInvestmentValue = projectInvestments.reduce((sum, inv) => sum + inv.rt_amount, 0);
    
    return wallet.balance_usd + wallet.balance_rt + propertyInvestmentValue + projectInvestmentValue;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (!wallet) {
    return (
      <div className="text-center py-12">
        <Wallet className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Wallet Not Found</h3>
        <p className="text-muted-foreground">
          Please sign in to view your wallet and transaction history.
        </p>
      </div>
    );
  }

  const portfolioValue = calculatePortfolioValue();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">My Wallet</h2>
          <p className="text-muted-foreground">
            Manage your REAM portfolio and view transaction history
          </p>
        </div>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          {wallet.wallet_type === 'admin' ? 'Admin' : 'Investor'} Wallet
        </Badge>
      </div>

      {/* Wallet Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">USD Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(wallet.balance_usd)}</div>
            <p className="text-xs text-muted-foreground">
              Available for investments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">RT Tokens</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{wallet.balance_rt.toFixed(4)} RT</div>
            <p className="text-xs text-muted-foreground">
              Platform utility tokens
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Portfolio</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(portfolioValue)}</div>
            <p className="text-xs text-muted-foreground">
              Combined wallet & investments
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>
            Your recent trading and investment activity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="rt-trades" className="w-full">
            <TabsList>
              <TabsTrigger value="rt-trades">RT Token Trades</TabsTrigger>
              <TabsTrigger value="property-investments">Property Investments</TabsTrigger>
              <TabsTrigger value="project-investments">Project Investments</TabsTrigger>
            </TabsList>
            
            <TabsContent value="rt-trades" className="mt-4">
              {rtTrades.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>RT Amount</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Total USD</TableHead>
                      <TableHead>Fee</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rtTrades.map((trade) => (
                      <TableRow key={trade.id}>
                        <TableCell>
                          <div className="flex items-center">
                            {trade.trade_type === 'buy' ? (
                              <ArrowUpRight className="h-4 w-4 text-green-600 mr-2" />
                            ) : (
                              <ArrowDownLeft className="h-4 w-4 text-red-600 mr-2" />
                            )}
                            <span className={trade.trade_type === 'buy' ? 'text-green-600' : 'text-red-600'}>
                              {trade.trade_type.toUpperCase()}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>{trade.rt_amount.toFixed(4)}</TableCell>
                        <TableCell>{formatCurrency(trade.price_per_rt)}</TableCell>
                        <TableCell>{formatCurrency(trade.total_usd)}</TableCell>
                        <TableCell>{formatCurrency(trade.platform_fee)}</TableCell>
                        <TableCell>{formatDate(trade.executed_at)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No RT token trades yet</p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="property-investments" className="mt-4">
              {investments.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Property</TableHead>
                      <TableHead>Tokens</TableHead>
                      <TableHead>Investment</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {investments.map((investment) => (
                      <TableRow key={investment.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{investment.property?.title}</p>
                            <p className="text-sm text-muted-foreground">{investment.property?.address}</p>
                          </div>
                        </TableCell>
                        <TableCell>{investment.tokens_purchased.toLocaleString()}</TableCell>
                        <TableCell>{formatCurrency(investment.total_amount)}</TableCell>
                        <TableCell>{formatDate(investment.purchased_at)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No property investments yet</p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="project-investments" className="mt-4">
              {projectInvestments.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Project</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Shares</TableHead>
                      <TableHead>RT Amount</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {projectInvestments.map((investment) => (
                      <TableRow key={investment.id}>
                        <TableCell>
                          <p className="font-medium">{investment.project?.title}</p>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {investment.project?.project_type.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell>{investment.shares_purchased.toLocaleString()}</TableCell>
                        <TableCell>{investment.rt_amount.toFixed(4)} RT</TableCell>
                        <TableCell>{formatDate(investment.purchased_at)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No project investments yet</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}