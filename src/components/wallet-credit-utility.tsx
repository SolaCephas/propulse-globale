import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Gift, Users, Wallet, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface WalletCreditUtilityProps {
  onCreditComplete?: () => void;
}

export function WalletCreditUtility({ onCreditComplete }: WalletCreditUtilityProps) {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<{
    totalUsers: number;
    usersWithWallets: number;
    totalPortfolioValue: number;
    totalBonusEligible: number;
  } | null>(null);

  const fetchCreditStats = async () => {
    try {
      setLoading(true);

      // Get all users
      const { data: users, error: usersError } = await supabase
        .from('profiles')
        .select('user_id');

      if (usersError) throw usersError;

      // Get users with wallets
      const { data: wallets, error: walletsError } = await supabase
        .from('wallets')
        .select('user_id');

      if (walletsError) throw walletsError;

      // Get total portfolio values
      const { data: investments, error: investmentsError } = await supabase
        .from('investments')
        .select('investor_id, total_amount');

      if (investmentsError) throw investmentsError;

      const { data: projectInvestments, error: projectError } = await supabase
        .from('project_investments')
        .select('investor_id, rt_amount');

      if (projectError) throw projectError;

      // Calculate portfolio values per user
      const portfolioValues = new Map<string, number>();
      
      investments?.forEach(inv => {
        const current = portfolioValues.get(inv.investor_id) || 0;
        portfolioValues.set(inv.investor_id, current + Number(inv.total_amount));
      });

      projectInvestments?.forEach(inv => {
        const current = portfolioValues.get(inv.investor_id) || 0;
        portfolioValues.set(inv.investor_id, current + Number(inv.rt_amount));
      });

      const totalPortfolioValue = Array.from(portfolioValues.values()).reduce((sum, val) => sum + val, 0);
      const totalBonusEligible = totalPortfolioValue * 0.20;

      setStats({
        totalUsers: users?.length || 0,
        usersWithWallets: wallets?.length || 0,
        totalPortfolioValue,
        totalBonusEligible
      });

    } catch (error) {
      console.error('Error fetching credit stats:', error);
      toast.error('Failed to fetch credit statistics');
    } finally {
      setLoading(false);
    }
  };

  const creditAllUsers = async () => {
    try {
      setLoading(true);

      // Get all users with investments
      const { data: users, error: usersError } = await supabase
        .from('profiles')
        .select('user_id');

      if (usersError) throw usersError;

      let successCount = 0;
      let errorCount = 0;

      // Credit bonus for each user
      for (const user of users || []) {
        try {
          const { error } = await supabase.rpc('credit_portfolio_bonus', {
            user_id_param: user.user_id
          });

          if (error) throw error;
          successCount++;
        } catch (error) {
          console.error(`Error crediting user ${user.user_id}:`, error);
          errorCount++;
        }
      }

      toast.success(`Successfully credited ${successCount} users. ${errorCount} errors.`);
      
      if (onCreditComplete) {
        onCreditComplete();
      }

      // Refresh stats
      await fetchCreditStats();

    } catch (error) {
      console.error('Error crediting all users:', error);
      toast.error('Failed to credit all users');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Gift className="h-5 w-5 mr-2 text-primary" />
            Wallet Credit Utility (Admin)
          </CardTitle>
          <CardDescription>
            Credit all users with 20% of their portfolio value for testing purposes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button onClick={fetchCreditStats} disabled={loading} variant="outline">
              <AlertCircle className="h-4 w-4 mr-2" />
              Check Credit Stats
            </Button>
            <Button onClick={creditAllUsers} disabled={loading || !stats} className="bg-gradient-primary">
              <Gift className="h-4 w-4 mr-2" />
              Credit All Users
            </Button>
          </div>

          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div className="text-center p-4 bg-card rounded-lg border">
                <div className="text-2xl font-bold text-primary">{stats.totalUsers}</div>
                <div className="text-sm text-muted-foreground">Total Users</div>
              </div>
              <div className="text-center p-4 bg-card rounded-lg border">
                <div className="text-2xl font-bold text-green-600">{stats.usersWithWallets}</div>
                <div className="text-sm text-muted-foreground">Users with Wallets</div>
              </div>
              <div className="text-center p-4 bg-card rounded-lg border">
                <div className="text-2xl font-bold text-blue-600">{formatCurrency(stats.totalPortfolioValue)}</div>
                <div className="text-sm text-muted-foreground">Total Portfolio Value</div>
              </div>
              <div className="text-center p-4 bg-card rounded-lg border">
                <div className="text-2xl font-bold text-purple-600">{formatCurrency(stats.totalBonusEligible)}</div>
                <div className="text-sm text-muted-foreground">Total Bonus Eligible</div>
              </div>
            </div>
          )}

          <div className="flex items-start gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-yellow-800 mb-1">Demo Use Only</p>
              <p className="text-yellow-700">
                This feature credits users with demo funds equal to 20% of their portfolio value. 
                These funds are for platform testing and are not tradable outside the demo environment.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}