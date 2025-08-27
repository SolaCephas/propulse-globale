import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Coins, 
  ArrowUpRight, 
  ArrowDownLeft,
  CreditCard,
  Gift,
  Users,
  Send
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface UserWallet {
  id: string;
  balance_usd: number;
  balance_rt: number;
  wallet_type: string;
  user_id: string;
}

interface Transaction {
  id: string;
  trade_type: string;
  rt_amount: number;
  price_per_rt: number;
  total_usd: number;
  platform_fee: number;
  executed_at: string;
  buyer_id?: string;
  seller_id?: string;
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

interface EnhancedWalletProps {
  userRole?: string;
  roleColor?: string;
}

export function EnhancedWalletSection({ userRole = 'investor', roleColor = 'bg-blue-100 text-blue-800' }: EnhancedWalletProps) {
  const [wallet, setWallet] = useState<UserWallet | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [projectInvestments, setProjectInvestments] = useState<ProjectInvestment[]>([]);
  const [loading, setLoading] = useState(true);
  const [bonusAmount, setBonusAmount] = useState<number>(0);
  
  // Action states
  const [sendAmount, setSendAmount] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [tradeAmount, setTradeAmount] = useState("");
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy");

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

      // Fetch or create wallet
      let { data: walletData, error: walletError } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (walletError && walletError.code === 'PGRST116') {
        // Create wallet if it doesn't exist
        const { data: newWallet, error: createError } = await supabase
          .from('wallets')
          .insert({
            user_id: user.id,
            balance_usd: 1000, // Demo funds
            balance_rt: 100,
            wallet_type: 'user'
          })
          .select()
          .single();

        if (createError) throw createError;
        walletData = newWallet;
      } else if (walletError) {
        throw walletError;
      }

      setWallet(walletData);

      // Fetch transactions
      const { data: transactionsData, error: transactionsError } = await supabase
        .from('rt_trades')
        .select('*')
        .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
        .order('executed_at', { ascending: false })
        .limit(10);

      if (transactionsError) throw transactionsError;
      setTransactions(transactionsData || []);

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

      // Calculate portfolio bonus eligibility
      const portfolioValue = (investmentsData?.reduce((sum, inv) => sum + inv.total_amount, 0) || 0) +
                            (projectInvestmentsData?.reduce((sum, inv) => sum + inv.rt_amount, 0) || 0);
      setBonusAmount(portfolioValue * 0.20);

    } catch (error) {
      console.error('Error fetching wallet data:', error);
      toast.error('Failed to load wallet data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreditPortfolioBonus = async () => {
    if (!wallet) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Call the credit portfolio bonus function
      const { error } = await supabase.rpc('credit_portfolio_bonus', {
        user_id_param: user.id
      });

      if (error) throw error;

      toast.success(`Successfully credited ${bonusAmount.toFixed(2)} USD portfolio bonus!`);
      fetchWalletData(); // Refresh data
    } catch (error) {
      console.error('Error crediting bonus:', error);
      toast.error('Failed to credit portfolio bonus');
    }
  };

  const handleSendTokens = async () => {
    if (!wallet || !sendAmount || !recipientEmail) {
      toast.error('Please fill all fields');
      return;
    }

    const amount = parseFloat(sendAmount);
    if (amount <= 0 || amount > wallet.balance_rt) {
      toast.error('Invalid amount or insufficient balance');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Find recipient
      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('email', recipientEmail)
        .single();

      if (profileError || !profiles) {
        toast.error('Recipient not found');
        return;
      }

      // Get recipient wallet
      const { data: recipientWallet, error: recipientError } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', profiles.user_id)
        .single();

      if (recipientError) {
        toast.error('Recipient wallet not found');
        return;
      }

      // Create transfer record
      const { error: tradeError } = await supabase
        .from('rt_trades')
        .insert({
          trade_type: 'transfer',
          rt_amount: amount,
          price_per_rt: 1,
          total_usd: amount,
          platform_fee: 0,
          buyer_id: profiles.user_id,
          seller_id: user.id
        });

      if (tradeError) throw tradeError;

      // Update wallets
      await Promise.all([
        supabase
          .from('wallets')
          .update({ balance_rt: wallet.balance_rt - amount })
          .eq('user_id', user.id),
        supabase
          .from('wallets')
          .update({ balance_rt: recipientWallet.balance_rt + amount })
          .eq('user_id', profiles.user_id)
      ]);

      toast.success(`Successfully sent ${amount} RT to ${recipientEmail}`);
      setSendAmount("");
      setRecipientEmail("");
      fetchWalletData();
    } catch (error) {
      console.error('Transfer error:', error);
      toast.error('Transfer failed');
    }
  };

