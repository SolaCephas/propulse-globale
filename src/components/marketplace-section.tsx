import React from 'react';
import { PropertyCard } from './property-card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Search, Filter, SlidersHorizontal, TrendingUp } from 'lucide-react';
import property1 from '@/assets/property-1.jpg';
import property2 from '@/assets/property-2.jpg';
import property3 from '@/assets/property-3.jpg';

const properties = [
  {
    id: '1',
    title: 'Marina Bay Residences',
    location: 'Singapore, Singapore',
    image: property1,
    tokenPrice: 1000,
    totalTokens: 5000,
    availableTokens: 1200,
    annualReturn: 8.5,
    propertyValue: 5000000,
    propertyType: 'Residential',
    status: 'active' as const
  },
  {
    id: '2',
    title: 'Tech Hub Office Complex',
    location: 'Stockholm, Sweden',
    image: property2,
    tokenPrice: 2500,
    totalTokens: 8000,
    availableTokens: 3400,
    annualReturn: 12.3,
    propertyValue: 20000000,
    propertyType: 'Commercial',
    status: 'active' as const
  },
  {
    id: '3',
    title: 'Luxury Villa Estate',
    location: 'Malmö, Sweden',
    image: property3,
    tokenPrice: 5000,
    totalTokens: 2000,
    availableTokens: 0,
    annualReturn: 6.8,
    propertyValue: 10000000,
    propertyType: 'Luxury',
    status: 'sold' as const
  }
];

export function MarketplaceSection() {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedFilter, setSelectedFilter] = React.useState('all');

  const filteredProperties = properties.filter(property => {
    const matchesSearch = property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         property.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = selectedFilter === 'all' || 
                         property.propertyType.toLowerCase() === selectedFilter ||
                         property.status === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <section className="py-20 bg-background">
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

        {/* Properties Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {filteredProperties.map((property) => (
            <PropertyCard
              key={property.id}
              {...property}
            />
          ))}
        </div>

        {/* Load More */}
        <div className="text-center">
          <Button variant="outline" size="lg">
            Load More Properties
          </Button>
        </div>
      </div>
    </section>
  );
}