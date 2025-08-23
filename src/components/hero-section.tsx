import React from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ArrowRight, TrendingUp, Shield, Globe } from 'lucide-react';
import heroImage from '@/assets/hero-real-estate.jpg';

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-hero">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background" />
      
      {/* Floating Elements */}
      <div className="absolute top-20 left-10 animate-float">
        <div className="w-16 h-16 bg-gradient-primary rounded-full opacity-20" />
      </div>
      <div className="absolute top-40 right-20 animate-float" style={{ animationDelay: '1s' }}>
        <div className="w-24 h-24 bg-gradient-accent rounded-full opacity-15" />
      </div>
      <div className="absolute bottom-32 left-20 animate-float" style={{ animationDelay: '2s' }}>
        <div className="w-20 h-20 bg-primary/20 rounded-full" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 container mx-auto px-4 lg:px-6">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <Badge variant="outline" className="mb-6 px-4 py-2 bg-secondary/50 border-primary/30">
            <span className="text-primary">🏗️</span>
            <span className="ml-2">REAM Blockchain Infrastructure</span>
          </Badge>

          {/* Main Headline */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 bg-gradient-to-r from-foreground via-primary to-accent bg-clip-text text-transparent animate-slide-up">
            Global Infrastructure.
            <br />
            <span className="text-primary">Multi-Asset Development.</span>
          </h1>

          {/* Subheadline */}
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto animate-slide-up" style={{ animationDelay: '0.2s' }}>
            Hybrid development platform combining 
            <span className="text-accent font-semibold"> traditional VC</span>, 
            <span className="text-primary font-semibold"> Islamic finance</span>, and 
            <span className="text-success font-semibold"> blockchain tokenization</span> for global real estate and infrastructure projects.
          </p>

          {/* Key Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-lg p-6 shadow-card">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="h-8 w-8 text-success" />
              </div>
              <div className="text-2xl font-bold text-foreground">$5.8B+</div>
              <div className="text-sm text-muted-foreground">Assets Under Development</div>
            </div>
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-lg p-6 shadow-card">
              <div className="flex items-center justify-center mb-2">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <div className="text-2xl font-bold text-foreground">85+</div>
              <div className="text-sm text-muted-foreground">Active Projects</div>
            </div>
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-lg p-6 shadow-card">
              <div className="flex items-center justify-center mb-2">
                <Globe className="h-8 w-8 text-accent" />
              </div>
              <div className="text-2xl font-bold text-foreground">120+</div>
              <div className="text-sm text-muted-foreground">Global Investors</div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-up" style={{ animationDelay: '0.6s' }}>
            <Button variant="hero" size="xl" className="min-w-[200px]">
              Explore Projects
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button variant="outline" size="xl" className="min-w-[200px]">
              Partner With Us
            </Button>
          </div>

          {/* Trust Indicators */}
          <div className="mt-12 text-center animate-slide-up" style={{ animationDelay: '0.8s' }}>
            <p className="text-sm text-muted-foreground mb-4">Powered by institutional-grade infrastructure</p>
            <div className="flex items-center justify-center space-x-8 opacity-60">
              <span className="text-lg font-semibold">REAM Protocol</span>
              <span className="text-lg font-semibold">Islamic Finance</span>
              <span className="text-lg font-semibold">Traditional VC</span>
              <span className="text-lg font-semibold">Global REIT</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}