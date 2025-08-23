import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from './button';
import { Badge } from './badge';
import { Bell, Search, User, Wallet, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavbarProps {
  className?: string;
}

export function Navbar({ className }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const navigate = useNavigate();

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border",
      className
    )}>
      <div className="container mx-auto px-4 lg:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">RG</span>
            </div>
            <span className="font-bold text-xl text-foreground">REAM Global</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-foreground hover:text-primary transition-colors">
              Home
            </Link>
              <button 
                onClick={() => {
                  if (window.location.pathname === '/') {
                    document.getElementById('marketplace')?.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    navigate('/?scrollTo=marketplace');
                  }
                }}
                className="text-foreground hover:text-primary transition-colors"
              >
                Projects
              </button>
              <Link to="/dashboard/investor" className="text-foreground hover:text-primary transition-colors">
                Portfolio
              </Link>
              <Link to="/auth" className="text-foreground hover:text-primary transition-colors">
                Partners
              </Link>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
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

            {/* Login Button */}
            <Button 
              variant="outline" 
              className="hidden md:flex items-center space-x-2"
              onClick={() => navigate('/auth')}
            >
              <User className="h-4 w-4" />
              <span>Login</span>
            </Button>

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
              <Link to="/" className="text-foreground hover:text-primary transition-colors py-2" onClick={() => setIsMenuOpen(false)}>
                Home
              </Link>
              <button 
                onClick={() => {
                  setIsMenuOpen(false);
                  if (window.location.pathname === '/') {
                    document.getElementById('marketplace')?.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    navigate('/?scrollTo=marketplace');
                  }
                }}
                className="text-foreground hover:text-primary transition-colors py-2 text-left"
              >
                Projects
              </button>
              <Link to="/dashboard/investor" className="text-foreground hover:text-primary transition-colors py-2" onClick={() => setIsMenuOpen(false)}>
                Portfolio
              </Link>
              <Link to="/auth" className="text-foreground hover:text-primary transition-colors py-2" onClick={() => setIsMenuOpen(false)}>
                Partners
              </Link>
              <div className="pt-4 border-t border-border">
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => {
                    setIsMenuOpen(false);
                    navigate('/auth');
                  }}
                >
                  <User className="h-4 w-4 mr-2" />
                  Login
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}