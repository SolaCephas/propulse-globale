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
import { Bed, Bath, Ruler, DollarSign, Home, CheckCircle, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

interface ApartmentUnit {
  id: string;
  unit_number: string;
  floor_number: number;
  status: 'available' | 'reserved' | 'sold' | 'not_released';
  price_usd: number;
  bedrooms: number;
  bathrooms: number;
  area_sqm: number;
  unit_type: string | null;
  features: string[] | null;
  floor_plan_url: string | null;
  contributions_usd?: number;
  contribution_percentage?: number;
}

interface UnitDetailsDialogProps {
  unit: ApartmentUnit;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReserve: () => void;
}

export const UnitDetailsDialog: React.FC<UnitDetailsDialogProps> = ({
  unit,
  open,
  onOpenChange,
  onReserve,
}) => {
  const [loading, setLoading] = useState(false);
  const [contributionAmount, setContributionAmount] = useState('');

  const contributionPercentage = unit?.contribution_percentage || 0;
  const remainingAmount = unit ? unit.price_usd - (unit.contributions_usd || 0) : 0;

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

      const newContributions = (unit?.contributions_usd || 0) + amount;

      const { error } = await supabase
        .from('apartment_units')
        .update({ 
          contributions_usd: newContributions
        })
        .eq('id', unit!.id);

      if (error) throw error;

      const newPercentage = (newContributions / unit!.price_usd) * 100;

      toast.success(
        newPercentage >= 60 
          ? `Contribution successful! Unit automatically reserved at ${newPercentage.toFixed(1)}% funding.`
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
    return <Badge variant={variants[unit.status]}>{unit.status.toUpperCase()}</Badge>;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Unit {unit.unit_number}</DialogTitle>
            {getStatusBadge()}
          </div>
          <DialogDescription>
            Floor {unit.floor_number} | {unit.unit_type ? unit.unit_type.toUpperCase() : 'Apartment'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Contribution Progress */}
          {unit.status === 'available' && (
            <div className="bg-secondary/30 p-4 rounded-lg space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Funding Progress</span>
                <span className="text-sm font-bold">{contributionPercentage.toFixed(1)}%</span>
              </div>
              <Progress value={contributionPercentage} className="h-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>${(unit.contributions_usd || 0).toLocaleString()} raised</span>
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
                ${unit.price_usd.toLocaleString()} USD
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="flex items-center gap-2">
              <Bed className="h-5 w-5 text-muted-foreground" />
              <div>
                <div className="text-xs text-muted-foreground">Bedrooms</div>
                <div className="text-lg font-semibold">{unit.bedrooms}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Bath className="h-5 w-5 text-muted-foreground" />
              <div>
                <div className="text-xs text-muted-foreground">Bathrooms</div>
                <div className="text-lg font-semibold">{unit.bathrooms}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Ruler className="h-5 w-5 text-muted-foreground" />
              <div>
                <div className="text-xs text-muted-foreground">Area</div>
                <div className="text-lg font-semibold">{unit.area_sqm}m²</div>
              </div>
            </div>
          </div>

          {unit.features && unit.features.length > 0 && (
            <div>
              <div className="text-sm text-muted-foreground mb-2">Features</div>
              <div className="flex flex-wrap gap-2">
                {unit.features.map((feature, index) => (
                  <Badge key={index} variant="secondary">
                    {feature}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="text-sm text-muted-foreground pt-4 border-t">
            Price per m²: ${(unit.price_usd / unit.area_sqm).toFixed(2)}
          </div>

          {unit.floor_plan_url && (
            <div className="pt-4">
              <Button variant="outline" className="w-full" asChild>
                <a href={unit.floor_plan_url} target="_blank" rel="noopener noreferrer">
                  View Floor Plan
                </a>
              </Button>
            </div>
          )}

          {/* Contribution Input */}
          {unit.status === 'available' && (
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
                Contribute towards this unit. At 60% funding, it will be automatically reserved.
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