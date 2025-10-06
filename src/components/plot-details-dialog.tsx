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
import { MapPin, Ruler, DollarSign, Tag } from 'lucide-react';
import { toast } from 'sonner';

interface Plot {
  id: string;
  plot_number: string;
  status: 'available' | 'reserved' | 'sold' | 'not_released';
  price_usd: number;
  area_sqm: number;
  plot_type: string | null;
  features: string[] | null;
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

  const handleReserve = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Please sign in to reserve a plot');
        return;
      }

      const { error } = await supabase
        .from('plots')
        .update({
          status: 'reserved',
          reserved_by: user.id,
          reserved_at: new Date().toISOString(),
        })
        .eq('id', plot.id);

      if (error) throw error;

      toast.success('Plot reserved successfully!');
      onReserve();
    } catch (error) {
      console.error('Error reserving plot:', error);
      toast.error('Failed to reserve plot');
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
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {plot.status === 'available' && (
            <Button onClick={handleReserve} disabled={loading}>
              {loading ? 'Reserving...' : 'Reserve Plot'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};