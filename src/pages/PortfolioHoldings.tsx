import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  ArrowLeft, 
  Search, 
  Filter, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight,
  Building,
  MapPin,
  DollarSign
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface PortfolioHolding {
  id: string;
  property_name: string;
  property_type: string;
  location: string;
  tokens_owned: number;
  current_value: number;
  total_investment: number;
  annual_return: number;
  change_24h: number;
  property_image?: string;
}

export function PortfolioHoldings() {
  const navigate = useNavigate();
  const [holdings, setHoldings] = useState<PortfolioHolding[]>([]);
  const [filteredHoldings, setFilteredHoldings] = useState<PortfolioHolding[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [propertyTypeFilter, setPropertyTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('value-desc');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRealHoldings();
  }, []);

  const fetchRealHoldings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      // Fetch user's investments with property details
      const { data: investmentsData, error } = await supabase
        .from('investments')
        .select(`
          *,
          property:properties(
            id,
            title,
            property_type,
            city,
            country,
            images,
            validated_value,
            estimated_value
          ),
          token:property_tokens(
            price_per_token,
            total_supply
          )
        `)
        .eq('investor_id', user.id);

      if (error) throw error;

      const transformedHoldings: PortfolioHolding[] = investmentsData?.map((investment) => {
        const property = investment.property;
        const currentValue = investment.tokens_purchased * (investment.token?.price_per_token || investment.price_per_token);
        const totalInvestment = investment.total_amount;
        const gainLoss = currentValue - totalInvestment;
        const change24h = (Math.random() - 0.5) * 10; // Simulated 24h change
        const annualReturn = ((gainLoss / totalInvestment) * 100) * (365 / 30); // Annualized

        return {
          id: investment.id,
          property_name: property?.title || 'Unknown Property',
          property_type: property?.property_type || 'Unknown',
          location: property ? `${property.city}, ${property.country}` : 'Unknown',
          tokens_owned: investment.tokens_purchased,
          current_value: currentValue,
          total_investment: totalInvestment,
          annual_return: annualReturn,
          change_24h: change24h,
          property_image: property?.images?.[0]
        };
      }) || [];

      setHoldings(transformedHoldings);
      setFilteredHoldings(transformedHoldings);
    } catch (error) {
      console.error('Error fetching holdings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = holdings.filter(holding => {
      const matchesSearch = holding.property_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           holding.location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = propertyTypeFilter === 'all' || holding.property_type === propertyTypeFilter;
      return matchesSearch && matchesType;
    });

    // Sort holdings
    switch (sortBy) {
      case 'value-desc':
        filtered.sort((a, b) => b.current_value - a.current_value);
        break;
      case 'value-asc':
        filtered.sort((a, b) => a.current_value - b.current_value);
        break;
      case 'return-desc':
        filtered.sort((a, b) => b.annual_return - a.annual_return);
        break;
      case 'change-desc':
        filtered.sort((a, b) => b.change_24h - a.change_24h);
        break;
      default:
        break;
    }

    setFilteredHoldings(filtered);
  }, [holdings, searchTerm, propertyTypeFilter, sortBy]);

  const totalValue = filteredHoldings.reduce((sum, holding) => sum + holding.current_value, 0);
  const totalInvestment = filteredHoldings.reduce((sum, holding) => sum + holding.total_investment, 0);
  const totalGainLoss = totalValue - totalInvestment;
  const totalGainLossPercent = totalInvestment > 0 ? ((totalGainLoss / totalInvestment) * 100) : 0;

  const propertyTypes = ['all', 'Residential', 'Commercial', 'Retail', 'Hospitality', 'Industrial'];

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Building className="h-12 w-12 mx-auto mb-4 text-primary animate-pulse" />
          <p className="text-muted-foreground">Loading your portfolio...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 lg:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)} 
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Portfolio Holdings</h1>
              <p className="text-muted-foreground">
                Manage and track your tokenized real estate investments
              </p>
            </div>
            
            <div className="mt-4 md:mt-0">
              <Card className="p-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Total Value</span>
                    <span className="font-semibold text-foreground">${totalValue.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Total Gain/Loss</span>
                    <span className={`font-semibold ${totalGainLoss >= 0 ? 'text-success' : 'text-destructive'}`}>
                      {totalGainLoss >= 0 ? '+' : ''}${totalGainLoss.toLocaleString()} ({totalGainLossPercent.toFixed(1)}%)
                    </span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Search properties or locations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <Select value={propertyTypeFilter} onValueChange={setPropertyTypeFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Property Type" />
                </SelectTrigger>
                <SelectContent>
                  {propertyTypes.map(type => (
                    <SelectItem key={type} value={type}>
                      {type === 'all' ? 'All Types' : type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="value-desc">Value (High to Low)</SelectItem>
                  <SelectItem value="value-asc">Value (Low to High)</SelectItem>
                  <SelectItem value="return-desc">Return (High to Low)</SelectItem>
                  <SelectItem value="change-desc">24h Change (High to Low)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Holdings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHoldings.map((holding) => (
            <Card 
              key={holding.id} 
              className="group overflow-hidden border border-border bg-card hover:shadow-card transition-all duration-300 hover:scale-[1.02] cursor-pointer"
              onClick={() => navigate(`/property/${holding.id}`)}
            >
              <div className="relative h-48 overflow-hidden">
                <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                  <Building className="h-16 w-16 text-primary/40" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
                
                <Badge 
                  className="absolute top-3 left-3 bg-background/80 backdrop-blur-sm"
                  variant="outline"
                >
                  {holding.property_type}
                </Badge>

                <div className={`absolute top-3 right-3 px-2 py-1 rounded text-xs font-medium ${
                  holding.change_24h >= 0 
                    ? 'bg-success/20 text-success border border-success/30' 
                    : 'bg-destructive/20 text-destructive border border-destructive/30'
                }`}>
                  {holding.change_24h >= 0 ? '+' : ''}{holding.change_24h.toFixed(1)}%
                </div>
              </div>

              <CardContent className="p-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
                      {holding.property_name}
                    </h3>
                    <div className="flex items-center text-muted-foreground mt-1">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span className="text-sm">{holding.location}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center text-muted-foreground mb-1">
                        <Building className="h-4 w-4 mr-1" />
                        <span className="text-xs">Tokens Owned</span>
                      </div>
                      <p className="font-semibold text-foreground">{holding.tokens_owned}</p>
                    </div>
                    
                    <div>
                      <div className="flex items-center text-muted-foreground mb-1">
                        <TrendingUp className="h-4 w-4 mr-1" />
                        <span className="text-xs">Annual Return</span>
                      </div>
                      <p className="font-semibold text-success">{holding.annual_return}%</p>
                    </div>
                  </div>

                  <div className="bg-secondary/50 rounded-lg p-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-muted-foreground">Current Value</span>
                      <span className="font-semibold text-foreground">${holding.current_value.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Invested</span>
                      <span className="text-sm text-muted-foreground">${holding.total_investment.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-border">
                    <div className="flex items-center text-xs text-muted-foreground">
                      <DollarSign className="h-3 w-3 mr-1" />
                      <span>P&L: </span>
                      <span className={`ml-1 font-medium ${
                        holding.current_value - holding.total_investment >= 0 ? 'text-success' : 'text-destructive'
                      }`}>
                        {holding.current_value - holding.total_investment >= 0 ? '+' : ''}
                        ${(holding.current_value - holding.total_investment).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground">
                      {holding.change_24h >= 0 ? (
                        <ArrowUpRight className="h-3 w-3 mr-1 text-success" />
                      ) : (
                        <ArrowDownRight className="h-3 w-3 mr-1 text-destructive" />
                      )}
                      <span>24h</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredHoldings.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Building className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No holdings found</h3>
              <p className="text-muted-foreground">
                {searchTerm || propertyTypeFilter !== 'all' 
                  ? 'Try adjusting your filters to see more results.'
                  : 'Start investing in tokenized real estate to see your holdings here.'
                }
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}