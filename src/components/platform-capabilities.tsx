import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Building2, 
  Coins, 
  Shield, 
  Globe, 
  TrendingUp, 
  Users, 
  Zap, 
  FileText, 
  ArrowRight,
  CheckCircle,
  Clock,
  Star
} from "lucide-react";

interface Capability {
  id: string;
  title: string;
  description: string;
  status: "live" | "beta" | "development" | "planned";
  icon: React.ElementType;
  features: string[];
  target: "investors" | "owners" | "professionals" | "all";
}

const capabilities: Capability[] = [
  {
    id: "tokenization",
    title: "REAM Tokenization Protocol",
    description: "Complete property tokenization workflow with legal validation",
    status: "live",
    icon: Building2,
    features: [
      "7-stage validation process",
      "Professional panel reviews",
      "Smart contract execution",
      "Legal compliance automation"
    ],
    target: "owners"
  },
  {
    id: "marketplace",
    title: "Tokenized Asset Marketplace",
    description: "Trade fractionalized real estate tokens globally",
    status: "live",
    icon: Globe,
    features: [
      "Global property access",
      "Fractional ownership",
      "24/7 trading",
      "Liquidity pools"
    ],
    target: "investors"
  },
  {
    id: "wallet",
    title: "Multi-Asset Wallet System",
    description: "Secure wallet with P2P transfers and DeFi integration",
    status: "live",
    icon: Coins,
    features: [
      "RT token management",
      "P2P transfers",
      "DEX integration",
      "Staking rewards"
    ],
    target: "all"
  },
  {
    id: "ereit",
    title: "E-REIT Management",
    description: "Electronic Real Estate Investment Trust platform",
    status: "live",
    icon: TrendingUp,
    features: [
      "REIT portfolio management",
      "Dividend distribution",
      "Regulatory compliance",
      "Automated reporting"
    ],
    target: "investors"
  },
  {
    id: "validation",
    title: "Professional Validation Network",
    description: "Certified lawyers, architects, and valuers for asset verification",
    status: "beta",
    icon: Shield,
    features: [
      "Licensed professionals",
      "Insurance validation",
      "Report automation",
      "Quality assurance"
    ],
    target: "professionals"
  },
  {
    id: "analytics",
    title: "Real Estate Analytics Engine",
    description: "AI-powered market insights and performance tracking",
    status: "development",
    icon: TrendingUp,
    features: [
      "Market trend analysis",
      "Performance prediction",
      "Risk assessment",
      "Portfolio optimization"
    ],
    target: "all"
  },
  {
    id: "social",
    title: "Social Investment Platform",
    description: "Community-driven investment with social features",
    status: "planned",
    icon: Users,
    features: [
      "Investment groups",
      "Social trading",
      "Expert insights",
      "Community governance"
    ],
    target: "investors"
  },
  {
    id: "defi",
    title: "DeFi Lending Protocol",
    description: "Use tokenized properties as collateral for loans",
    status: "development",
    icon: Zap,
    features: [
      "Property-backed loans",
      "Yield farming",
      "Liquidity mining",
      "Cross-chain bridges"
    ],
    target: "investors"
  },
  {
    id: "legal",
    title: "Legal Document Automation",
    description: "Smart contracts for automated legal processes",
    status: "beta",
    icon: FileText,
    features: [
      "Contract templates",
      "Digital signatures",
      "Compliance tracking",
      "Audit trails"
    ],
    target: "professionals"
  },
  {
    id: "facility",
    title: "Facility Management (FM)",
    description: "Comprehensive property and facility management system",
    status: "development",
    icon: Building2,
    features: [
      "Maintenance scheduling",
      "Tenant management",
      "Work order tracking",
      "Asset lifecycle management"
    ],
    target: "owners"
  },
  {
    id: "landbanking",
    title: "Land Banking Solutions",
    description: "Strategic land acquisition and development platform",
    status: "planned",
    icon: Globe,
    features: [
      "Development opportunities",
      "Market analysis",
      "Investment tracking",
      "Zoning compliance"
    ],
    target: "investors"
  },
  {
    id: "rentalcrm",
    title: "Rental CRM Platform",
    description: "Complete customer relationship management for rental properties",
    status: "development",
    icon: Users,
    features: [
      "Tenant relationship management",
      "Lease tracking",
      "Payment automation",
      "Communication tools"
    ],
    target: "owners"
  }
];

