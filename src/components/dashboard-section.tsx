import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { 
  TrendingUp, 
  DollarSign, 
  Building, 
  PieChart, 
  ArrowUpRight, 
  ArrowDownRight,
  Wallet,
  Users,
  Globe
} from 'lucide-react';

interface PortfolioItem {
  id: string;
  property: string;
  tokens: number;
  value: number;
  return: number;
  change24h: number;
}

const portfolioData: PortfolioItem[] = [
  {
    id: '1',
    property: 'Marina Bay Residences',
    tokens: 50,
    value: 52500,
    return: 8.5,
    change24h: 2.3
  },
  {
    id: '2',
    property: 'Tech Hub Office Complex',
    tokens: 20,
    value: 51000,
    return: 12.3,
    change24h: -1.2
  },
  {
    id: '3',
    property: 'Downtown Retail Center',
    tokens: 75,
    value: 78750,
    return: 6.8,
    change24h: 4.1
  }
];

export function DashboardSection() {
  const navigate = useNavigate();
  const totalValue = portfolioData.reduce((sum, item) => sum + item.value, 0);
  const totalTokens = portfolioData.reduce((sum, item) => sum + item.tokens, 0);
  const avgReturn = portfolioData.reduce((sum, item) => sum + item.return, 0) / portfolioData.length;
  const totalChange24h = portfolioData.reduce((sum, item) => sum + (item.value * item.change24h / 100), 0);

  return (
    <section className="py-20 bg-secondary/20">
      <div className="container mx-auto px-4 lg:px-6">
        {/* Section Header */}
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-4 px-4 py-2 bg-background/50 border-primary/30">
            <PieChart className="h-4 w-4 mr-2" />
            Portfolio Dashboard
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            Your Investment Overview
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Track your tokenized real estate portfolio performance in real-time with 
            blockchain transparency.
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Portfolio Value */}
          <Card className="bg-gradient-primary text-primary-foreground border-0 shadow-glow">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-lg">
                <span>Portfolio Value</span>
                <DollarSign className="h-5 w-5" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-3xl font-bold">${totalValue.toLocaleString()}</div>
                <div className="flex items-center text-primary-foreground/80">
                  {totalChange24h >= 0 ? (
                    <ArrowUpRight className="h-4 w-4 mr-1" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 mr-1" />
                  )}
                  <span className="text-sm">
                    ${Math.abs(totalChange24h).toFixed(2)} (24h)
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Total Tokens */}
          <Card className="border border-border bg-card hover:shadow-card transition-all duration-300">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-lg">
                <span>Total Tokens</span>
                <Building className="h-5 w-5 text-primary" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-foreground">{totalTokens}</div>
                <div className="text-sm text-muted-foreground">
                  Across {portfolioData.length} properties
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Average Return */}
          <Card className="border border-border bg-card hover:shadow-card transition-all duration-300">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-lg">
                <span>Avg. Return</span>
                <TrendingUp className="h-5 w-5 text-success" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-success">{avgReturn.toFixed(1)}%</div>
                <div className="text-sm text-muted-foreground">
                  Annual yield
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Properties Count */}
          <Card className="border border-border bg-card hover:shadow-card transition-all duration-300">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-lg">
                <span>Properties</span>
                <Globe className="h-5 w-5 text-accent" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-foreground">{portfolioData.length}</div>
                <div className="text-sm text-muted-foreground">
                  Diversified holdings
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Three Column Layout: Portfolio Holdings | Wallet Transactions | Market Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Portfolio Holdings */}
          <Card className="border border-border bg-card">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Portfolio Holdings</span>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => navigate('/portfolio')}
                >
                  View All
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {portfolioData.map((item) => (
                  <div 
                    key={item.id} 
                    className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/property/${item.id}`)}
                  >
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground hover:text-primary transition-colors">{item.property}</h4>
                      <p className="text-sm text-muted-foreground">{item.tokens} tokens</p>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-foreground">${item.value.toLocaleString()}</div>
                      <div className={`text-sm flex items-center ${
                        item.change24h >= 0 ? 'text-success' : 'text-destructive'
                      }`}>
                        {item.change24h >= 0 ? (
                          <ArrowUpRight className="h-3 w-3 mr-1" />
                        ) : (
                          <ArrowDownRight className="h-3 w-3 mr-1" />
                        )}
                        {Math.abs(item.change24h).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Wallet Transactions */}
          <Card className="border border-border bg-card">
            <CardHeader>
              <CardTitle>Wallet Transactions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Button variant="default" size="sm" className="flex items-center">
                  <Wallet className="h-4 w-4 mr-2" />
                  Send P2P
                </Button>
                <Button variant="outline" size="sm" className="flex items-center">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Trade
                </Button>
                <Button variant="outline" size="sm" className="flex items-center">
                  <DollarSign className="h-4 w-4 mr-2" />
                  Deposit
                </Button>
                <Button variant="outline" size="sm" className="flex items-center">
                  <ArrowUpRight className="h-4 w-4 mr-2" />
                  Withdraw
                </Button>
              </div>
              
              <div className="border-t pt-4">
                <h4 className="font-medium mb-3">Recent Transactions</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center">
                      <div className="w-2 h-2 bg-success rounded-full mr-2"></div>
                      <span>Token Purchase</span>
                    </div>
                    <span className="text-success">+50 REAM</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mr-2"></div>
                      <span>P2P Transfer</span>
                    </div>
                    <span className="text-muted-foreground">-25 REAM</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center">
                      <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                      <span>Staking Reward</span>
                    </div>
                    <span className="text-success">+2.5 REAM</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Market Insights */}
          <Card className="border border-border bg-card">
            <CardHeader>
              <CardTitle>Market Insights</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Market Cap</span>
                  <span className="font-semibold text-foreground">$2.4B</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">24h Volume</span>
                  <span className="font-semibold text-foreground">$147M</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Active Investors</span>
                  <span className="font-semibold text-foreground">12,847</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Avg. Yield</span>
                  <span className="font-semibold text-success">9.2%</span>
                </div>
              </div>
              
              <div className="border-t pt-4">
                <h4 className="font-medium mb-3">Trending Properties</h4>
                <div className="space-y-2">
                  <div className="text-sm">
                    <div className="flex justify-between">
                      <span>Singapore Marina</span>
                      <span className="text-success">+12.3%</span>
                    </div>
                  </div>
                  <div className="text-sm">
                    <div className="flex justify-between">
                      <span>Tokyo Tower District</span>
                      <span className="text-success">+8.7%</span>
                    </div>
                  </div>
                  <div className="text-sm">
                    <div className="flex justify-between">
                      <span>London Financial</span>
                      <span className="text-success">+6.2%</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}