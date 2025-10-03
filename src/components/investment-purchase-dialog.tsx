import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, DollarSign, Coins } from 'lucide-react';

interface InvestmentPurchaseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  property: {
    id: string;
    title: string;
  };
  token: {
    id: string;
    price_per_token: number;
    available_supply: number;
  };
  onSuccess?: () => void;
}

export function InvestmentPurchaseDialog({
  open,
  onOpenChange,
  property,
  token,
  onSuccess
}: InvestmentPurchaseDialogProps) {
  const [tokenAmount, setTokenAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [wallet, setWallet] = useState<{balance_usd: number, balance_rt: number} | null>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    if (open) {
      fetchWallet();
    }
  }, [open]);

  const fetchWallet = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('wallets')
        .select('balance_usd, balance_rt')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      setWallet(data);
    } catch (error) {
      console.error('Error fetching wallet:', error);
    }
  };

  const totalCost = parseFloat(tokenAmount || '0') * token.price_per_token;
  const platformFee = totalCost * 0.02; // 2% platform fee
  const finalCost = totalCost + platformFee;

  const handlePurchase = async () => {
    if (!wallet || !tokenAmount) return;

    const tokens = parseFloat(tokenAmount);
    if (tokens <= 0 || tokens > token.available_supply) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid token amount",
        variant: "destructive",
      });
      return;
    }

    if (finalCost > wallet.balance_usd) {
      toast({
        title: "Insufficient Balance",
        description: "You don't have enough USD balance for this purchase",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Create investment record
      const { error: investmentError } = await supabase
        .from('investments')
        .insert({
          investor_id: user.id,
          property_id: property.id,
          token_id: token.id,
          tokens_purchased: tokens,
          price_per_token: token.price_per_token,
          total_amount: finalCost,
        });

      if (investmentError) throw investmentError;

      // Update wallet balance
      const { error: walletError } = await supabase
        .from('wallets')
        .update({
          balance_usd: wallet.balance_usd - finalCost
        })
        .eq('user_id', user.id);

      if (walletError) throw walletError;

      // Update token availability
      const { error: tokenError } = await supabase
        .from('property_tokens')
        .update({
          available_supply: token.available_supply - tokens
        })
        .eq('id', token.id);

      if (tokenError) throw tokenError;

      // Record platform fee
      await supabase
        .from('platform_fees')
        .insert({
          fee_type: 'investment',
          amount_usd: platformFee
        });

      toast({
        title: "Investment Successful!",
        description: `You've successfully purchased ${tokens} tokens of ${property.title}`,
      });

      setTokenAmount('');
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      console.error('Investment error:', error);
      toast({
        title: "Investment Failed",
        description: error.message || "Failed to process investment",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Invest in {property.title}</DialogTitle>
          <DialogDescription>
            Purchase property tokens to add this asset to your portfolio
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {wallet && (
            <div className="bg-secondary/50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Available USD:</span>
                <span className="font-semibold">${wallet.balance_usd.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Available RT:</span>
                <span className="font-semibold">{wallet.balance_rt.toFixed(4)} RT</span>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="tokens">Number of Tokens</Label>
            <Input
              id="tokens"
              type="number"
              placeholder="Enter token amount"
              value={tokenAmount}
              onChange={(e) => setTokenAmount(e.target.value)}
              min="1"
              max={token.available_supply}
            />
            <p className="text-xs text-muted-foreground">
              Available: {token.available_supply.toLocaleString()} tokens @ ${token.price_per_token.toFixed(2)}/token
            </p>
          </div>

          {tokenAmount && parseFloat(tokenAmount) > 0 && (
            <div className="bg-card border border-border rounded-lg p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground flex items-center">
                  <Coins className="h-4 w-4 mr-1" />
                  Token Cost:
                </span>
                <span className="font-semibold">${totalCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Platform Fee (2%):</span>
                <span>${platformFee.toFixed(2)}</span>
              </div>
              <div className="border-t border-border pt-2 flex justify-between items-center">
                <span className="font-semibold flex items-center">
                  <DollarSign className="h-4 w-4 mr-1" />
                  Total Cost:
                </span>
                <span className="font-bold text-lg">${finalCost.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="flex-1"
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            onClick={handlePurchase}
            disabled={!tokenAmount || loading || !wallet || finalCost > (wallet?.balance_usd || 0)}
            className="flex-1"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              'Confirm Purchase'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
