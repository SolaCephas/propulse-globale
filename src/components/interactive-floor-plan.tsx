import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UnitDetailsDialog } from './unit-details-dialog';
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
  coordinates: { path: string };
  features: string[] | null;
  floor_plan_url: string | null;
}

interface FloorPlan {
  id: string;
  floor_number: number;
  floor_name: string;
  total_units: number;
  available_units: number;
}

interface InteractiveFloorPlanProps {
  projectId: string;
}

export const InteractiveFloorPlan: React.FC<InteractiveFloorPlanProps> = ({ projectId }) => {
  const [floors, setFloors] = useState<FloorPlan[]>([]);
  const [units, setUnits] = useState<ApartmentUnit[]>([]);
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<ApartmentUnit | null>(null);
  const [hoveredUnit, setHoveredUnit] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFloors();
  }, [projectId]);

  useEffect(() => {
    if (selectedFloor !== null) {
      fetchUnits(selectedFloor);
    }
  }, [selectedFloor]);

  const fetchFloors = async () => {
    try {
      const { data, error } = await supabase
        .from('floor_plans')
        .select('*')
        .eq('project_id', projectId)
        .order('floor_number', { ascending: true });

      if (error) throw error;
      setFloors(data || []);
      if (data && data.length > 0) {
        setSelectedFloor(data[0].floor_number);
      }
    } catch (error) {
      console.error('Error fetching floors:', error);
      toast.error('Failed to load floor plans');
    } finally {
      setLoading(false);
    }
  };

  const fetchUnits = async (floorNumber: number) => {
    try {
      const { data, error } = await supabase
        .from('apartment_units')
        .select('*')
        .eq('project_id', projectId)
        .eq('floor_number', floorNumber);

      if (error) throw error;
      setUnits((data || []) as unknown as ApartmentUnit[]);
    } catch (error) {
      console.error('Error fetching units:', error);
      toast.error('Failed to load units');
    }
  };

  const getStatusColor = (status: ApartmentUnit['status']) => {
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

  if (loading) {
    return <Skeleton className="h-[600px] w-full" />;
  }

  const currentFloor = floors.find((f) => f.floor_number === selectedFloor);

  return (
    <div className="space-y-6">
      {/* Floor Selector */}
      <Card className="p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold">Select Floor</h3>
            <p className="text-sm text-muted-foreground">
              {currentFloor && `${currentFloor.available_units} of ${currentFloor.total_units} units available`}
            </p>
          </div>
          <Select
            value={selectedFloor?.toString()}
            onValueChange={(value) => setSelectedFloor(parseInt(value))}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select floor" />
            </SelectTrigger>
            <SelectContent>
              {floors.map((floor) => (
                <SelectItem key={floor.id} value={floor.floor_number.toString()}>
                  {floor.floor_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Color Legend */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3">Unit Status Legend</h3>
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

      {/* Interactive Floor Plan SVG */}
      <Card className="p-4">
        <svg
          viewBox="0 0 1200 800"
          className="w-full h-auto border border-border rounded-lg"
          style={{ backgroundColor: 'hsl(var(--muted) / 0.1)' }}
        >
          {/* Floor outline */}
          <rect
            x="50"
            y="50"
            width="1100"
            height="700"
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth="2"
          />

          {/* Units */}
          {units.map((unit, index) => (
            <g key={unit.id}>
              <path
                d={unit.coordinates.path}
                fill={getStatusColor(unit.status)}
                stroke="hsl(var(--foreground))"
                strokeWidth={hoveredUnit === unit.id ? "3" : "1.5"}
                opacity={hoveredUnit === unit.id ? "1" : "0.85"}
                className="cursor-pointer transition-all"
                onMouseEnter={() => setHoveredUnit(unit.id)}
                onMouseLeave={() => setHoveredUnit(null)}
                onClick={() => unit.status !== 'not_released' && setSelectedUnit(unit)}
                style={{
                  filter: hoveredUnit === unit.id ? 'brightness(1.2)' : 'none',
                }}
              />
              <text
                x={unit.coordinates.path.includes('M') ? parseInt(unit.coordinates.path.split(' ')[1]) + 40 : 100 + index * 150}
                y={unit.coordinates.path.includes('M') ? parseInt(unit.coordinates.path.split(' ')[2]) + 30 : 100}
                fill="hsl(var(--foreground))"
                fontSize="12"
                fontWeight="bold"
                className="pointer-events-none"
              >
                {unit.unit_number}
              </text>
              <text
                x={unit.coordinates.path.includes('M') ? parseInt(unit.coordinates.path.split(' ')[1]) + 40 : 100 + index * 150}
                y={unit.coordinates.path.includes('M') ? parseInt(unit.coordinates.path.split(' ')[2]) + 45 : 115}
                fill="hsl(var(--foreground))"
                fontSize="10"
                className="pointer-events-none"
              >
                {unit.bedrooms}BR
              </text>
            </g>
          ))}
        </svg>
      </Card>

      {/* Unit Details Dialog */}
      {selectedUnit && (
        <UnitDetailsDialog
          unit={selectedUnit}
          open={!!selectedUnit}
          onOpenChange={(open) => !open && setSelectedUnit(null)}
          onReserve={() => {
            if (selectedFloor !== null) {
              fetchUnits(selectedFloor);
            }
            fetchFloors();
            setSelectedUnit(null);
          }}
        />
      )}
    </div>
  );
};