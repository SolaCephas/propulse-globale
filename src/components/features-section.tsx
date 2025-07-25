import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Shield, 
  Zap, 
  Globe, 
  PieChart, 
  Lock, 
  TrendingUp,
  Users,
  MapPin,
  Smartphone
} from 'lucide-react';

const features = [
  {
    icon: Shield,
    title: 'Blockchain Security',
    description: 'All transactions secured by Ethereum smart contracts with immutable ownership records.',
    color: 'text-primary'
  },
  {
    icon: Zap,
    title: 'Instant Liquidity',
    description: 'Trade property tokens 24/7 on secondary markets with near-instant settlement.',
    color: 'text-accent'
  },
  {
    icon: Globe,
    title: 'Global Access',
    description: 'Invest in premium real estate worldwide from anywhere with just an internet connection.',
    color: 'text-success'
  },
  {
    icon: PieChart,
    title: 'Fractional Ownership',
    description: 'Start investing with as little as $100 and build a diversified portfolio gradually.',
    color: 'text-warning'
  },
  {
    icon: Lock,
    title: 'Regulatory Compliance',
    description: 'Fully compliant with securities regulations and KYC/AML requirements.',
    color: 'text-primary'
  },
  {
    icon: TrendingUp,
    title: 'Real-time Analytics',
    description: 'Track performance, yields, and market trends with comprehensive dashboard analytics.',
    color: 'text-accent'
  },
  {
    icon: Users,
    title: 'Community Governance',
    description: 'Token holders participate in property management decisions through DAO voting.',
    color: 'text-success'
  },
  {
    icon: MapPin,
    title: 'Geospatial Intelligence',
    description: 'Transparent property verification with integrated GIS mapping and location data.',
    color: 'text-warning'
  },
  {
    icon: Smartphone,
    title: 'Mobile-First Design',
    description: 'Manage your portfolio on-the-go with our responsive mobile interface.',
    color: 'text-primary'
  }
];

export function FeaturesSection() {
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4 lg:px-6">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 px-4 py-2 bg-secondary/50 border-primary/30">
            <Zap className="h-4 w-4 mr-2" />
            Platform Features
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-foreground">
            Why Choose RealToken?
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Our blockchain-powered platform combines cutting-edge technology with traditional 
            real estate expertise to deliver unprecedented investment opportunities.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <Card 
                key={index} 
                className="group border border-border bg-card hover:shadow-card transition-all duration-300 hover:scale-105"
              >
                <CardHeader className="text-center pb-4">
                  <div className="mx-auto mb-4 w-16 h-16 bg-gradient-secondary rounded-xl flex items-center justify-center group-hover:bg-gradient-primary transition-all duration-300">
                    <IconComponent className={`h-8 w-8 ${feature.color} group-hover:text-primary-foreground transition-colors`} />
                  </div>
                  <CardTitle className="text-xl text-foreground group-hover:text-primary transition-colors">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <div className="bg-gradient-secondary rounded-2xl p-8 border border-border">
            <h3 className="text-2xl font-bold mb-4 text-foreground">
              Ready to Start Investing?
            </h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Join thousands of investors who are already building wealth through 
              tokenized real estate on our platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="px-8 py-3 bg-gradient-primary text-primary-foreground rounded-lg font-semibold hover:shadow-glow hover:scale-105 transition-all duration-300">
                Get Started Today
              </button>
              <button className="px-8 py-3 border border-border text-foreground rounded-lg font-semibold hover:bg-secondary/50 transition-all duration-300">
                Schedule Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}