  const handleTrade = async () => {
    if (!wallet || !tradeAmount) {
      toast.error('Please enter trade amount');
      return;
    }

    const amount = parseFloat(tradeAmount);
    if (amount <= 0) {
      toast.error('Invalid amount');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const pricePerRT = 1.00;
      const platformFee = amount * 0.001;
      const total = amount * pricePerRT;

      if (tradeType === 'buy' && total > wallet.balance_usd) {
        toast.error('Insufficient USD balance');
        return;
      }

      if (tradeType === 'sell' && amount > wallet.balance_rt) {
        toast.error('Insufficient RT balance');
        return;
      }

      // Record trade
      const { error: tradeError } = await supabase
        .from('rt_trades')
        .insert({
          trade_type: tradeType,
          rt_amount: amount,
          price_per_rt: pricePerRT,
          total_usd: total,
          platform_fee: platformFee,
          buyer_id: tradeType === 'buy' ? user.id : null,
          seller_id: tradeType === 'sell' ? user.id : null
        });

      if (tradeError) throw tradeError;

      // Update wallet
      const newBalances = tradeType === 'buy' 
        ? {
            balance_usd: wallet.balance_usd - total - platformFee,
            balance_rt: wallet.balance_rt + amount
          }
        : {
            balance_usd: wallet.balance_usd + total - platformFee,
            balance_rt: wallet.balance_rt - amount
          };

      const { error: walletError } = await supabase
        .from('wallets')
        .update(newBalances)
        .eq('user_id', user.id);

      if (walletError) throw walletError;

      toast.success(`Successfully ${tradeType === 'buy' ? 'bought' : 'sold'} ${amount} RT`);
      setTradeAmount("");
      fetchWalletData();
    } catch (error) {
      console.error('Trade error:', error);
      toast.error('Trade failed');
    }
  };

