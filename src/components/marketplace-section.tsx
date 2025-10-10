import React, { useEffect, useState } from 'react';
import { PropertyCard } from './property-card';
import { ListedPropertyCard } from './listed-property-card';
import { CompactPropertyCard } from './compact-property-card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Search, Filter, SlidersHorizontal, TrendingUp, Loader2, Lock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import property1 from '@/assets/property-1.jpg';
import property2 from '@/assets/property-2.jpg';
import property3 from '@/assets/property-3.jpg';

interface PropertyData {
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
  status: 'active' | 'sold' | 'upcoming' | 'listed';
  description?: string;
  estimatedValue?: number;
  completionPercentage?: number;
  externalListingUrl?: string;
  externalListingPlatform?: string;
  listedSince?: string;
  interestCount?: number;
}

const defaultImages = [property1, property2, property3];

export function MarketplaceSection() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [properties, setProperties] = useState<PropertyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalProperties, setTotalProperties] = useState(0);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [viewMode, setViewMode] = useState<'compact' | 'full'>('compact');
  const pageSize = 4; // Show only 4 properties at once

  const fetchProperties = async (page = 1) => {
    try {
      setLoading(true);
      const offset = (page - 1) * pageSize;
      
      console.log('Fetching properties from Supabase...');
      
      // First, try to fetch properties without joins to isolate the issue
      const { data: propertiesData, error, count } = await supabase
        .from('properties')
        .select('*', { count: 'exact' })
        .in('status', ['verified', 'tokenized', 'listed'])
        .range(offset, offset + pageSize - 1)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching properties:', error);
        console.error('Error details:', error.message, error.details, error.hint);
        return;
      }

      console.log('Properties fetched successfully:', propertiesData?.length || 0);

      // Now fetch tokens separately for each property
      let tokensData: any[] = [];
      if (propertiesData && propertiesData.length > 0) {
        const propertyIds = propertiesData.map(p => p.id);
        const { data: tokens, error: tokensError } = await supabase
          .from('property_tokens')
          .select('*')
          .in('property_id', propertyIds);
        
        if (tokensError) {
          console.error('Error fetching tokens:', tokensError);
        } else {
          tokensData = tokens || [];
          console.log('Tokens fetched successfully:', tokensData.length);
        }
      }

      const transformedProperties: PropertyData[] = propertiesData?.map((property, index) => {
        // Find the token for this property
        const token = tokensData.find(t => t.property_id === property.id);
        
        // Determine status based on property status and token availability
        let status: 'active' | 'sold' | 'upcoming' | 'listed' = 'upcoming';
        if (property.status === 'listed') {
          status = 'listed';
        } else if (token && token.available_supply > 0) {
          status = 'active';
        } else if (token) {
          status = 'sold';
        }
        
        return {
          id: property.id,
          title: property.title,
          location: `${property.city}, ${property.country}`,
          image: property.images?.[0] || defaultImages[index % defaultImages.length],
          tokenPrice: token?.price_per_token || 1000,
          totalTokens: token?.total_supply || 1000,
          availableTokens: token?.available_supply || 0,
          annualReturn: Math.random() * 5 + 6, // Random 6-11% return
          propertyValue: property.validated_value || property.estimated_value || 1000000,
          propertyType: property.property_type,
          status,
          description: property.description,
          estimatedValue: property.estimated_value,
          completionPercentage: property.completion_percentage || 0,
          externalListingUrl: property.external_listing_url,
          externalListingPlatform: property.external_listing_platform,
          listedSince: property.listed_since,
          interestCount: property.pre_tokenization_interest_count || 0,
        } as PropertyData;
      }) || [];

      setProperties(transformedProperties);
      setTotalProperties(count || 0);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
    fetchProperties(currentPage);
  }, [currentPage]);

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setIsAuthenticated(!!user);
  };

  const filteredProperties = properties.filter(property => {
    const matchesSearch = property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         property.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = selectedFilter === 'all' || 
                         property.propertyType.toLowerCase() === selectedFilter ||
                         property.status === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  const handleLoadMore = () => {
    if (currentPage * pageSize < totalProperties) {
      setCurrentPage(prev => prev + 1);
    }
  };

  return (
    <section id="marketplace" className="py-20 bg-background">
      <div className="container mx-auto px-4 lg:px-6">
        {/* Section Header */}
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-4 px-4 py-2 bg-secondary/50 border-primary/30">
            <TrendingUp className="h-4 w-4 mr-2" />
            Investment Marketplace
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            Tokenized Properties
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover high-yield real estate investments through blockchain tokenization. 
            Start with as little as $100.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-8">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search properties..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* View Mode Toggle */}
              <div className="flex gap-2">
                <Button
                  variant={viewMode === 'compact' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('compact')}
                >
                  Compact View
                </Button>
                <Button
                  variant={viewMode === 'full' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('full')}
                  disabled={!isAuthenticated}
                >
                  {!isAuthenticated && <Lock className="h-4 w-4 mr-2" />}
                  Full View
                </Button>
              </div>
            </div>

            {/* Filters */}
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={selectedFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedFilter('all')}
              >
                All Properties
              </Button>
              <Button
                variant={selectedFilter === 'residential' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedFilter('residential')}
              >
                Residential
              </Button>
              <Button
                variant={selectedFilter === 'commercial' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedFilter('commercial')}
              >
                Commercial
              </Button>
              <Button
                variant={selectedFilter === 'active' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedFilter('active')}
              >
                Available
              </Button>
              <Button
                variant={selectedFilter === 'listed' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedFilter('listed')}
              >
                Listed (Pre-Token)
              </Button>
              <Button variant="outline" size="sm">
                <SlidersHorizontal className="h-4 w-4 mr-1" />
                More Filters
              </Button>
            </div>
          </div>
        </div>

        {/* Market Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-card border border-border rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-foreground">24</div>
            <div className="text-sm text-muted-foreground">Active Properties</div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-primary">$847M</div>
            <div className="text-sm text-muted-foreground">Total Value Locked</div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-success">9.2%</div>
            <div className="text-sm text-muted-foreground">Avg. Annual Return</div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-accent">12,847</div>
            <div className="text-sm text-muted-foreground">Active Investors</div>
          </div>
        </div>

        {/* Properties Display */}
        {loading && currentPage === 1 ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Loading properties...</span>
          </div>
        ) : (
          <div className={viewMode === 'compact' ? "space-y-4 mb-12" : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 justify-items-center"}>
            {filteredProperties.map((property) => (
              viewMode === 'compact' ? (
                <CompactPropertyCard
                  key={property.id}
                  id={property.id}
                  title={property.title}
                  location={property.location}
                  image={property.image}
                  tokenPrice={property.tokenPrice}
                  availableTokens={property.availableTokens}
                  annualReturn={property.annualReturn}
                  propertyValue={property.propertyValue}
                  status={property.status === 'active' ? 'active' : property.status === 'sold' ? 'sold' : 'upcoming'}
                />
              ) : property.status === 'listed' ? (
                <ListedPropertyCard
                  key={property.id}
                  id={property.id}
                  title={property.title}
                  location={property.location}
                  description={property.description}
                  image={property.image}
                  estimatedValue={property.estimatedValue}
                  completionPercentage={property.completionPercentage || 0}
                  externalListingUrl={property.externalListingUrl}
                  externalListingPlatform={property.externalListingPlatform}
                  listedSince={property.listedSince || new Date().toISOString()}
                  interestCount={property.interestCount || 0}
                  propertyType={property.propertyType}
                />
              ) : (
                <PropertyCard
                  key={property.id}
                  id={property.id}
                  title={property.title}
                  location={property.location}
                  image={property.image}
                  tokenPrice={property.tokenPrice}
                  totalTokens={property.totalTokens}
                  availableTokens={property.availableTokens}
                  annualReturn={property.annualReturn}
                  propertyValue={property.propertyValue}
                  propertyType={property.propertyType}
                  status={property.status === 'active' ? 'active' : property.status === 'sold' ? 'sold' : 'upcoming'}
                />
              )
            ))}
            {filteredProperties.length === 0 && !loading && (
              <div className="col-span-full text-center py-12">
                <p className="text-muted-foreground">No properties found matching your criteria.</p>
              </div>
            )}
          </div>
        )}

        {/* Load More */}
        <div className="text-center">
          {currentPage * pageSize < totalProperties ? (
            <Button 
              variant="outline" 
              size="lg" 
              onClick={handleLoadMore}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Loading...
                </>
              ) : (
                `Load More Properties (${totalProperties - currentPage * pageSize} remaining)`
              )}
            </Button>
          ) : (
            totalProperties > 0 && (
              <p className="text-muted-foreground">
                Showing all {totalProperties} properties
              </p>
            )
          )}
        </div>
      </div>
    </section>
  );
}