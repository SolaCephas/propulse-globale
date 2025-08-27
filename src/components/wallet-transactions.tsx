import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Wallet, 
  Send, 
  TrendingUp, 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownLeft,
  CreditCard,
  ExternalLink,
  Users
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface WalletData {
  id: string;
  balance_usd: number;
  balance_rt: number;
  user_id: string;
}

interface UserProfile {
  id: string;
  email?: string;
}

export function WalletTransactions() {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [p2pAmount, setP2pAmount] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [tradeAmount, setTradeAmount] = useState("");
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy");
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");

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

      setUser({ id: user.id, email: user.email });

      const { data: walletData, error } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      setWallet(walletData);
    } catch (error) {
      console.error('Error fetching wallet:', error);
      toast.error('Failed to load wallet data');
    } finally {
      setLoading(false);
    }
  };

  const handleP2PTransfer = async () => {
    if (!wallet || !user || !p2pAmount || !recipientEmail) {
      toast.error('Please fill all fields');
      return;
    }

    const amount = parseFloat(p2pAmount);
    if (amount <= 0 || amount > wallet.balance_rt) {
      toast.error('Invalid amount or insufficient balance');
      return;
    }

    try {
      // Find recipient by email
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

      // Create P2P trade record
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

      // Update sender wallet
      const { error: senderError } = await supabase
        .from('wallets')
        .update({ balance_rt: wallet.balance_rt - amount })
        .eq('user_id', user.id);

      if (senderError) throw senderError;

      // Update recipient wallet
      const { error: recipientUpdateError } = await supabase
        .from('wallets')
        .update({ balance_rt: recipientWallet.balance_rt + amount })
        .eq('user_id', profiles.user_id);

      if (recipientUpdateError) throw recipientUpdateError;

      toast.success(`Successfully sent ${amount} RT to ${recipientEmail}`);
      setP2pAmount("");
      setRecipientEmail("");
      fetchWalletData();
    } catch (error) {
      console.error('P2P transfer error:', error);
      toast.error('Transfer failed');
    }
  };

  const handleRTTrade = async () => {
    if (!wallet || !user || !tradeAmount) {
      toast.error('Please fill all fields');
      return;
    }

    const amount = parseFloat(tradeAmount);
    if (amount <= 0) {
      toast.error('Invalid amount');
      return;
    }

    // Mock blockchain interaction - in real implementation this would connect to DEX
    try {
      const pricePerRT = 1.00; // Mock price
      const platformFee = amount * 0.001; // 0.1% fee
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

      // Update wallet balances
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

  const handleDeposit = async () => {
    if (!depositAmount || !wallet || !user) {
      toast.error('Please enter deposit amount');
      return;
    }

    const amount = parseFloat(depositAmount);
    if (amount <= 0) {
      toast.error('Invalid amount');
      return;
    }

    // Mock payment gateway integration
    toast.info('Redirecting to payment gateway...');
    
    // In real implementation, this would integrate with Stripe, PayPal, etc.
    setTimeout(async () => {
      try {
        const { error } = await supabase
          .from('wallets')
          .update({ balance_usd: wallet.balance_usd + amount })
          .eq('user_id', user.id);

        if (error) throw error;

        toast.success(`Successfully deposited $${amount}`);
        setDepositAmount("");
        fetchWalletData();
      } catch (error) {
        console.error('Deposit error:', error);
        toast.error('Deposit failed');
      }
    }, 2000);
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || !wallet || !user) {
      toast.error('Please enter withdrawal amount');
      return;
    }

    const amount = parseFloat(withdrawAmount);
    if (amount <= 0 || amount > wallet.balance_usd) {
      toast.error('Invalid amount or insufficient balance');
      return;
    }

    // Mock withdrawal process
    try {
      const { error } = await supabase
        .from('wallets')
        .update({ balance_usd: wallet.balance_usd - amount })
        .eq('user_id', user.id);

      if (error) throw error;

      toast.success(`Withdrawal of $${amount} initiated`);
      setWithdrawAmount("");
      fetchWalletData();
    } catch (error) {
      console.error('Withdrawal error:', error);
      toast.error('Withdrawal failed');
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Wallet Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-8 bg-muted animate-pulse rounded" />
            <div className="h-32 bg-muted animate-pulse rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Wallet Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Wallet className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Please sign in to access wallet features</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Wallet className="h-5 w-5 mr-2" />
          Wallet Transactions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Balance */}
        <div className="bg-secondary/30 rounded-lg p-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">USD Balance</span>
              <span className="font-semibold">${wallet?.balance_usd?.toFixed(2) || '0.00'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">RT Balance</span>
              <span className="font-semibold">{wallet?.balance_rt?.toFixed(4) || '0.0000'} RT</span>
            </div>
          </div>
        </div>

        {/* Transaction Buttons */}
        <div className="grid grid-cols-2 gap-3">
          {/* P2P Transfer */}
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="default" size="sm" className="flex items-center">
                <Send className="h-4 w-4 mr-2" />
                Send P2P
              </Button>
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
                    value={p2pAmount}
                    onChange={(e) => setP2pAmount(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
                <Button onClick={handleP2PTransfer} className="w-full">
                  Send Tokens
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* RT Trading */}
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center">
                <TrendingUp className="h-4 w-4 mr-2" />
                Trade RT
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Trade RT Tokens</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Trade Type</Label>
                  <Select value={tradeType} onValueChange={(value: "buy" | "sell") => setTradeType(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="buy">Buy RT</SelectItem>
                      <SelectItem value="sell">Sell RT</SelectItem>
                    </SelectContent>
                  </Select>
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
                <Button onClick={handleRTTrade} className="w-full">
                  {tradeType === 'buy' ? 'Buy' : 'Sell'} RT Tokens
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* Deposit */}
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center">
                <CreditCard className="h-4 w-4 mr-2" />
                Deposit
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Deposit Funds</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="depositAmount">Amount (USD)</Label>
                  <Input
                    id="depositAmount"
                    type="number"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
                <div className="bg-muted/50 p-3 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Connect your bank account or credit card to deposit funds
                  </p>
                </div>
                <Button onClick={handleDeposit} className="w-full">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Continue to Payment Gateway
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* Withdraw */}
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center">
                <ArrowUpRight className="h-4 w-4 mr-2" />
                Withdraw
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Withdraw Funds</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="withdrawAmount">Amount (USD)</Label>
                  <Input
                    id="withdrawAmount"
                    type="number"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
                <div className="bg-muted/50 p-3 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Withdrawals typically take 1-3 business days to process
                  </p>
                </div>
                <Button onClick={handleWithdraw} className="w-full">
                  Initiate Withdrawal
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Recent Activity */}
        <div className="border-t pt-4">
          <h4 className="font-medium mb-3 flex items-center">
            <Users className="h-4 w-4 mr-2" />
            Recent Activity
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-success rounded-full mr-2"></div>
                <span>RT Purchase</span>
              </div>
              <div className="flex items-center">
                <span className="text-success mr-2">+100 RT</span>
                <Badge variant="outline" className="text-xs">Blockchain</Badge>
              </div>
            </div>
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-primary rounded-full mr-2"></div>
                <span>P2P Transfer</span>
              </div>
              <div className="flex items-center">
                <span className="text-muted-foreground mr-2">-25 RT</span>
                <Badge variant="outline" className="text-xs">P2P</Badge>
              </div>
            </div>
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                <span>Staking Reward</span>
              </div>
              <div className="flex items-center">
                <span className="text-success mr-2">+2.5 RT</span>
                <Badge variant="outline" className="text-xs">Staking</Badge>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}