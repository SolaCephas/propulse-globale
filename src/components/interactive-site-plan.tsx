import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PlotDetailsDialog } from './plot-details-dialog';
import { toast } from 'sonner';

interface Plot {
  id: string;
  plot_number: string;
  status: 'available' | 'reserved' | 'sold' | 'not_released';
  price_usd: number;
  area_sqm: number;
  plot_type: string | null;
  coordinates: { path: string };
  features: string[] | null;
}

interface InteractiveSitePlanProps {
  projectId: string;
}

export const InteractiveSitePlan: React.FC<InteractiveSitePlanProps> = ({ projectId }) => {
  const [plots, setPlots] = useState<Plot[]>([]);
  const [selectedPlot, setSelectedPlot] = useState<Plot | null>(null);
  const [hoveredPlot, setHoveredPlot] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlots();
  }, [projectId]);

  const fetchPlots = async () => {
    try {
      const { data, error } = await supabase
        .from('plots')
        .select('*')
        .eq('project_id', projectId);

      if (error) throw error;
      setPlots((data || []) as unknown as Plot[]);
    } catch (error) {
      console.error('Error fetching plots:', error);
      toast.error('Failed to load site plan');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: Plot['status']) => {
    switch (status) {
      case 'available':
        return 'hsl(var(--success))';
      case 'reserved':
        return 'hsl(var(--warning))';
      case 'sold':
        return 'hsl(var(--destructive))';
      case 'not_released':
        return 'hsl(var(--muted))';
    }
  };

  const getStatusLabel = (status: Plot['status']) => {
    switch (status) {
      case 'available':
        return 'Available';
      case 'reserved':
        return 'Reserved';
      case 'sold':
        return 'Sold';
      case 'not_released':
        return 'Not Released';
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-[600px] w-full" />
        <div className="flex gap-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-8 w-32" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Color Legend */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3">Plot Status Legend</h3>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded" style={{ backgroundColor: getStatusColor('available') }} />
            <span className="text-sm">Available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded" style={{ backgroundColor: getStatusColor('reserved') }} />
            <span className="text-sm">Reserved</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded" style={{ backgroundColor: getStatusColor('sold') }} />
            <span className="text-sm">Sold</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded" style={{ backgroundColor: getStatusColor('not_released') }} />
            <span className="text-sm">Not Released</span>
          </div>
        </div>
      </Card>

      {/* Interactive Site Plan SVG */}
      <Card className="p-4">
        <svg
          viewBox="0 0 1000 800"
          className="w-full h-auto border border-border rounded-lg"
          style={{ backgroundColor: 'hsl(var(--muted) / 0.1)' }}
        >
          {/* Grid Background */}
          <defs>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path
                d="M 50 0 L 0 0 0 50"
                fill="none"
                stroke="hsl(var(--border))"
                strokeWidth="0.5"
                opacity="0.3"
              />
            </pattern>
          </defs>
          <rect width="1000" height="800" fill="url(#grid)" />

          {/* Plots */}
          {plots.map((plot) => (
            <g key={plot.id}>
              <path
                d={plot.coordinates.path}
                fill={getStatusColor(plot.status)}
                stroke="hsl(var(--border))"
                strokeWidth={hoveredPlot === plot.id ? "3" : "1.5"}
                opacity={hoveredPlot === plot.id ? "1" : "0.8"}
                className="cursor-pointer transition-all"
                onMouseEnter={() => setHoveredPlot(plot.id)}
                onMouseLeave={() => setHoveredPlot(null)}
                onClick={() => plot.status !== 'not_released' && setSelectedPlot(plot)}
                style={{
                  filter: hoveredPlot === plot.id ? 'brightness(1.2)' : 'none',
                }}
              />
              <text
                x={plot.coordinates.path.includes('M') ? parseInt(plot.coordinates.path.split(' ')[1]) + 30 : 50}
                y={plot.coordinates.path.includes('M') ? parseInt(plot.coordinates.path.split(' ')[2]) + 30 : 50}
                fill="hsl(var(--foreground))"
                fontSize="14"
                fontWeight="bold"
                className="pointer-events-none"
              >
                {plot.plot_number}
              </text>
            </g>
          ))}
        </svg>
      </Card>

      {/* Status Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(['available', 'reserved', 'sold', 'not_released'] as const).map((status) => {
          const count = plots.filter((p) => p.status === status).length;
          return (
            <Card key={status} className="p-4">
              <div className="text-2xl font-bold">{count}</div>
              <div className="text-sm text-muted-foreground">{getStatusLabel(status)}</div>
            </Card>
          );
        })}
      </div>

      {/* Plot Details Dialog */}
      {selectedPlot && (
        <PlotDetailsDialog
          plot={selectedPlot}
          open={!!selectedPlot}
          onOpenChange={(open) => !open && setSelectedPlot(null)}
          onReserve={() => {
            fetchPlots();
            setSelectedPlot(null);
          }}
        />
      )}
    </div>
  );
};