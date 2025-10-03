import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { User, Session } from '@supabase/supabase-js';
import { EnhancedWalletSection } from '@/components/enhanced-wallet-section';
import { DashboardSection } from '@/components/dashboard-section';
import { MarketplaceSection } from '@/components/marketplace-section';
import { WalletTransactions } from '@/components/wallet-transactions';
import { WalletCreditUtility } from '@/components/wallet-credit-utility';
import { RoleSelector } from '@/components/role-selector';
import { AdminUserDetailsDialog } from '@/components/admin-user-details-dialog';
import { InvestmentProjectsAdmin } from '@/components/investment-projects-admin';
import { SendBulkEmailsAdmin } from '@/components/send-bulk-emails-admin';
import { PlatformAnalyticsAdmin } from '@/components/platform-analytics-admin';
import { 
  Building, 
  Users, 
  Shield, 
  Database, 
  LogOut, 
  Eye,
  Settings,
  BarChart3,
  TrendingUp,
  Wallet,
  Home,
  Store,
  CreditCard
} from 'lucide-react';

interface UserProfile {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  role: string;
  created_at: string;
}

interface PropertyData {
  id: string;
  title: string;
  status: string;
  owner_id: string;
  estimated_value: number;
  validated_value: number;
  created_at: string;
}

const AdminDashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [properties, setProperties] = useState<PropertyData[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProperties: 0,
    totalInvestments: 0,
    totalValue: 0
  });
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [userDetailsOpen, setUserDetailsOpen] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session) {
          setUserRole('admin'); // Set as admin for testing
          fetchData();
        } else {
          navigate('/auth');
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session) {
        setUserRole('admin');
        fetchData();
      } else {
        navigate('/auth');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchData = async () => {
    try {
      // Fetch users data
      const { data: usersData, error: usersError } = await supabase
        .from('profiles')
        .select(`
          id,
          user_id,
          email,
          full_name,
          created_at,
          user_roles (role)
        `);

      if (usersError) {
        console.error('Error fetching users:', usersError);
      } else {
        const formattedUsers = usersData?.map(user => ({
          ...user,
          role: user.user_roles?.[0]?.role || 'investor'
        })) || [];
        setUsers(formattedUsers);
        setStats(prev => ({ ...prev, totalUsers: formattedUsers.length }));
      }

      // Fetch properties data
      const { data: propertiesData, error: propertiesError } = await supabase
        .from('properties')
        .select('*');

      if (propertiesError) {
        console.error('Error fetching properties:', propertiesError);
      } else {
        setProperties(propertiesData || []);
        setStats(prev => ({ ...prev, totalProperties: propertiesData?.length || 0 }));
      }

      // Fetch investments stats
      const { data: investmentsData, error: investmentsError } = await supabase
        .from('investments')
        .select('total_amount');

      if (!investmentsError && investmentsData) {
        const totalInvestments = investmentsData.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
        setStats(prev => ({ ...prev, totalInvestments: totalInvestments }));
      }

    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAdminData = async () => {
    try {
      // Fetch all users with their roles
      const { data: usersData, error: usersError } = await supabase
        .from('profiles')
        .select(`
          id,
          user_id,
          email,
          full_name,
          created_at,
          user_roles!inner(role)
        `);

      if (usersError) throw usersError;

      const formattedUsers = usersData?.map(user => ({
        ...user,
        role: user.user_roles?.[0]?.role || 'unknown'
      })) || [];
      setUsers(formattedUsers);

      // Fetch all properties
      const { data: propertiesData, error: propertiesError } = await supabase
        .from('properties')
        .select('*');

      if (propertiesError) throw propertiesError;
      setProperties(propertiesData || []);

      // Fetch investment stats
      const { data: investmentsData, error: investmentsError } = await supabase
        .from('investments')
        .select('total_amount');

      if (investmentsError) throw investmentsError;

      const totalInvestmentValue = investmentsData?.reduce((sum, inv) => sum + Number(inv.total_amount), 0) || 0;
      const totalPropertyValue = propertiesData?.reduce((sum, prop) => sum + Number(prop.estimated_value || 0), 0) || 0;

      setStats({
        totalUsers: formattedUsers.length,
        totalProperties: propertiesData?.length || 0,
        totalInvestments: investmentsData?.length || 0,
        totalValue: totalInvestmentValue + totalPropertyValue
      });

    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch admin data",
        variant: "destructive",
      });
    }
  };

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      toast({
        title: "Signed out successfully",
        description: "You have been logged out.",
      });
      navigate('/');
    } catch (error: any) {
      toast({
        title: "Error signing out",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleViewUserDetails = (user: UserProfile) => {
    setSelectedUser(user);
    setUserDetailsOpen(true);
  };

  const handleUserUpdated = () => {
    fetchData();
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'professional': return 'bg-blue-100 text-blue-800';
      case 'owner': return 'bg-green-100 text-green-800';
      case 'investor': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'bg-green-100 text-green-800';
      case 'tokenized': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Building className="h-8 w-8 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user || userRole !== 'admin') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <Shield className="h-12 w-12 text-destructive mx-auto mb-4" />
            <CardTitle>Access Restricted</CardTitle>
            <CardDescription>
              You need admin privileges to access this dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/auth')} className="w-full">
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
                <Shield className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
                <p className="text-sm text-muted-foreground">
                  Welcome back, {user.email}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <RoleSelector currentRole="admin" />
              <Button onClick={handleSignOut} variant="outline" size="sm">
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Users className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{stats.totalUsers}</p>
                  <p className="text-sm text-muted-foreground">Total Users</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Building className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{stats.totalProperties}</p>
                  <p className="text-sm text-muted-foreground">Properties</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{stats.totalInvestments}</p>
                  <p className="text-sm text-muted-foreground">Investments</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <BarChart3 className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">${stats.totalValue.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Total Value</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Admin Interface Tabs - Color Coded */}
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-7">
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-green-100 data-[state=active]:text-green-800">
              <Home className="h-4 w-4 mr-2" />
              Owner
            </TabsTrigger>
            <TabsTrigger value="marketplace" className="data-[state=active]:bg-blue-100 data-[state=active]:text-blue-800">
              <Store className="h-4 w-4 mr-2" />
              Investor
            </TabsTrigger>
            <TabsTrigger value="projects" className="data-[state=active]:bg-indigo-100 data-[state=active]:text-indigo-800">
              <Building className="h-4 w-4 mr-2" />
              Projects
            </TabsTrigger>
            <TabsTrigger value="wallet" className="data-[state=active]:bg-purple-100 data-[state=active]:text-purple-800">
              <Wallet className="h-4 w-4 mr-2" />
              Wallet
            </TabsTrigger>
            <TabsTrigger value="transactions" className="data-[state=active]:bg-yellow-100 data-[state=active]:text-yellow-800">
              <CreditCard className="h-4 w-4 mr-2" />
              Actions
            </TabsTrigger>
            <TabsTrigger value="users" className="data-[state=active]:bg-red-100 data-[state=active]:text-red-800">
              <Users className="h-4 w-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger value="system" className="data-[state=active]:bg-gray-100 data-[state=active]:text-gray-800">
              <Settings className="h-4 w-4 mr-2" />
              System
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <div className="flex items-center mb-2">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <span className="font-semibold text-green-800">Owner Dashboard Interface</span>
              </div>
              <p className="text-sm text-green-700">Property management and ownership features</p>
            </div>
            <DashboardSection />
          </TabsContent>

          <TabsContent value="marketplace" className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <div className="flex items-center mb-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                <span className="font-semibold text-blue-800">Investor Marketplace Interface</span>
              </div>
              <p className="text-sm text-blue-700">Investment opportunities and marketplace features</p>
            </div>
            <MarketplaceSection />
          </TabsContent>

          <TabsContent value="wallet" className="space-y-4">
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
              <div className="flex items-center mb-2">
                <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
                <span className="font-semibold text-purple-800">Enhanced Wallet Interface</span>
              </div>
              <p className="text-sm text-purple-700">Portfolio management and wallet features with demo bonus system</p>
            </div>
            <EnhancedWalletSection userRole="admin" roleColor="bg-red-100 text-red-800" />
          </TabsContent>

          <TabsContent value="projects" className="space-y-4">
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mb-4">
              <div className="flex items-center mb-2">
                <div className="w-3 h-3 bg-indigo-500 rounded-full mr-2"></div>
                <span className="font-semibold text-indigo-800">Investment Projects Management</span>
              </div>
              <p className="text-sm text-indigo-700">Create and manage development projects, eREITs, and joint ventures</p>
            </div>
            <InvestmentProjectsAdmin />
          </TabsContent>

          <TabsContent value="transactions" className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <div className="flex items-center mb-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                <span className="font-semibold text-yellow-800">Wallet Transactions Interface</span>
              </div>
              <p className="text-sm text-yellow-700">P2P transfers, trading, deposits and withdrawals</p>
            </div>
            <WalletTransactions />
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <div className="flex items-center mb-2">
                <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                <span className="font-semibold text-red-800">Admin Users Management</span>
              </div>
              <p className="text-sm text-red-700">Administrative control over user accounts and roles</p>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>All Users</CardTitle>
                <CardDescription>Manage user accounts and roles</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <div>
                            <p className="font-medium">{user.full_name || 'Unknown'}</p>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                          </div>
                          <Badge className={getRoleColor(user.role)}>
                            {user.role}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Joined: {new Date(user.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleViewUserDetails(user)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="properties" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>All Properties</CardTitle>
                <CardDescription>Overview of all properties in the system</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {properties.map((property) => (
                    <div key={property.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <div>
                            <p className="font-medium">{property.title}</p>
                            <p className="text-sm text-muted-foreground">
                              Est. Value: ${property.estimated_value?.toLocaleString() || 'N/A'}
                            </p>
                          </div>
                          <Badge className={getStatusColor(property.status)}>
                            {property.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Created: {new Date(property.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => navigate(`/property/${property.id}`)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Property
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="system" className="space-y-4">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
              <div className="flex items-center mb-2">
                <div className="w-3 h-3 bg-gray-500 rounded-full mr-2"></div>
                <span className="font-semibold text-gray-800">System Settings Interface</span>
              </div>
              <p className="text-sm text-gray-700">Platform configuration and administrative tools</p>
            </div>
            <WalletCreditUtility onCreditComplete={() => toast({ title: "Wallet credits updated", description: "All eligible users have been credited with portfolio bonuses." })} />
            
            <Card>
              <CardHeader>
                <CardTitle>System Settings</CardTitle>
                <CardDescription>Platform configuration and maintenance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div>
                      <p className="font-medium">Database Status</p>
                      <p className="text-sm text-muted-foreground">Monitor database health and performance</p>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Healthy</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div>
                      <p className="font-medium">Platform Settings</p>
                      <p className="text-sm text-muted-foreground">Configure global platform settings</p>
                    </div>
                    <Button variant="outline" size="sm">
                      <Settings className="h-4 w-4 mr-2" />
                      Configure
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      <AdminUserDetailsDialog
        user={selectedUser}
        open={userDetailsOpen}
        onOpenChange={setUserDetailsOpen}
        onUserUpdated={handleUserUpdated}
      />
    </div>
  );
};

export default AdminDashboard;