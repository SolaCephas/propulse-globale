import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User, UserCheck, Building, Shield } from 'lucide-react';

interface RoleSelectorProps {
  currentRole?: string;
}

export const RoleSelector: React.FC<RoleSelectorProps> = ({ currentRole }) => {
  const navigate = useNavigate();
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserRoles();
  }, []);

  const fetchUserRoles = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);

      if (error) {
        console.error('Error fetching user roles:', error);
        return;
      }

      setUserRoles(data?.map(r => r.role) || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const switchToRole = (role: string) => {
    switch (role) {
      case 'admin':
        navigate('/dashboard/admin');
        break;
      case 'professional':
        navigate('/dashboard/professional');
        break;
      case 'owner':
        navigate('/dashboard/owner');
        break;
      case 'investor':
        navigate('/dashboard/investor');
        break;
      default:
        navigate('/');
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return <Shield className="h-4 w-4" />;
      case 'professional':
        return <UserCheck className="h-4 w-4" />;
      case 'owner':
        return <Building className="h-4 w-4" />;
      case 'investor':
        return <User className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'destructive';
      case 'professional':
        return 'secondary';
      case 'owner':
        return 'default';
      case 'investor':
        return 'outline';
      default:
        return 'outline';
    }
  };

  if (loading) {
    return <div>Loading roles...</div>;
  }

  if (userRoles.length === 0) {
    return null;
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <User className="h-5 w-5" />
          Switch Role
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2">
          {userRoles.map((role) => (
            <Button
              key={role}
              variant={currentRole === role ? "default" : "outline"}
              size="sm"
              onClick={() => switchToRole(role)}
              className="flex items-center gap-2 justify-start"
            >
              {getRoleIcon(role)}
              <span className="capitalize">{role}</span>
              {currentRole === role && (
                <Badge variant={getRoleColor(role)} className="ml-auto">
                  Current
                </Badge>
              )}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};