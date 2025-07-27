import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  BarChart3, 
  Wallet,
  AlertCircle,
  Plus,
  Eye
} from 'lucide-react';

export function TraderDashboard() {
  const portfolio = [
    {
      id: '1',
      name: 'Downtown Condo Complex',
      location: 'New York, NY',
      tokens: 150,
      totalSupply: 1000,
      currentValue: 45000,
      change: 12.5,
      yield: 8.2
    },
    {
      id: '2',
      name: 'Commercial Office Building',
      location: 'London, UK',
      tokens: 75,
      totalSupply: 500,
      currentValue: 128000,
      change: -3.2,
      yield: 6.8
    }
  ];

  const stats = {
    portfolioValue: 285000,
    totalReturn: 18.7,
    activeInvestments: 8,
    avgYield: 7.2
  };

  const watchlist = [
    { name: 'Beachfront Resort', location: 'Miami, FL', price: 850, change: 5.2 },
    { name: 'Tech Hub Office', location: 'Austin, TX', price: 1200, change: -1.8 },
    { name: 'Historic Building', location: 'Paris, FR', price: 2100, change: 8.9 }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Trading Dashboard</h1>
          <p className="text-muted-foreground">Monitor and manage your real estate investments</p>
        </div>
        <Button className="bg-gradient-primary">
          <Plus className="h-4 w-4 mr-2" />
          Explore Marketplace
        </Button>
      </div>

      {/* Portfolio Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-gradient-primary rounded-lg">
                <DollarSign className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Portfolio Value</p>
                <p className="text-2xl font-bold">${stats.portfolioValue.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-success rounded-lg">
                <TrendingUp className="h-6 w-6 text-success-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Return</p>
                <p className="text-2xl font-bold">+{stats.totalReturn}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-gradient-accent rounded-lg">
                <BarChart3 className="h-6 w-6 text-accent-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Investments</p>
                <p className="text-2xl font-bold">{stats.activeInvestments}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-warning rounded-lg">
                <Wallet className="h-6 w-6 text-warning-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Yield</p>
                <p className="text-2xl font-bold">{stats.avgYield}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Portfolio Holdings */}
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Holdings</CardTitle>
          <CardDescription>Your current real estate token investments</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {portfolio.map((holding) => (
              <div key={holding.id} className="p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{holding.name}</h3>
                    <p className="text-sm text-muted-foreground">{holding.location}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold">${holding.currentValue.toLocaleString()}</p>
                    <div className="flex items-center space-x-1">
                      {holding.change > 0 ? (
                        <TrendingUp className="h-4 w-4 text-success" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-destructive" />
                      )}
                      <span className={`text-sm ${holding.change > 0 ? 'text-success' : 'text-destructive'}`}>
                        {holding.change > 0 ? '+' : ''}{holding.change}%
                      </span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 mb-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Tokens Owned</p>
                    <p className="font-semibold">{holding.tokens}/{holding.totalSupply}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Ownership</p>
                    <p className="font-semibold">{((holding.tokens / holding.totalSupply) * 100).toFixed(1)}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Current Yield</p>
                    <p className="font-semibold">{holding.yield}%</p>
                  </div>
                </div>
                <Progress value={(holding.tokens / holding.totalSupply) * 100} className="h-2 mb-3" />
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-1" />
                    View Details
                  </Button>
                  <Button variant="outline" size="sm">
                    Trade
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Market Watchlist & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Market Watchlist</CardTitle>
            <CardDescription>Properties you're monitoring</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {watchlist.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 border border-border rounded">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">{item.location}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">${item.price}</p>
                    <div className="flex items-center space-x-1">
                      {item.change > 0 ? (
                        <TrendingUp className="h-3 w-3 text-success" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-destructive" />
                      )}
                      <span className={`text-xs ${item.change > 0 ? 'text-success' : 'text-destructive'}`}>
                        {item.change > 0 ? '+' : ''}{item.change}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Market Alerts</CardTitle>
            <CardDescription>Important market updates and notifications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start space-x-3 p-3 border border-border rounded">
                <AlertCircle className="h-5 w-5 text-warning mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Price Alert Triggered</p>
                  <p className="text-xs text-muted-foreground">Beachfront Resort reached your target price of $850</p>
                  <p className="text-xs text-muted-foreground">2 hours ago</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-3 border border-border rounded">
                <TrendingUp className="h-5 w-5 text-success mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Market Update</p>
                  <p className="text-xs text-muted-foreground">Commercial real estate tokens up 3.2% this week</p>
                  <p className="text-xs text-muted-foreground">1 day ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}