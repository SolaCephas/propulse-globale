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
    title: 'Institutional Development',
    description: 'Direct development and third-party project partnerships with institutional-grade due diligence and risk assessment.',
    color: 'text-primary'
  },
  {
    icon: Zap,
    title: 'Multi-Funding Structure',
    description: 'Hybrid financing through traditional VC, Islamic finance principles, and blockchain token sales.',
    color: 'text-accent'
  },
  {
    icon: Globe,
    title: 'Global REIT Operations',
    description: 'Worldwide real estate investment trust management with cross-border infrastructure development.',
    color: 'text-success'
  },
  {
    icon: PieChart,
    title: 'Asset Fractionalization',
    description: 'Advanced tokenization enabling fractional ownership of large-scale infrastructure and development projects.',
    color: 'text-warning'
  },
  {
    icon: Lock,
    title: 'REAM Blockchain',
    description: 'Built on REAM protocol ensuring secure, transparent, and compliant real estate transactions.',
    color: 'text-primary'
  },
  {
    icon: TrendingUp,
    title: 'Pre-Certified Projects',
    description: 'Rigorous pre-certification and risk assessment process for all development opportunities.',
    color: 'text-accent'
  },
  {
    icon: Users,
    title: 'Instant Global Access',
    description: 'Worldwide investors can participate instantly in vetted infrastructure and real estate developments.',
    color: 'text-success'
  },
  {
    icon: MapPin,
    title: 'Infrastructure Focus',
    description: 'Specialized in large-scale infrastructure development alongside traditional real estate projects.',
    color: 'text-warning'
  },
  {
    icon: Smartphone,
    title: 'Exchange Platform',
    description: 'Blockchain exchange functionality for seamless trading of real estate and infrastructure tokens.',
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
            <Globe className="h-4 w-4 mr-2" />
            Development Capabilities
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-foreground">
            Hybrid Development Platform
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Combining multinational developer expertise, global REIT operations, and blockchain exchange 
            technology to revolutionize real estate and infrastructure development worldwide.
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
              Partner in Global Development
            </h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Join institutional investors and developers in creating the future of 
              real estate and infrastructure through our hybrid development platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="px-8 py-3 bg-gradient-primary text-primary-foreground rounded-lg font-semibold hover:shadow-glow hover:scale-105 transition-all duration-300">
                Explore Opportunities
              </button>
              <button className="px-8 py-3 border border-border text-foreground rounded-lg font-semibold hover:bg-secondary/50 transition-all duration-300">
                Become a Partner
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}