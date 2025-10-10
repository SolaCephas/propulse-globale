import React, { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Ruler, DollarSign, Tag, CheckCircle, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

interface Plot {
  id: string;
  plot_number: string;
  status: 'available' | 'reserved' | 'sold' | 'not_released';
  price_usd: number;
  area_sqm: number;
  plot_type: string | null;
  features: string[] | null;
  contributions_usd?: number;
  contribution_percentage?: number;
}

interface PlotDetailsDialogProps {
  plot: Plot;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReserve: () => void;
}

export const PlotDetailsDialog: React.FC<PlotDetailsDialogProps> = ({
  plot,
  open,
  onOpenChange,
  onReserve,
}) => {
  const [loading, setLoading] = useState(false);
  const [contributionAmount, setContributionAmount] = useState('');

  const contributionPercentage = plot?.contribution_percentage || 0;
  const remainingAmount = plot ? plot.price_usd - (plot.contributions_usd || 0) : 0;

  const handleContribute = async () => {
    const amount = parseFloat(contributionAmount);
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid contribution amount');
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Please sign in to contribute');
        return;
      }

      const newContributions = (plot?.contributions_usd || 0) + amount;

      const { error } = await supabase
        .from('plots')
        .update({ 
          contributions_usd: newContributions
        })
        .eq('id', plot!.id);

      if (error) throw error;

      const newPercentage = (newContributions / plot!.price_usd) * 100;

      toast.success(
        newPercentage >= 60 
          ? `Contribution successful! Plot automatically reserved at ${newPercentage.toFixed(1)}% funding.`
          : `Contribution successful! ${newPercentage.toFixed(1)}% funded.`
      );

      setContributionAmount('');
      onReserve();
      if (newPercentage < 60) {
        onOpenChange(false);
      }
    } catch (error) {
      console.error('Error contributing:', error);
      toast.error('Failed to process contribution');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = () => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      available: 'default',
      reserved: 'secondary',
      sold: 'destructive',
      not_released: 'outline',
    };
    return <Badge variant={variants[plot.status]}>{plot.status.toUpperCase()}</Badge>;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Plot {plot.plot_number}</DialogTitle>
            {getStatusBadge()}
          </div>
          <DialogDescription>
            Detailed information about this plot
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Contribution Progress */}
          {plot.status === 'available' && (
            <div className="bg-secondary/30 p-4 rounded-lg space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Funding Progress</span>
                <span className="text-sm font-bold">{contributionPercentage.toFixed(1)}%</span>
              </div>
              <Progress value={contributionPercentage} className="h-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>${(plot.contributions_usd || 0).toLocaleString()} raised</span>
                <span>${remainingAmount.toLocaleString()} remaining</span>
              </div>
              {contributionPercentage >= 60 && (
                <Badge variant="default" className="w-full justify-center">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Auto-Reserved at 60% Funding
                </Badge>
              )}
            </div>
          )}

          <div className="flex items-center gap-3">
            <DollarSign className="h-5 w-5 text-muted-foreground" />
            <div>
              <div className="text-sm text-muted-foreground">Price</div>
              <div className="text-lg font-semibold">
                ${plot.price_usd.toLocaleString()} USD
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Ruler className="h-5 w-5 text-muted-foreground" />
            <div>
              <div className="text-sm text-muted-foreground">Area</div>
              <div className="text-lg font-semibold">{plot.area_sqm} m²</div>
            </div>
          </div>

          {plot.plot_type && (
            <div className="flex items-center gap-3">
              <Tag className="h-5 w-5 text-muted-foreground" />
              <div>
                <div className="text-sm text-muted-foreground">Type</div>
                <div className="text-lg font-semibold capitalize">{plot.plot_type}</div>
              </div>
            </div>
          )}

          {plot.features && plot.features.length > 0 && (
            <div>
              <div className="text-sm text-muted-foreground mb-2">Features</div>
              <div className="flex flex-wrap gap-2">
                {plot.features.map((feature, index) => (
                  <Badge key={index} variant="secondary">
                    {feature}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="text-sm text-muted-foreground pt-4 border-t">
            Price per m²: ${(plot.price_usd / plot.area_sqm).toFixed(2)}
          </div>

          {/* Contribution Input */}
          {plot.status === 'available' && (
            <div className="space-y-3 pt-4 border-t">
              <Label htmlFor="contribution">Make a Contribution</Label>
              <div className="flex gap-2">
                <Input
                  id="contribution"
                  type="number"
                  placeholder="Enter amount"
                  value={contributionAmount}
                  onChange={(e) => setContributionAmount(e.target.value)}
                />
                <Button 
                  onClick={handleContribute} 
                  disabled={loading}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Contribute
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Contribute towards this plot. At 60% funding, it will be automatically reserved.
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};