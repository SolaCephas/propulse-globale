import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  FileText, 
  MapPin, 
  Building, 
  DollarSign, 
  Users, 
  CheckCircle, 
  AlertTriangle,
  Upload,
  Coins
} from 'lucide-react';
import { PropertyMetadata, TokenizationRequest } from '@/types/tokenization';

const TokenizationDashboard = () => {
  const [activeTab, setActiveTab] = useState('create');
  const [propertyData, setPropertyData] = useState<Partial<PropertyMetadata>>({
    assetClass: 'Residential',
    address: {
      street: '',
      city: 'Vancouver',
      province: 'BC',
      postalCode: '',
      coordinates: { lat: 49.2827, lng: -123.1207 }
    }
  });

  const [validationResults, setValidationResults] = useState<{
    isValid: boolean;
    errors: string[];
    warnings: string[];
  } | null>(null);

  const assetClasses = [
    'Residential', 'Commercial', 'Industrial', 'Land', 'Mixed-Use', 'REIT'
  ];

  const vancouverZones = [
    'RS-1', 'RS-2', 'RS-3', 'RS-5', 'RS-6', 'RS-7', // Residential
    'RM-3', 'RM-4', 'RM-5', 'RM-6', 'RM-7', 'RM-8', // Multiple Dwelling
    'C-1', 'C-2', 'C-3A', 'C-3B', 'C-5', 'C-6', 'C-7', 'C-8', // Commercial
    'M-1', 'M-1A', 'M-2', 'IC-1', 'IC-2', 'IC-3', // Industrial
    'CD-1' // Comprehensive Development
  ];

  const mockProperties = [
    {
      id: '1',
      address: '1234 West Georgia Street, Vancouver, BC',
      assetClass: 'Commercial',
      tokenId: 'VRET-001',
      valuationCAD: 2500000,
      totalSupply: 1000,
      soldTokens: 750,
      status: 'Active'
    },
    {
      id: '2', 
      address: '5678 Granville Street, Vancouver, BC',
      assetClass: 'Residential',
      tokenId: 'VRET-002',
      valuationCAD: 1200000,
      totalSupply: 500,
      soldTokens: 320,
      status: 'Active'
    }
  ];

  const handleValidateProperty = async () => {
    // Mock validation - in production would call TokenizationEngine
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!propertyData.bcLandTitleNumber) {
      errors.push('BC Land Title Number is required');
    }
    
    if (!propertyData.address?.street) {
      errors.push('Property address is required');
    }

    if (!propertyData.currentValuationCAD || propertyData.currentValuationCAD <= 0) {
      errors.push('Valid property valuation is required');
    }

    if (propertyData.minInvestmentCAD && propertyData.minInvestmentCAD < 1000) {
      warnings.push('Minimum investment below $1,000 CAD may not comply with securities regulations');
    }

    setValidationResults({
      isValid: errors.length === 0,
      errors,
      warnings
    });
  };

  return (
    <div className="space-y-8 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Vancouver Real Estate Tokenization</h1>
          <p className="text-muted-foreground">
            Tokenize BC properties with full compliance and professional integration
          </p>
        </div>
        <Badge variant="outline" className="px-3 py-1">
          <MapPin className="w-4 h-4 mr-1" />
          Vancouver, BC
        </Badge>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="create">Create Token</TabsTrigger>
          <TabsTrigger value="manage">Manage Properties</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="create" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="w-5 h-5" />
                Property Information
              </CardTitle>
              <CardDescription>
                Enter property details for tokenization. All fields will be verified against BC Land Registry.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="assetClass">Asset Class</Label>
                    <Select
                      value={propertyData.assetClass}
                      onValueChange={(value) => 
                        setPropertyData(prev => ({ ...prev, assetClass: value as any }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {assetClasses.map(type => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="bcLandTitle">BC Land Title Number</Label>
                    <Input
                      id="bcLandTitle"
                      placeholder="e.g., CA1234567F"
                      value={propertyData.bcLandTitleNumber || ''}
                      onChange={(e) => 
                        setPropertyData(prev => ({ ...prev, bcLandTitleNumber: e.target.value }))
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="address">Street Address</Label>
                    <Input
                      id="address"
                      placeholder="123 Main Street"
                      value={propertyData.address?.street || ''}
                      onChange={(e) => 
                        setPropertyData(prev => ({ 
                          ...prev, 
                          address: { ...prev.address!, street: e.target.value }
                        }))
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="postalCode">Postal Code</Label>
                    <Input
                      id="postalCode"
                      placeholder="V6B 1A1"
                      value={propertyData.address?.postalCode || ''}
                      onChange={(e) => 
                        setPropertyData(prev => ({ 
                          ...prev, 
                          address: { ...prev.address!, postalCode: e.target.value }
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="zoning">Zoning</Label>
                    <Select
                      value={propertyData.zoning}
                      onValueChange={(value) => 
                        setPropertyData(prev => ({ ...prev, zoning: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select zoning" />
                      </SelectTrigger>
                      <SelectContent>
                        {vancouverZones.map(zone => (
                          <SelectItem key={zone} value={zone}>{zone}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="valuation">Current Valuation (CAD)</Label>
                    <Input
                      id="valuation"
                      type="number"
                      placeholder="2500000"
                      value={propertyData.currentValuationCAD || ''}
                      onChange={(e) => 
                        setPropertyData(prev => ({ ...prev, currentValuationCAD: Number(e.target.value) }))
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="totalSupply">Total Fractional Tokens</Label>
                    <Input
                      id="totalSupply"
                      type="number"
                      placeholder="1000"
                      value={propertyData.totalSupply || ''}
                      onChange={(e) => 
                        setPropertyData(prev => ({ ...prev, totalSupply: Number(e.target.value) }))
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="minInvestment">Minimum Investment (CAD)</Label>
                    <Input
                      id="minInvestment"
                      type="number"
                      placeholder="2500"
                      value={propertyData.minInvestmentCAD || ''}
                      onChange={(e) => 
                        setPropertyData(prev => ({ ...prev, minInvestmentCAD: Number(e.target.value) }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="legalDescription">Legal Description</Label>
                <Textarea
                  id="legalDescription"
                  placeholder="Lot 1, Block 2, District Lot 123, Plan 456"
                  value={propertyData.legalDescription || ''}
                  onChange={(e) => 
                    setPropertyData(prev => ({ ...prev, legalDescription: e.target.value }))
                  }
                />
              </div>

              <div className="flex gap-4">
                <Button onClick={handleValidateProperty} variant="outline">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Validate Property
                </Button>
                <Button disabled={!validationResults?.isValid}>
                  <Coins className="w-4 h-4 mr-2" />
                  Create Token
                </Button>
              </div>

              {validationResults && (
                <div className="space-y-2">
                  {validationResults.errors.map((error, index) => (
                    <Alert key={index} variant="destructive">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  ))}
                  {validationResults.warnings.map((warning, index) => (
                    <Alert key={index}>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>{warning}</AlertDescription>
                    </Alert>
                  ))}
                  {validationResults.isValid && (
                    <Alert>
                      <CheckCircle className="h-4 w-4" />
                      <AlertDescription>Property validation passed! Ready for tokenization.</AlertDescription>
                    </Alert>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manage" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Tokenized Properties</CardTitle>
              <CardDescription>Manage your existing tokenized real estate assets</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockProperties.map((property) => (
                  <Card key={property.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h4 className="font-semibold">{property.address}</h4>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Building className="w-4 h-4" />
                            {property.assetClass}
                          </span>
                          <span className="flex items-center gap-1">
                            <Coins className="w-4 h-4" />
                            {property.tokenId}
                          </span>
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            ${property.valuationCAD.toLocaleString()} CAD
                          </span>
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <Badge variant="outline">{property.status}</Badge>
                        <div className="text-sm text-muted-foreground">
                          {property.soldTokens}/{property.totalSupply} tokens sold
                        </div>
                        <div className="w-32 bg-muted rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${(property.soldTokens / property.totalSupply) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>BC Securities Compliance</CardTitle>
                <CardDescription>
                  Requirements for tokenizing real estate in British Columbia
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Private placement exemption available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Maximum 50 investors per offering</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">120-day hold period required</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm">Annual financial reporting required</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Professional Verification</CardTitle>
                <CardDescription>
                  Required professional certifications for tokenization
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    <span className="text-sm font-medium">BC Land Surveyor</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    <span className="text-sm font-medium">AIBC Registered Architect (Optional)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    <span className="text-sm font-medium">Legal Title Verification</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Total Properties</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">12</div>
                <p className="text-sm text-muted-foreground">Tokenized assets</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Total Value</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">$24.5M</div>
                <p className="text-sm text-muted-foreground">CAD in tokenized assets</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Active Investors</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">387</div>
                <p className="text-sm text-muted-foreground">Fractional token holders</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TokenizationDashboard;