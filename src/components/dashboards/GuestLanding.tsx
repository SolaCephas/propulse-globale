import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  MapPin, 
  Building2, 
  DollarSign, 
  TrendingUp,
  Eye,
  Filter,
  Star
} from 'lucide-react';

export function GuestLanding() {
  const featuredProperties = [
    {
      id: '1',
      name: 'Modern Downtown Loft',
      location: 'New York, NY',
      type: 'Residential',
      price: 850,
      totalTokens: 1000,
      availableTokens: 245,
      yield: 7.2,
      image: '/src/assets/property-1.jpg',
      rating: 4.8
    },
    {
      id: '2',
      name: 'Tech Campus Office',
      location: 'San Francisco, CA',
      type: 'Commercial',
      price: 1200,
      totalTokens: 500,
      availableTokens: 89,
      yield: 8.5,
      image: '/src/assets/property-2.jpg',
      rating: 4.6
    },
    {
      id: '3',
      name: 'Luxury Beachfront Resort',
      location: 'Miami, FL',
      type: 'Hospitality',
      price: 2100,
      totalTokens: 2000,
      availableTokens: 567,
      yield: 9.1,
      image: '/src/assets/property-3.jpg',
      rating: 4.9
    }
  ];

  const marketStats = {
    totalProperties: 2847,
    totalValue: '1.2B',
    avgYield: 7.8,
    activeTraders: 15432
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="relative h-96 bg-gradient-hero rounded-2xl overflow-hidden">
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative z-10 h-full flex items-center justify-center text-center px-6">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Welcome to REAM
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-8">
              Discover and invest in tokenized real estate assets from around the world
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-gradient-primary text-lg px-8">
                Start Exploring
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8 border-white text-white hover:bg-white hover:text-foreground">
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Market Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6 text-center">
            <Building2 className="h-8 w-8 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">{marketStats.totalProperties}</p>
            <p className="text-sm text-muted-foreground">Properties Listed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <DollarSign className="h-8 w-8 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">${marketStats.totalValue}</p>
            <p className="text-sm text-muted-foreground">Total Asset Value</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <TrendingUp className="h-8 w-8 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">{marketStats.avgYield}%</p>
            <p className="text-sm text-muted-foreground">Average Yield</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <Star className="h-8 w-8 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">{marketStats.activeTraders.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">Active Investors</p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filter */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search properties by location, type, or name..." 
                className="pl-10"
              />
            </div>
            <Button variant="outline" className="flex items-center space-x-2">
              <Filter className="h-4 w-4" />
              <span>Filters</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Featured Properties */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Featured Properties</h2>
          <Button variant="outline">View All Properties</Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProperties.map((property) => (
            <Card key={property.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-video bg-muted relative">
                <img 
                  src={property.image} 
                  alt={property.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4">
                  <Badge>{property.type}</Badge>
                </div>
                <div className="absolute top-4 right-4 bg-black/50 rounded-full px-2 py-1">
                  <div className="flex items-center space-x-1 text-white text-sm">
                    <Star className="h-3 w-3 fill-current" />
                    <span>{property.rating}</span>
                  </div>
                </div>
              </div>
              <CardContent className="p-6">
                <div className="mb-4">
                  <h3 className="font-semibold text-lg mb-1">{property.name}</h3>
                  <div className="flex items-center text-muted-foreground text-sm">
                    <MapPin className="h-3 w-3 mr-1" />
                    {property.location}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Token Price</span>
                    <span className="font-semibold">${property.price}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Available Tokens</span>
                    <span className="font-semibold">{property.availableTokens}/{property.totalTokens}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Est. Annual Yield</span>
                    <span className="font-semibold text-success">{property.yield}%</span>
                  </div>
                </div>

                <div className="mt-6 flex space-x-2">
                  <Button variant="outline" className="flex-1">
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Button>
                  <Button className="flex-1 bg-gradient-primary" disabled>
                    Sign In to Invest
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* How It Works */}
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">How REAM Works</CardTitle>
          <CardDescription>
            Democratizing real estate investment through blockchain technology
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <Building2 className="h-8 w-8 text-primary-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Discover Properties</h3>
              <p className="text-muted-foreground">
                Browse our curated selection of tokenized real estate assets from around the world
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-accent rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="h-8 w-8 text-accent-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Buy Tokens</h3>
              <p className="text-muted-foreground">
                Purchase fractional ownership tokens representing shares in real estate properties
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-secondary-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Earn Returns</h3>
              <p className="text-muted-foreground">
                Receive rental income and benefit from property appreciation automatically
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}