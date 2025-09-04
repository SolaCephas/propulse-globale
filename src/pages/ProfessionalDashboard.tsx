import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { User, Session } from '@supabase/supabase-js';
import { 
  Building, 
  FileCheck, 
  Upload, 
  LogOut, 
  User as UserIcon,
  ClipboardCheck,
  AlertCircle
} from 'lucide-react';
import { PropertyValidationForm } from '@/components/property-validation-form';
import { DocumentUploadForm } from '@/components/document-upload-form';
import { ValidationsList } from '@/components/validations-list';
import { REAMProfessionalDashboard } from '@/components/ream-professional-dashboard';

const ProfessionalDashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (!session) {
          navigate('/auth');
        } else {
          // Fetch user role
          setTimeout(() => {
            fetchUserRole(session.user.id);
          }, 0);
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (!session) {
        navigate('/auth');
      } else {
        fetchUserRole(session.user.id);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchUserRole = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId);

      if (error) {
        console.error('Error fetching user role:', error);
        return;
      }

      const roles = data?.map(r => r.role) || [];
      const hasProfessionalRole = roles.includes('professional') || roles.includes('admin');
      
      setUserRole(hasProfessionalRole ? 'professional' : null);
      
      // Check if user has professional role or admin role
      if (!hasProfessionalRole) {
        toast({
          title: "Access Restricted",
          description: "This dashboard is only available for professional users.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error fetching user role:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      toast({
        title: "Signed out",
        description: "You have been successfully signed out.",
      });
      
      navigate('/');
    } catch (error: any) {
      toast({
        title: "Sign out failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Building className="h-8 w-8 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user || userRole !== 'professional') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Access Restricted
            </CardTitle>
            <CardDescription>
              This dashboard is only available for professional users.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/')} className="w-full">
              Return to Homepage
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Building className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-foreground">REAM Professional</h1>
                <p className="text-sm text-muted-foreground">Property Verification Platform</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <UserIcon className="h-4 w-4" />
                <span className="text-sm text-foreground">{user.email}</span>
                <Badge variant="secondary">{userRole}</Badge>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleSignOut}
                className="flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Professional Dashboard</h2>
          <p className="text-muted-foreground">
            Manage property validations, upload documents, and track verification progress.
          </p>
        </div>

        <Tabs defaultValue="ream" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="ream" className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              REAM Protocol
            </TabsTrigger>
            <TabsTrigger value="validations" className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4" />
              Legacy Validations
            </TabsTrigger>
            <TabsTrigger value="new-validation" className="flex items-center gap-2">
              <FileCheck className="h-4 w-4" />
              New Validation
            </TabsTrigger>
            <TabsTrigger value="documents" className="flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Documents
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ream" className="mt-6">
            <REAMProfessionalDashboard />
          </TabsContent>

          <TabsContent value="validations" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Property Validations</CardTitle>
                <CardDescription>
                  View and manage all property validation requests assigned to you.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ValidationsList professionalId={user.id} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="new-validation" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Create New Property Validation</CardTitle>
                <CardDescription>
                  Validate a property's information and provide professional assessment.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PropertyValidationForm professionalId={user.id} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Document Management</CardTitle>
                <CardDescription>
                  Upload and manage verification documents for properties.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DocumentUploadForm userId={user.id} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default ProfessionalDashboard;