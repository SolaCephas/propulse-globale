import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { MapPin, TrendingUp, Users, DollarSign, Clock } from 'lucide-react';

interface PropertyCardProps {
  id: string;
  title: string;
  location: string;
  image: string;
  tokenPrice: number;
  totalTokens: number;
  availableTokens: number;
  annualReturn: number;
  propertyValue: number;
  propertyType: string;
  status: 'active' | 'sold' | 'upcoming';
}

export function PropertyCard({
  id,
  title,
  location,
  image,
  tokenPrice,
  totalTokens,
  availableTokens,
  annualReturn,
  propertyValue,
  propertyType,
  status
}: PropertyCardProps) {
  const navigate = useNavigate();
  const progressPercentage = ((totalTokens - availableTokens) / totalTokens) * 100;
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-success';
      case 'sold': return 'bg-muted';
      case 'upcoming': return 'bg-warning';
      default: return 'bg-muted';
    }
  };

  const handleCardClick = () => {
    if (status === 'active' || status === 'sold') {
      navigate(`/property/${id}`);
    }
  };

  return (
    <Card 
      className="group overflow-hidden border border-border bg-card hover:shadow-card transition-all duration-300 hover:scale-[1.02] cursor-pointer" 
      onClick={handleCardClick}
    >
      {/* Property Image */}
      <div className="relative h-48 overflow-hidden">
        <img 
          src={image} 
          alt={title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
        
        {/* Status Badge */}
        <Badge 
          className={`absolute top-3 left-3 ${getStatusColor(status)} text-white`}
        >
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Badge>

        {/* Property Type */}
        <Badge 
          variant="outline" 
          className="absolute top-3 right-3 bg-background/80 backdrop-blur-sm"
        >
          {propertyType}
        </Badge>
      </div>

      <CardHeader className="pb-3">
        <div className="space-y-2">
          <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
            {title}
          </h3>
          <div className="flex items-center text-muted-foreground">
            <MapPin className="h-4 w-4 mr-1" />
            <span className="text-sm">{location}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex items-center text-muted-foreground">
              <DollarSign className="h-4 w-4 mr-1" />
              <span className="text-xs">Token Price</span>
            </div>
            <p className="font-semibold text-foreground">${tokenPrice.toLocaleString()}</p>
          </div>
          
          <div className="space-y-1">
            <div className="flex items-center text-muted-foreground">
              <TrendingUp className="h-4 w-4 mr-1" />
              <span className="text-xs">Annual Return</span>
            </div>
            <p className="font-semibold text-success">{annualReturn}%</p>
          </div>
        </div>

        {/* Tokenization Progress */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Tokenization Progress</span>
            <span className="text-sm font-medium text-foreground">{progressPercentage.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-secondary rounded-full h-2">
            <div 
              className="bg-gradient-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{totalTokens - availableTokens} sold</span>
            <span>{availableTokens} available</span>
          </div>
        </div>

        {/* Property Value */}
        <div className="bg-secondary/50 rounded-lg p-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Property Value</span>
            <span className="font-semibold text-foreground">${propertyValue.toLocaleString()}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button 
            variant="default" 
            className="flex-1"
            disabled={status === 'sold'}
            onClick={(e) => {
              e.stopPropagation();
              handleCardClick();
            }}
          >
            {status === 'sold' ? 'View Details' : status === 'upcoming' ? 'View Details' : 'View & Invest'}
          </Button>
          <Button 
            variant="outline" 
            size="icon"
            onClick={(e) => e.stopPropagation()}
          >
            <Users className="h-4 w-4" />
          </Button>
        </div>

        {/* Additional Info */}
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border">
          <div className="flex items-center">
            <Clock className="h-3 w-3 mr-1" />
            <span>Listed 2 days ago</span>
          </div>
          <span>{totalTokens} total tokens</span>
        </div>
      </CardContent>
    </Card>
  );
}