import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, TrendingUp, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

interface CompactPropertyCardProps {
  id: string;
  title: string;
  location: string;
  image: string;
  tokenPrice: number;
  availableTokens: number;
  annualReturn: number;
  propertyValue: number;
  status: 'active' | 'sold' | 'upcoming';
}

export function CompactPropertyCard({
  id,
  title,
  location,
  image,
  tokenPrice,
  availableTokens,
  annualReturn,
  propertyValue,
  status
}: CompactPropertyCardProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setIsAuthenticated(!!user);
    };
    checkAuth();
  }, []);

  const handleViewDetails = () => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to view property details",
        variant: "destructive"
      });
      navigate('/auth');
      return;
    }
    navigate(`/property/${id}`);
  };

  const getStatusColor = () => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'sold': return 'bg-red-500';
      case 'upcoming': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusLabel = () => {
    switch (status) {
      case 'active': return 'Available';
      case 'sold': return 'Sold Out';
      case 'upcoming': return 'Coming Soon';
      default: return 'Unknown';
    }
  };

  return (
    <Card className="hover:shadow-lg transition-all duration-200 overflow-hidden">
      <div className="flex flex-col sm:flex-row gap-4 p-4">
        {/* Image */}
        <div className="relative w-full sm:w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden">
          <img 
            src={image} 
            alt={title}
            className="w-full h-full object-cover"
          />
          <div className={`absolute top-2 right-2 w-3 h-3 rounded-full ${getStatusColor()} animate-pulse`} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-lg truncate">{title}</h3>
              <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="h-3 w-3 mr-1 flex-shrink-0" />
                <span className="truncate">{location}</span>
              </div>
            </div>
            <Badge variant={status === 'active' ? 'default' : 'secondary'} className="flex-shrink-0">
              {getStatusLabel()}
            </Badge>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
            <div>
              <div className="text-muted-foreground text-xs">Token Price</div>
              <div className="font-semibold">${tokenPrice.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs">Available</div>
              <div className="font-semibold">{availableTokens.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                Return
              </div>
              <div className="font-semibold text-green-600">{annualReturn.toFixed(1)}%</div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs">Value</div>
              <div className="font-semibold">${(propertyValue / 1000000).toFixed(1)}M</div>
            </div>
          </div>
        </div>

        {/* Action */}
        <div className="flex sm:flex-col justify-end items-center gap-2">
          <Button 
            onClick={handleViewDetails}
            disabled={status !== 'active'}
            className="w-full sm:w-auto"
            variant={isAuthenticated ? "default" : "outline"}
          >
            {!isAuthenticated && <Lock className="h-4 w-4 mr-2" />}
            View Details
          </Button>
        </div>
      </div>
    </Card>
  );
}