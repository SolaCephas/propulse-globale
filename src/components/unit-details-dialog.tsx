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
import { Bed, Bath, Ruler, DollarSign, Home } from 'lucide-react';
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

  const handleReserve = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Please sign in to reserve a unit');
        return;
      }

      const { error } = await supabase
        .from('apartment_units')
        .update({
          status: 'reserved',
          reserved_by: user.id,
          reserved_at: new Date().toISOString(),
        })
        .eq('id', unit.id);

      if (error) throw error;

      toast.success('Unit reserved successfully!');
      onReserve();
    } catch (error) {
      console.error('Error reserving unit:', error);
      toast.error('Failed to reserve unit');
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
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {unit.status === 'available' && (
            <Button onClick={handleReserve} disabled={loading}>
              {loading ? 'Reserving...' : 'Reserve Unit'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};