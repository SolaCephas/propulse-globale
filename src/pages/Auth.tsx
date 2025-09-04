import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { User, Session } from '@supabase/supabase-js';
import { 
  Building, 
  ArrowLeft, 
  UserPlus, 
  LogIn, 
  Mail, 
  KeyRound,
  RefreshCw
} from 'lucide-react';

const Auth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [selectedRole, setSelectedRole] = useState<'investor' | 'professional' | 'owner' | 'admin'>('investor');
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [isPasswordReset, setIsPasswordReset] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showChangeEmail, setShowChangeEmail] = useState(false);
  const [changeEmail, setChangeEmail] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Detect password recovery via URL
    const url = new URL(window.location.href);
    const isRecovery = url.searchParams.get('reset') === 'true' || url.hash.includes('type=recovery') || url.searchParams.get('type') === 'recovery';
    if (isRecovery) {
      setIsPasswordReset(true);
    }

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (event === 'PASSWORD_RECOVERY') {
          setIsPasswordReset(true);
          return; // Don't redirect during recovery
        }
        
        if (session && !isRecovery && !isPasswordReset) {
          // Redirect based on user role
          setTimeout(() => {
            redirectBasedOnRole(session.user.id);
          }, 0);
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session && !isRecovery && !isPasswordReset) {
        redirectBasedOnRole(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const redirectBasedOnRole = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId);

      if (error) {
        console.error('Error fetching user role:', error);
        navigate('/');
        return;
      }

      const roles = data?.map(r => r.role) || [];
      
      // Priority: admin > professional > owner > investor
      if (roles.includes('admin')) {
        navigate('/dashboard/admin');
      } else if (roles.includes('professional')) {
        navigate('/dashboard/professional');
      } else if (roles.includes('owner')) {
        navigate('/dashboard/owner');
      } else {
        navigate('/dashboard/investor');
      }
    } catch (error) {
      console.error('Error redirecting user:', error);
      navigate('/');
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      toast({
        title: "Welcome back!",
        description: "You have been successfully signed in.",
      });
    } catch (error: any) {
      toast({
        title: "Sign in failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Check if current user is already logged in as admin
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      
      if (currentUser) {
        // Grant admin role to current user
        await supabase.from('user_roles').upsert({
          user_id: currentUser.id,
          role: 'admin'
        });

        toast({
          title: "Admin access granted!",
          description: "You now have admin privileges.",
        });
        
        // Redirect to admin dashboard
        navigate('/dashboard/admin');
        return;
      }

      // If no current user, try to sign them in with their email
      if (!email) {
        toast({
          title: "Email required",
          description: "Please enter your email address first.",
          variant: "destructive",
        });
        return;
      }

      // For development, we'll assume password is the one they entered
      if (!password) {
        toast({
          title: "Password required", 
          description: "Please enter your password.",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Grant admin role after successful login
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('user_roles').upsert({
          user_id: user.id,
          role: 'admin'
        });
      }

      toast({
        title: "Admin access granted!",
        description: "Welcome to the admin dashboard.",
      });
    } catch (error: any) {
      toast({
        title: "Admin sign in failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const emailToReset = resetEmail || email;
      if (!emailToReset) {
        toast({
          title: "Email required",
          description: "Please enter your email address.",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase.auth.resetPasswordForEmail(emailToReset, {
        redirectTo: `${window.location.origin}/auth?reset=true`,
      });

      if (error) throw error;

      toast({
        title: "Password reset sent!",
        description: "Check your email for a password reset link.",
      });
      
      setShowForgotPassword(false);
      setResetEmail('');
    } catch (error: any) {
      toast({
        title: "Reset failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast({
        title: "Passwords do not match",
        description: "Please re-enter matching passwords.",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);
    try {
      const { data: { user }, error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;

      toast({
        title: "Password updated",
        description: "You can now sign in with your new password.",
      });

      const cleanUrl = window.location.origin + window.location.pathname;
      window.history.replaceState({}, document.title, cleanUrl);
      setIsPasswordReset(false);
      setNewPassword('');
      setConfirmPassword('');

      if (user) {
        redirectBasedOnRole(user.id);
      } else {
        navigate('/auth');
      }
    } catch (error: any) {
      toast({
        title: "Update failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    try {
      if (!email) {
        toast({
          title: "Email required",
          description: "Please enter your email address first.",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
      });

      if (error) throw error;

      toast({
        title: "Verification email sent!",
        description: "Check your email for a verification link.",
      });
    } catch (error: any) {
      toast({
        title: "Resend failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName,
            role: selectedRole
          }
        }
      });

      if (error) throw error;

      toast({
        title: "Account created!",
        description: "Please check your email to verify your account.",
      });
    } catch (error: any) {
      toast({
        title: "Sign up failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (user && !isPasswordReset) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Building className="h-8 w-8 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background/95 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl border-0 bg-card/50 backdrop-blur-sm">
          <CardHeader className="text-center space-y-4">
            <div className="flex items-center justify-center space-x-2">
              <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
                <Building className="h-6 w-6 text-primary-foreground" />
              </div>
              <span className="font-bold text-2xl text-foreground">REAM</span>
            </div>
            <div>
              <CardTitle className="text-2xl text-foreground">Welcome to REAM</CardTitle>
              <CardDescription className="text-muted-foreground">
                Real Estate Asset Management Platform
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            {isPasswordReset ? (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold">Set a new password</h3>
                <p className="text-sm text-muted-foreground">
                  Enter and confirm your new password to complete the reset.
                </p>
                <form onSubmit={handleUpdatePassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="new-password">New Password</Label>
                    <Input
                      id="new-password"
                      type="password"
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm Password</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      placeholder="Re-enter new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      disabled={loading}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Updating..." : "Update Password"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={() => setIsPasswordReset(false)}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                </form>
              </div>
            ) : (
              <>
                <Tabs defaultValue="signin" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="signin" className="flex items-center gap-2">
                      <LogIn className="h-4 w-4" />
                      Sign In
                    </TabsTrigger>
                    <TabsTrigger value="signup" className="flex items-center gap-2">
                      <UserPlus className="h-4 w-4" />
                      Sign Up
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="signin" className="space-y-4 mt-4">
                    <form onSubmit={handleSignIn} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="signin-email">Email</Label>
                        <Input
                          id="signin-email"
                          type="email"
                          placeholder="Enter your email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          disabled={loading}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="signin-password">Password</Label>
                        <Input
                          id="signin-password"
                          type="password"
                          placeholder="Enter your password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          disabled={loading}
                        />
                      </div>
                      <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? "Signing in..." : "Sign In"}
                      </Button>
                      
                      <div className="text-center">
                        <Button 
                          type="button"
                          variant="link" 
                          className="text-sm"
                          onClick={() => setShowForgotPassword(true)}
                        >
                          Forgot your password?
                        </Button>
                      </div>
                    </form>
                  </TabsContent>

                  <TabsContent value="signup" className="space-y-4 mt-4">
                    <form onSubmit={handleSignUp} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="signup-name">Full Name</Label>
                        <Input
                          id="signup-name"
                          type="text"
                          placeholder="Enter your full name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          required
                          disabled={loading}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="signup-email">Email</Label>
                        <Input
                          id="signup-email"
                          type="email"
                          placeholder="Enter your email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          disabled={loading}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="signup-password">Password</Label>
                        <Input
                          id="signup-password"
                          type="password"
                          placeholder="Create a password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          disabled={loading}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="role-select">Account Type</Label>
                        <Select value={selectedRole} onValueChange={(value: 'investor' | 'professional' | 'owner' | 'admin') => setSelectedRole(value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="investor">
                              <div className="flex items-center gap-2">
                                <span>Investor</span>
                                <Badge variant="secondary">Investment Platform</Badge>
                              </div>
                            </SelectItem>
                            <SelectItem value="professional">
                              <div className="flex items-center gap-2">
                                <span>Professional</span>
                                <Badge variant="secondary">Validation Service</Badge>
                              </div>
                            </SelectItem>
                            <SelectItem value="owner">
                              <div className="flex items-center gap-2">
                                <span>Property Owner</span>
                                <Badge variant="secondary">Asset Management</Badge>
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? "Creating account..." : "Create Account"}
                      </Button>
                      
                      <div className="text-center">
                        <Button 
                          type="button"
                          variant="link" 
                          className="text-sm"
                          onClick={handleResendVerification}
                          disabled={loading}
                        >
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Resend verification email
                        </Button>
                      </div>
                    </form>
                  </TabsContent>
                </Tabs>

                {/* Forgot Password Modal */}
                {showForgotPassword && (
                  <div className="mt-6 p-4 border border-border rounded-lg bg-card/50">
                    <form onSubmit={handleForgotPassword} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium">Reset Password</h3>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowForgotPassword(false)}
                        >
                          ✕
                        </Button>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="reset-email">Email Address</Label>
                        <Input
                          id="reset-email"
                          type="email"
                          placeholder="Enter your email"
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          disabled={loading}
                        />
                      </div>
                      
                      <Button type="submit" className="w-full" disabled={loading}>
                        <Mail className="h-4 w-4 mr-2" />
                        {loading ? "Sending reset link..." : "Send Reset Link"}
                      </Button>
                    </form>
                  </div>
                )}

                <div className="mt-6 pt-4 border-t border-border space-y-2">
                  <Button 
                    variant="ghost" 
                    onClick={() => setShowAdminLogin(!showAdminLogin)}
                    className="w-full text-xs text-muted-foreground"
                  >
                    {showAdminLogin ? 'Hide' : 'Show'} Admin Login (Dev)
                  </Button>
                  
                  {showAdminLogin && (
                    <form onSubmit={handleAdminSignIn} className="space-y-2">
                      <div className="text-xs text-muted-foreground text-center">
                        Development Admin Access<br/>
                        Enter your credentials above, then click below to grant admin access
                      </div>
                      <Button 
                        type="submit" 
                        variant="outline" 
                        className="w-full" 
                        disabled={loading}
                      >
                        <KeyRound className="h-4 w-4 mr-2" />
                        {loading ? "Granting access..." : "Grant Admin Access"}
                      </Button>
                    </form>
                  )}
                  
                  <Button 
                    variant="ghost" 
                    onClick={() => navigate('/')}
                    className="w-full flex items-center gap-2"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to homepage
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;