  const calculatePortfolioValue = () => {
    if (!wallet) return 0;
    
    const propertyValue = investments.reduce((sum, inv) => sum + inv.total_amount, 0);
    const projectValue = projectInvestments.reduce((sum, inv) => sum + inv.rt_amount, 0);
    
    return wallet.balance_usd + wallet.balance_rt + propertyValue + projectValue;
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
        <h3 className="text-lg font-semibold mb-2">Wallet Not Available</h3>
        <p className="text-muted-foreground">Please sign in to access wallet features.</p>
      </div>
    );
  }

  const portfolioValue = calculatePortfolioValue();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Enhanced Wallet</h2>
          <p className="text-muted-foreground">
            Comprehensive portfolio and transaction management
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className={roleColor}>
            {userRole.charAt(0).toUpperCase() + userRole.slice(1)} Interface
          </Badge>
          <Badge variant="outline" className="text-lg px-4 py-2">
            {wallet.wallet_type === 'admin' ? 'Admin' : 'User'} Wallet
          </Badge>
        </div>
      </div>

      {/* Portfolio Bonus Section */}
      {bonusAmount > 0 && (
        <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Gift className="h-5 w-5 mr-2 text-primary" />
              Portfolio Bonus Available
            </CardTitle>
            <CardDescription>
              You're eligible for a 20% portfolio bonus based on your current investments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-primary">{formatCurrency(bonusAmount)}</p>
                <p className="text-sm text-muted-foreground">Available to credit to your wallet</p>
              </div>
              <Button onClick={handleCreditPortfolioBonus} className="bg-gradient-primary">
                <Gift className="h-4 w-4 mr-2" />
                Credit Bonus
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Wallet Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">USD Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(wallet.balance_usd)}</div>
            <p className="text-xs text-muted-foreground">Available for investments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">RT Tokens</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{wallet.balance_rt.toFixed(4)} RT</div>
            <p className="text-xs text-muted-foreground">Platform utility tokens</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Portfolio</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(portfolioValue)}</div>
            <p className="text-xs text-muted-foreground">Combined value</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Investments</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{investments.length + projectInvestments.length}</div>
            <p className="text-xs text-muted-foreground">Active positions</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Dialog>
          <DialogTrigger asChild>
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-6 text-center">
                <Send className="h-8 w-8 mx-auto mb-2 text-primary" />
                <h3 className="font-semibold">Send Tokens</h3>
                <p className="text-sm text-muted-foreground">P2P transfer</p>
              </CardContent>
            </Card>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send RT Tokens</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="recipient">Recipient Email</Label>
                <Input
                  id="recipient"
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="user@example.com"
                />
              </div>
              <div>
                <Label htmlFor="amount">Amount (RT)</Label>
                <Input
                  id="amount"
                  type="number"
                  value={sendAmount}
                  onChange={(e) => setSendAmount(e.target.value)}
                  placeholder="0.00"
                  max={wallet.balance_rt}
                />
              </div>
              <Button onClick={handleSendTokens} className="w-full">
                Send Tokens
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog>
          <DialogTrigger asChild>
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-6 text-center">
                <TrendingUp className="h-8 w-8 mx-auto mb-2 text-primary" />
                <h3 className="font-semibold">Trade RT</h3>
                <p className="text-sm text-muted-foreground">Buy/Sell tokens</p>
              </CardContent>
            </Card>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Trade RT Tokens</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Button
                  variant={tradeType === 'buy' ? 'default' : 'outline'}
                  onClick={() => setTradeType('buy')}
                  className="flex-1"
                >
                  Buy RT
                </Button>
                <Button
                  variant={tradeType === 'sell' ? 'default' : 'outline'}
                  onClick={() => setTradeType('sell')}
                  className="flex-1"
                >
                  Sell RT
                </Button>
              </div>
              <div>
                <Label htmlFor="tradeAmount">Amount (RT)</Label>
                <Input
                  id="tradeAmount"
                  type="number"
                  value={tradeAmount}
                  onChange={(e) => setTradeAmount(e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <Button onClick={handleTrade} className="w-full">
                {tradeType === 'buy' ? 'Buy' : 'Sell'} RT Tokens
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardContent className="p-6 text-center">
            <CreditCard className="h-8 w-8 mx-auto mb-2 text-primary" />
            <h3 className="font-semibold">Deposit</h3>
            <p className="text-sm text-muted-foreground">Add funds</p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardContent className="p-6 text-center">
            <ArrowUpRight className="h-8 w-8 mx-auto mb-2 text-primary" />
            <h3 className="font-semibold">Withdraw</h3>
            <p className="text-sm text-muted-foreground">Cash out</p>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>
            Your complete trading and investment activity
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
              {transactions.length > 0 ? (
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
                    {transactions.map((trade) => (
                      <TableRow key={trade.id}>
                        <TableCell>
                          <div className="flex items-center">
                            {trade.trade_type === 'buy' || trade.trade_type === 'transfer' ? (
                              <ArrowUpRight className="h-4 w-4 text-green-600 mr-2" />
                            ) : (
                              <ArrowDownLeft className="h-4 w-4 text-red-600 mr-2" />
                            )}
                            <span className={
                              trade.trade_type === 'buy' || trade.trade_type === 'transfer' 
                                ? 'text-green-600' 
                                : 'text-red-600'
                            }>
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