export function PlatformCapabilities() {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "live": return "bg-success text-success-foreground";
      case "beta": return "bg-warning text-warning-foreground";
      case "development": return "bg-primary text-primary-foreground";
      case "planned": return "bg-muted text-muted-foreground";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "live": return CheckCircle;
      case "beta": return Star;
      case "development": return Clock;
      case "planned": return Clock;
      default: return Clock;
    }
  };

  const liveCapabilities = capabilities.filter(cap => cap.status === "live");
  const upcomingCapabilities = capabilities.filter(cap => cap.status !== "live");

  return (
    <section className="py-20 bg-gradient-secondary">
      <div className="container mx-auto px-4 lg:px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 px-4 py-2 bg-background/50 border-primary/30">
            <Zap className="h-4 w-4 mr-2" />
            Platform Capabilities
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            Comprehensive Real Estate Technology Suite
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            From tokenization to trading, our platform provides end-to-end solutions 
            for the future of real estate investment and management.
          </p>
        </div>

        {/* Live Capabilities */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold mb-8 text-foreground">Live Products</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {liveCapabilities.map((capability) => {
              const IconComponent = capability.icon;
              const StatusIcon = getStatusIcon(capability.status);
              
              return (
                <Card key={capability.id} className="border border-border bg-card hover:shadow-card transition-all duration-300 group">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="bg-primary/10 p-3 rounded-lg">
                        <IconComponent className="h-6 w-6 text-primary" />
                      </div>
                      <Badge className={`${getStatusColor(capability.status)} flex items-center`}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {capability.status.toUpperCase()}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg group-hover:text-primary transition-colors">
                      {capability.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-muted-foreground text-sm">
                      {capability.description}
                    </p>
                    <div className="space-y-2">
                      {capability.features.map((feature, index) => (
                        <div key={index} className="flex items-center text-sm">
                          <CheckCircle className="h-3 w-3 text-success mr-2 flex-shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                    <Button variant="outline" size="sm" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      Explore
                      <ArrowRight className="h-3 w-3 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Upcoming Capabilities - 4 columns x 2 rows */}
        <div>
          <h3 className="text-2xl font-bold mb-8 text-foreground">Upcoming Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {upcomingCapabilities.map((capability) => {
              const IconComponent = capability.icon;
              const StatusIcon = getStatusIcon(capability.status);
              
              return (
                <Card key={capability.id} className="border border-border bg-card/50 hover:bg-card hover:shadow-card transition-all duration-300 group">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <IconComponent className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <Badge className={`${getStatusColor(capability.status)} flex items-center`}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {capability.status.toUpperCase()}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg text-muted-foreground group-hover:text-foreground transition-colors">
                      {capability.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-muted-foreground text-sm">
                      {capability.description}
                    </p>
                    <div className="space-y-2">
                      {capability.features.map((feature, index) => (
                        <div key={index} className="flex items-center text-sm text-muted-foreground">
                          <Clock className="h-3 w-3 mr-2 flex-shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                    <Button variant="ghost" size="sm" className="w-full" disabled>
                      {capability.status === "development" ? "In Development" : "Coming Soon"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-16 text-center">
          <Card className="bg-gradient-primary text-primary-foreground border-0 max-w-4xl mx-auto">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-4">
                Ready to Transform Real Estate Investment?
              </h3>
              <p className="text-lg mb-6 text-primary-foreground/90">
                Join thousands of investors already using our platform to access 
                global real estate opportunities through blockchain technology.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button variant="secondary" size="lg">
                  Start Investing
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
                <Button variant="outline" size="lg" className="bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                  Book a Demo
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}