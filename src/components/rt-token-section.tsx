import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, TrendingDown, DollarSign, Coins } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface RTTokenMetrics {
  id: string;
  total_supply: number;
  circulating_supply: number;
  current_price_usd: number;
  market_cap_usd: number;
  total_platform_value: number;
  platform_revenue: number;
}

interface UserWallet {
  id: string;
  balance_usd: number;
  balance_rt: number;
}

export function RTTokenSection() {
  const [metrics, setMetrics] = useState<RTTokenMetrics | null>(null);
  const [wallet, setWallet] = useState<UserWallet | null>(null);
  const [buyAmount, setBuyAmount] = useState("");
  const [sellAmount, setSellAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [transactionLoading, setTransactionLoading] = useState(false);

  useEffect(() => {
    fetchTokenData();
  }, []);

  const fetchTokenData = async () => {
    try {
      // Fetch RT token metrics
      const { data: metricsData, error: metricsError } = await supabase
        .from('rt_token_metrics')
        .select('*')
        .single();

      if (metricsError) throw metricsError;
      setMetrics(metricsData);

      // Fetch user wallet
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: walletData, error: walletError } = await supabase
          .from('wallets')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (walletError && walletError.code !== 'PGRST116') throw walletError;
        setWallet(walletData);
      }
    } catch (error) {
      console.error('Error fetching token data:', error);
      toast.error('Failed to load RT token data');
    } finally {
      setLoading(false);
    }
  };

  const handleBuyRT = async () => {
    if (!wallet || !metrics || !buyAmount) return;

    const usdAmount = parseFloat(buyAmount);
    const rtAmount = usdAmount / metrics.current_price_usd;
    const platformFee = usdAmount * 0.01; // 1% platform fee

    if (usdAmount > wallet.balance_usd) {
      toast.error('Insufficient USD balance');
      return;
    }

    setTransactionLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Create trade record
      const { error: tradeError } = await supabase
        .from('rt_trades')
        .insert({
          buyer_id: user.id,
          trade_type: 'buy',
          rt_amount: rtAmount,
          price_per_rt: metrics.current_price_usd,
          total_usd: usdAmount,
          platform_fee: platformFee
        });

      if (tradeError) throw tradeError;

      // Update wallet
      const { error: walletError } = await supabase
        .from('wallets')
        .update({
          balance_usd: wallet.balance_usd - usdAmount,
          balance_rt: wallet.balance_rt + rtAmount
        })
        .eq('user_id', user.id);

      if (walletError) throw walletError;

      // Record platform fee
      await supabase
        .from('platform_fees')
        .insert({
          fee_type: 'trading',
          amount_usd: platformFee
        });

      toast.success(`Successfully purchased ${rtAmount.toFixed(4)} RT tokens`);
      setBuyAmount("");
      fetchTokenData();
    } catch (error) {
      console.error('Error buying RT:', error);
      toast.error('Failed to purchase RT tokens');
    } finally {
      setTransactionLoading(false);
    }
  };

  const handleSellRT = async () => {
    if (!wallet || !metrics || !sellAmount) return;

    const rtAmount = parseFloat(sellAmount);
    const usdAmount = rtAmount * metrics.current_price_usd;
    const platformFee = usdAmount * 0.01; // 1% platform fee
    const netUsdAmount = usdAmount - platformFee;

    if (rtAmount > wallet.balance_rt) {
      toast.error('Insufficient RT balance');
      return;
    }

    setTransactionLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Create trade record
      const { error: tradeError } = await supabase
        .from('rt_trades')
        .insert({
          seller_id: user.id,
          trade_type: 'sell',
          rt_amount: rtAmount,
          price_per_rt: metrics.current_price_usd,
          total_usd: usdAmount,
          platform_fee: platformFee
        });

      if (tradeError) throw tradeError;

      // Update wallet
      const { error: walletError } = await supabase
        .from('wallets')
        .update({
          balance_usd: wallet.balance_usd + netUsdAmount,
          balance_rt: wallet.balance_rt - rtAmount
        })
        .eq('user_id', user.id);

      if (walletError) throw walletError;

      // Record platform fee
      await supabase
        .from('platform_fees')
        .insert({
          fee_type: 'trading',
          amount_usd: platformFee
        });

      toast.success(`Successfully sold ${rtAmount} RT tokens for $${netUsdAmount.toFixed(2)}`);
      setSellAmount("");
      fetchTokenData();
    } catch (error) {
      console.error('Error selling RT:', error);
      toast.error('Failed to sell RT tokens');
    } finally {
      setTransactionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">RT token data not available</p>
      </div>
    );
  }

  const priceChange = metrics.current_price_usd - 1.0; // Compared to initial $1
  const priceChangePercent = (priceChange / 1.0) * 100;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">RT Token Trading</h2>
          <p className="text-muted-foreground">
            Trade REAM's native utility token for real estate investments
          </p>
        </div>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          Live Trading
        </Badge>
      </div>

      {/* Token Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">RT Price</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${metrics.current_price_usd.toFixed(4)}</div>
            <div className={`text-xs flex items-center ${priceChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {priceChange >= 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
              {priceChangePercent.toFixed(2)}% from launch
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Market Cap</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${(metrics.market_cap_usd / 1000000).toFixed(2)}M
            </div>
            <p className="text-xs text-muted-foreground">
              {metrics.circulating_supply.toLocaleString()} RT circulating
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Platform Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${(metrics.total_platform_value / 1000000).toFixed(1)}M
            </div>
            <p className="text-xs text-muted-foreground">
              Total real estate value
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Platform Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${(metrics.platform_revenue / 1000).toFixed(0)}K
            </div>
            <p className="text-xs text-muted-foreground">
              Total fees collected
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Trading Interface */}
      {wallet && (
        <Card>
          <CardHeader>
            <CardTitle>Trade RT Tokens</CardTitle>
            <CardDescription>
              Your Balance: ${wallet.balance_usd.toFixed(2)} USD • {wallet.balance_rt.toFixed(4)} RT
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="buy" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="buy">Buy RT</TabsTrigger>
                <TabsTrigger value="sell">Sell RT</TabsTrigger>
              </TabsList>
              
              <TabsContent value="buy" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="buy-amount">USD Amount</Label>
                  <Input
                    id="buy-amount"
                    type="number"
                    placeholder="Enter USD amount"
                    value={buyAmount}
                    onChange={(e) => setBuyAmount(e.target.value)}
                  />
                  {buyAmount && (
                    <p className="text-sm text-muted-foreground">
                      You will receive: {(parseFloat(buyAmount) / metrics.current_price_usd).toFixed(4)} RT
                    </p>
                  )}
                </div>
                <Button 
                  onClick={handleBuyRT} 
                  disabled={!buyAmount || transactionLoading || parseFloat(buyAmount) > wallet.balance_usd}
                  className="w-full"
                >
                  {transactionLoading ? "Processing..." : "Buy RT Tokens"}
                </Button>
              </TabsContent>
              
              <TabsContent value="sell" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="sell-amount">RT Amount</Label>
                  <Input
                    id="sell-amount"
                    type="number"
                    placeholder="Enter RT amount"
                    value={sellAmount}
                    onChange={(e) => setSellAmount(e.target.value)}
                  />
                  {sellAmount && (
                    <p className="text-sm text-muted-foreground">
                      You will receive: ${(parseFloat(sellAmount) * metrics.current_price_usd * 0.99).toFixed(2)} USD (after 1% fee)
                    </p>
                  )}
                </div>
                <Button 
                  onClick={handleSellRT} 
                  disabled={!sellAmount || transactionLoading || parseFloat(sellAmount) > wallet.balance_rt}
                  className="w-full"
                  variant="outline"
                >
                  {transactionLoading ? "Processing..." : "Sell RT Tokens"}
                </Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}