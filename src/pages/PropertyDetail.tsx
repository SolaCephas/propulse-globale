import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, TrendingUp, Users, Calendar, Shield, Building, Camera, FileText, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { InvestmentPurchaseDialog } from '@/components/investment-purchase-dialog';

interface PropertyDetail {
  id: string;
  title: string;
  description: string;
  property_type: string;
  address: string;
  city: string;
  country: string;
  estimated_value: number;
  validated_value: number;
  bedrooms: number;
  bathrooms: number;
  total_area: number;
  built_area: number;
  year_built: number;
  images: string[];
  documents: string[];
  status: string;
  professional_id: string;
  created_at: string;
  tokenized_at: string;
  validated_at: string;
}

interface PropertyToken {
  id: string;
  token_name: string;
  token_symbol: string;
  total_supply: number;
  available_supply: number;
  price_per_token: number;
}

const PropertyDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [token, setToken] = useState<PropertyToken | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      
      if (user) {
        const { data: roleData } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .single();
        
        setUserRole(roleData?.role || null);
      }
    };

    checkUser();
  }, []);

  useEffect(() => {
    if (id) {
      fetchPropertyDetail();
    }
  }, [id]);

  const fetchPropertyDetail = async () => {
    try {
      // Fetch property details
      const { data: propertyData, error: propertyError } = await supabase
        .from('properties')
        .select('*')
        .eq('id', id)
        .single();

      if (propertyError) throw propertyError;

      setProperty(propertyData);

      // Fetch token details if tokenized
      if (propertyData?.status === 'tokenized') {
        const { data: tokenData } = await supabase
          .from('property_tokens')
          .select('*')
          .eq('property_id', id)
          .single();

        setToken(tokenData);
      }
    } catch (error) {
      console.error('Error fetching property:', error);
      toast({
        title: "Error",
        description: "Failed to load property details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const isInvestor = userRole === 'investor';
  const progressPercentage = token ? ((token.total_supply - token.available_supply) / token.total_supply) * 100 : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading property details...</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-foreground">Property Not Found</h2>
          <p className="text-muted-foreground">The property you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/')} variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Marketplace
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button onClick={() => navigate('/')} variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Marketplace
            </Button>
            
            <div className="flex items-center gap-3">
              <Badge variant="outline">{property.property_type}</Badge>
              <Badge 
                className={property.status === 'tokenized' ? 'bg-success' : 'bg-warning'}
              >
                {property.status.charAt(0).toUpperCase() + property.status.slice(1)}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Property Images */}
            <Card>
              <CardContent className="p-0">
                <div className="relative h-96 overflow-hidden rounded-lg">
                  <img 
                    src={property.images?.[0] || '/placeholder.svg'}
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
                  
                  {property.images && property.images.length > 1 && (
                    <div className="absolute bottom-4 left-4">
                      <Badge variant="outline" className="bg-background/80 backdrop-blur-sm">
                        <Camera className="h-3 w-3 mr-1" />
                        {property.images.length} Photos
                      </Badge>
                    </div>
                  )}
                </div>
                
                {/* Additional images for investors */}
                {isInvestor && property.images && property.images.length > 1 && (
                  <div className="p-4">
                    <div className="grid grid-cols-4 gap-2">
                      {property.images.slice(1, 5).map((image, index) => (
                        <div key={index} className="relative h-20 overflow-hidden rounded">
                          <img 
                            src={image}
                            alt={`${property.title} view ${index + 2}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Property Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">{property.title}</CardTitle>
                <div className="flex items-center text-muted-foreground">
                  <MapPin className="h-4 w-4 mr-1" />
                  <span>{property.address}, {property.city}, {property.country}</span>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <p className="text-foreground leading-relaxed">{property.description}</p>
                
                <Separator />
                
                {/* Property Specifications */}
                <div>
                  <h3 className="font-semibold mb-4 text-foreground">Property Specifications</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-secondary/50 rounded-lg">
                      <Building className="h-6 w-6 mx-auto mb-2 text-primary" />
                      <p className="text-sm text-muted-foreground">Bedrooms</p>
                      <p className="font-semibold text-foreground">{property.bedrooms || 'N/A'}</p>
                    </div>
                    
                    <div className="text-center p-3 bg-secondary/50 rounded-lg">
                      <Building className="h-6 w-6 mx-auto mb-2 text-primary" />
                      <p className="text-sm text-muted-foreground">Bathrooms</p>
                      <p className="font-semibold text-foreground">{property.bathrooms || 'N/A'}</p>
                    </div>
                    
                    <div className="text-center p-3 bg-secondary/50 rounded-lg">
                      <Building className="h-6 w-6 mx-auto mb-2 text-primary" />
                      <p className="text-sm text-muted-foreground">Total Area</p>
                      <p className="font-semibold text-foreground">{property.total_area ? `${property.total_area} m²` : 'N/A'}</p>
                    </div>
                    
                    <div className="text-center p-3 bg-secondary/50 rounded-lg">
                      <Calendar className="h-6 w-6 mx-auto mb-2 text-primary" />
                      <p className="text-sm text-muted-foreground">Year Built</p>
                      <p className="font-semibold text-foreground">{property.year_built || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                {/* Investor-only content */}
                {isInvestor && (
                  <>
                    <Separator />
                    
                    <Tabs defaultValue="validation" className="w-full">
                      <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="validation">Validation</TabsTrigger>
                        <TabsTrigger value="documents">Documents</TabsTrigger>
                        <TabsTrigger value="professional">Professional</TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="validation" className="space-y-4">
                        <div className="bg-secondary/50 rounded-lg p-4">
                          <div className="flex items-center gap-3 mb-3">
                            <Shield className="h-5 w-5 text-success" />
                            <h4 className="font-semibold text-foreground">Property Validation</h4>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-muted-foreground">Estimated Value</p>
                              <p className="font-semibold text-foreground">${property.estimated_value?.toLocaleString()}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Validated Value</p>
                              <p className="font-semibold text-success">${property.validated_value?.toLocaleString()}</p>
                            </div>
                          </div>
                          {property.validated_at && (
                            <p className="text-xs text-muted-foreground mt-2">
                              Validated on {new Date(property.validated_at).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="documents" className="space-y-4">
                        <div className="space-y-3">
                          {property.documents && property.documents.length > 0 ? (
                            property.documents.map((doc, index) => (
                              <div key={index} className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                                <FileText className="h-5 w-5 text-primary" />
                                <span className="font-medium text-foreground">Document {index + 1}</span>
                                <Button size="sm" variant="outline" className="ml-auto">
                                  View
                                </Button>
                              </div>
                            ))
                          ) : (
                            <p className="text-muted-foreground text-center py-8">No documents available</p>
                          )}
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="professional" className="space-y-4">
                        <div className="bg-secondary/50 rounded-lg p-4">
                          <div className="flex items-center gap-3 mb-3">
                            <UserCheck className="h-5 w-5 text-primary" />
                            <h4 className="font-semibold text-foreground">Validating Professional</h4>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            This property has been validated by a certified real estate professional.
                          </p>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Investment Details */}
            {token && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-success" />
                    Investment Details
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="text-center p-4 bg-gradient-primary rounded-lg text-white">
                    <p className="text-sm opacity-90">Token Price</p>
                    <p className="text-2xl font-bold">${token.price_per_token.toLocaleString()}</p>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Available Tokens</span>
                      <span className="font-semibold text-foreground">{token.available_supply.toLocaleString()}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Tokens</span>
                      <span className="font-semibold text-foreground">{token.total_supply.toLocaleString()}</span>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Progress</span>
                        <span className="text-sm font-medium text-foreground">{progressPercentage.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-secondary rounded-full h-2">
                        <div 
                          className="bg-gradient-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${progressPercentage}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <Button 
                    className="w-full" 
                    size="lg"
                    onClick={() => {
                      if (isInvestor) {
                        setPurchaseDialogOpen(true);
                      } else {
                        navigate('/auth');
                      }
                    }}
                  >
                    {isInvestor ? 'Invest Now' : 'Sign Up to Invest'}
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Property Value */}
            <Card>
              <CardHeader>
                <CardTitle>Property Value</CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Market Value</span>
                  <span className="font-semibold text-foreground">
                    ${(property.validated_value || property.estimated_value)?.toLocaleString()}
                  </span>
                </div>
                
                {property.validated_value && (
                  <div className="flex items-center gap-2 text-success text-sm">
                    <Shield className="h-4 w-4" />
                    <span>Professionally Validated</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Location Info */}
            <Card>
              <CardHeader>
                <CardTitle>Location</CardTitle>
              </CardHeader>
              
              <CardContent>
                <div className="aspect-video bg-secondary/50 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Map View</p>
                  </div>
                </div>
                
                <div className="mt-4 space-y-2">
                  <p className="font-medium text-foreground">{property.address}</p>
                  <p className="text-sm text-muted-foreground">{property.city}, {property.country}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Investment Purchase Dialog */}
      {token && property && (
        <InvestmentPurchaseDialog
          open={purchaseDialogOpen}
          onOpenChange={setPurchaseDialogOpen}
          property={{
            id: property.id,
            title: property.title
          }}
          token={{
            id: token.id,
            price_per_token: token.price_per_token,
            available_supply: token.available_supply
          }}
          onSuccess={() => {
            fetchPropertyDetail();
            toast({
              title: "Investment Successful",
              description: "Your investment has been recorded successfully",
            });
          }}
        />
      )}
    </div>
  );
};

export default PropertyDetail;