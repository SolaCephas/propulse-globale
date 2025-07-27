import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Building2, 
  Users, 
  DollarSign, 
  Wrench, 
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Settings,
  FileText,
  TrendingUp
} from 'lucide-react';

export function OwnerTenantDashboard() {
  const properties = [
    {
      id: '1',
      name: 'Sunset Apartments',
      type: 'Residential',
      units: 24,
      occupancy: 92,
      monthlyRent: 48000,
      tokenized: true,
      tokens: 1000
    },
    {
      id: '2',
      name: 'Downtown Office Suite',
      type: 'Commercial',
      units: 8,
      occupancy: 75,
      monthlyRent: 32000,
      tokenized: false,
      tokens: 0
    }
  ];

  const maintenanceRequests = [
    { id: '1', unit: 'Unit 203', issue: 'Leaky faucet', priority: 'Medium', status: 'In Progress' },
    { id: '2', unit: 'Unit 105', issue: 'HVAC repair', priority: 'High', status: 'Pending' },
    { id: '3', unit: 'Lobby', issue: 'Light replacement', priority: 'Low', status: 'Completed' }
  ];

  const tenantPayments = [
    { tenant: 'John Smith', unit: 'Unit 203', amount: 2500, status: 'Paid', dueDate: '2024-01-01' },
    { tenant: 'Sarah Johnson', unit: 'Unit 105', amount: 2800, status: 'Overdue', dueDate: '2023-12-28' },
    { tenant: 'Mike Davis', unit: 'Unit 301', amount: 2600, status: 'Pending', dueDate: '2024-01-02' }
  ];

  const stats = {
    totalRent: 80000,
    occupancyRate: 88,
    maintenanceRequests: 12,
    tokenValue: 156000
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Property Management</h1>
          <p className="text-muted-foreground">Manage your properties, tenants, and blockchain assets</p>
        </div>
        <Button className="bg-gradient-primary">
          <Settings className="h-4 w-4 mr-2" />
          Settings
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-gradient-primary rounded-lg">
                <DollarSign className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Monthly Rent</p>
                <p className="text-2xl font-bold">${stats.totalRent.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-success rounded-lg">
                <Users className="h-6 w-6 text-success-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Occupancy Rate</p>
                <p className="text-2xl font-bold">{stats.occupancyRate}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-warning rounded-lg">
                <Wrench className="h-6 w-6 text-warning-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Maintenance Requests</p>
                <p className="text-2xl font-bold">{stats.maintenanceRequests}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-gradient-accent rounded-lg">
                <TrendingUp className="h-6 w-6 text-accent-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Token Value</p>
                <p className="text-2xl font-bold">${stats.tokenValue.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="properties" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="properties">Properties</TabsTrigger>
          <TabsTrigger value="rental">Rental Management</TabsTrigger>
          <TabsTrigger value="facility">Facility Management</TabsTrigger>
          <TabsTrigger value="blockchain">Blockchain Info</TabsTrigger>
        </TabsList>

        <TabsContent value="properties" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>My Properties</CardTitle>
              <CardDescription>Overview of your property portfolio</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {properties.map((property) => (
                  <div key={property.id} className="p-4 border border-border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-lg">{property.name}</h3>
                        <div className="flex items-center space-x-4">
                          <Badge variant="outline">{property.type}</Badge>
                          <span className="text-sm text-muted-foreground">{property.units} units</span>
                          {property.tokenized && (
                            <Badge className="bg-gradient-primary">Tokenized</Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold">${property.monthlyRent.toLocaleString()}/mo</p>
                        <p className="text-sm text-muted-foreground">{property.occupancy}% occupied</p>
                      </div>
                    </div>
                    <Progress value={property.occupancy} className="h-2 mb-3" />
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">View Details</Button>
                      <Button variant="outline" size="sm">Manage Tenants</Button>
                      {!property.tokenized && (
                        <Button size="sm" className="bg-gradient-primary">
                          Tokenize Property
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rental" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Tenant Payments</CardTitle>
              <CardDescription>Track rent payments and manage tenant accounts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {tenantPayments.map((payment, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border border-border rounded">
                    <div>
                      <p className="font-medium">{payment.tenant}</p>
                      <p className="text-sm text-muted-foreground">{payment.unit}</p>
                    </div>
                    <div className="text-center">
                      <p className="font-semibold">${payment.amount}</p>
                      <p className="text-xs text-muted-foreground">Due: {payment.dueDate}</p>
                    </div>
                    <div>
                      <Badge 
                        variant={
                          payment.status === 'Paid' ? 'default' : 
                          payment.status === 'Overdue' ? 'destructive' : 'secondary'
                        }
                      >
                        {payment.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="facility" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Maintenance Requests</CardTitle>
              <CardDescription>Manage property maintenance and repairs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {maintenanceRequests.map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-3 border border-border rounded">
                    <div className="flex items-center space-x-3">
                      {request.status === 'Completed' ? (
                        <CheckCircle className="h-5 w-5 text-success" />
                      ) : request.status === 'In Progress' ? (
                        <Clock className="h-5 w-5 text-warning" />
                      ) : (
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                      )}
                      <div>
                        <p className="font-medium">{request.issue}</p>
                        <p className="text-sm text-muted-foreground">{request.unit}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant={
                          request.priority === 'High' ? 'destructive' : 
                          request.priority === 'Medium' ? 'default' : 'secondary'
                        }
                      >
                        {request.priority}
                      </Badge>
                      <Badge variant="outline">{request.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="blockchain" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Tokenization Status</CardTitle>
                <CardDescription>Your property tokenization overview</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {properties.filter(p => p.tokenized).map((property) => (
                    <div key={property.id} className="p-3 border border-border rounded">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{property.name}</h4>
                        <Badge className="bg-gradient-primary">Active</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <p className="text-muted-foreground">Total Tokens</p>
                          <p className="font-semibold">{property.tokens}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Your Share</p>
                          <p className="font-semibold">100%</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Smart Contract Activity</CardTitle>
                <CardDescription>Recent blockchain transactions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-2 border border-border rounded">
                    <span className="text-sm">Rent payment received</span>
                    <span className="text-xs text-muted-foreground">2h ago</span>
                  </div>
                  <div className="flex items-center justify-between p-2 border border-border rounded">
                    <span className="text-sm">Property valuation updated</span>
                    <span className="text-xs text-muted-foreground">1d ago</span>
                  </div>
                  <div className="flex items-center justify-between p-2 border border-border rounded">
                    <span className="text-sm">Token metadata updated</span>
                    <span className="text-xs text-muted-foreground">3d ago</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}