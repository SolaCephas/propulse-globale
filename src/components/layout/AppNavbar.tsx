import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Bell, Search, User, Wallet, Menu, X, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { LoginForm } from '@/components/auth/LoginForm';
import { RegisterForm } from '@/components/auth/RegisterForm';

interface AppNavbarProps {
  className?: string;
}

export function AppNavbar({ className }: AppNavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  const getNavItems = () => {
    if (!isAuthenticated) {
      return [
        { href: '#marketplace', label: 'Browse Properties' },
        { href: '#about', label: 'About REAM' },
        { href: '#features', label: 'Features' },
      ];
    }

    switch (user?.role) {
      case 'miner':
        return [
          { href: '#dashboard', label: 'Professional Dashboard' },
          { href: '#tokenization', label: 'Tokenization Tools' },
          { href: '#projects', label: 'My Projects' },
          { href: '#network', label: 'Professional Network' },
        ];
      case 'trader':
        return [
          { href: '#dashboard', label: 'Trading Dashboard' },
          { href: '#marketplace', label: 'Marketplace' },
          { href: '#portfolio', label: 'Portfolio' },
          { href: '#analytics', label: 'Analytics' },
        ];
      case 'owner':
      case 'tenant':
        return [
          { href: '#dashboard', label: 'Property Dashboard' },
          { href: '#properties', label: 'My Properties' },
          { href: '#rental', label: 'Rental Management' },
          { href: '#facility', label: 'Facility Management' },
          { href: '#blockchain', label: 'Blockchain Info' },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border",
      className
    )}>
      <div className="container mx-auto px-4 lg:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">R</span>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xl text-foreground leading-none">REAM</span>
              <span className="text-xs text-muted-foreground leading-none">Real Estate Asset Manager</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <a 
                key={item.href}
                href={item.href} 
                className="text-foreground hover:text-primary transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                {/* Search */}
                <Button variant="ghost" size="icon" className="hidden md:flex">
                  <Search className="h-4 w-4" />
                </Button>

                {/* Notifications */}
                <div className="relative hidden md:block">
                  <Button variant="ghost" size="icon">
                    <Bell className="h-4 w-4" />
                  </Button>
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-primary">
                    3
                  </Badge>
                </div>

                {/* Wallet Connection */}
                <Button variant="outline" className="hidden md:flex items-center space-x-2">
                  <Wallet className="h-4 w-4" />
                  <span>
                    {user?.walletAddress ? 
                      `${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)}` : 
                      'Connect Wallet'
                    }
                  </span>
                </Button>

                {/* Profile & Logout */}
                <div className="hidden md:flex items-center space-x-2">
                  <Button variant="ghost" size="icon">
                    <User className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={logout}>
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Dialog open={authDialogOpen} onOpenChange={setAuthDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="hidden md:flex">
                      Sign In
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <Tabs defaultValue="login" className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="login">Sign In</TabsTrigger>
                        <TabsTrigger value="register">Register</TabsTrigger>
                      </TabsList>
                      <TabsContent value="login">
                        <LoginForm onSuccess={() => setAuthDialogOpen(false)} />
                      </TabsContent>
                      <TabsContent value="register">
                        <RegisterForm onSuccess={() => setAuthDialogOpen(false)} />
                      </TabsContent>
                    </Tabs>
                  </DialogContent>
                </Dialog>
              </>
            )}

            {/* Mobile Menu Toggle */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <div className="flex flex-col space-y-3">
              {navItems.map((item) => (
                <a 
                  key={item.href}
                  href={item.href} 
                  className="text-foreground hover:text-primary transition-colors py-2"
                >
                  {item.label}
                </a>
              ))}
              <div className="pt-4 border-t border-border">
                {isAuthenticated ? (
                  <>
                    <Button variant="outline" className="w-full mb-3">
                      <Wallet className="h-4 w-4 mr-2" />
                      Connect Wallet
                    </Button>
                    <Button variant="ghost" className="w-full mb-3">
                      <User className="h-4 w-4 mr-2" />
                      Profile
                    </Button>
                    <Button variant="ghost" className="w-full" onClick={logout}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <Dialog open={authDialogOpen} onOpenChange={setAuthDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full">
                        Sign In / Register
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <Tabs defaultValue="login" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                          <TabsTrigger value="login">Sign In</TabsTrigger>
                          <TabsTrigger value="register">Register</TabsTrigger>
                        </TabsList>
                        <TabsContent value="login">
                          <LoginForm onSuccess={() => setAuthDialogOpen(false)} />
                        </TabsContent>
                        <TabsContent value="register">
                          <RegisterForm onSuccess={() => setAuthDialogOpen(false)} />
                        </TabsContent>
                      </Tabs>
                    </DialogContent>
                  </Dialog>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}