import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Building, Upload, Plus, FileText, UserCheck, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { propertySchema, validateAndSanitize } from "@/lib/validation";

interface PropertyManagementFormProps {
  onPropertyAdded?: () => void;
}

export function PropertyManagementForm({ onPropertyAdded }: PropertyManagementFormProps) {
  const [formData, setFormData] = useState({
    title: "",
    address: "",
    city: "",
    country: "",
    property_type: "",
    description: "",
    estimated_value: "",
    total_area: "",
    built_area: "",
    bedrooms: "",
    bathrooms: "",
    year_built: ""
  });
  const [loading, setLoading] = useState(false);
  const [addingOnBehalf, setAddingOnBehalf] = useState(false);
  const [selectedOwnerId, setSelectedOwnerId] = useState("");
  const [ownerSearchTerm, setOwnerSearchTerm] = useState("");
  const [availableOwners, setAvailableOwners] = useState<any[]>([]);
  const [poaReference, setPoaReference] = useState("");
  const [userRole, setUserRole] = useState<string | null>(null);
  const [validationError, setValidationError] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    checkUserRole();
    if (addingOnBehalf && ownerSearchTerm) {
      searchOwners();
    }
  }, [addingOnBehalf, ownerSearchTerm]);

  const checkUserRole = async () => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userData.user.id);

      const roles = data?.map(r => r.role) || [];
      const hasProfessionalRole = roles.includes('professional') || roles.includes('admin');
      setUserRole(hasProfessionalRole ? 'professional' : null);
    } catch (error) {
      console.error('Error checking user role:', error);
    }
  };

  const searchOwners = async () => {
    try {
      const { data } = await supabase
        .from('profiles')
        .select('user_id, full_name, email')
        .or(`full_name.ilike.%${ownerSearchTerm}%,email.ilike.%${ownerSearchTerm}%`)
        .limit(10);

      setAvailableOwners(data || []);
    } catch (error) {
      console.error('Error searching owners:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    // Validate input
    const validationData = {
      title: formData.title,
      description: formData.description,
      property_type: formData.property_type,
      address: formData.address,
      city: formData.city,
      country: formData.country,
      total_area: formData.total_area ? Number(formData.total_area) : undefined,
      bedrooms: formData.bedrooms ? Number(formData.bedrooms) : undefined,
      bathrooms: formData.bathrooms ? Number(formData.bathrooms) : undefined,
      year_built: formData.year_built ? Number(formData.year_built) : undefined,
      estimated_value: formData.estimated_value ? Number(formData.estimated_value) : undefined
    };

    const validated = validateAndSanitize(propertySchema, validationData);
    if ('error' in validated) {
      setValidationError(validated.error);
      return;
    }

    if (addingOnBehalf && (!selectedOwnerId || !poaReference)) {
      setValidationError("Please select an owner and provide POA reference when adding on behalf");
      return;
    }

    setLoading(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error("User not authenticated");

      const targetOwnerId = addingOnBehalf ? selectedOwnerId : userData.user.id;
      const professionalId = addingOnBehalf ? userData.user.id : null;

      const { error } = await supabase
        .from('properties')
        .insert({
          owner_id: targetOwnerId,
          professional_id: professionalId,
          title: formData.title,
          address: formData.address,
          city: formData.city,
          country: formData.country,
          property_type: formData.property_type,
          description: formData.description || null,
          estimated_value: formData.estimated_value ? Number(formData.estimated_value) : null,
          total_area: formData.total_area ? Number(formData.total_area) : null,
          built_area: formData.built_area ? Number(formData.built_area) : null,
          bedrooms: formData.bedrooms ? Number(formData.bedrooms) : null,
          bathrooms: formData.bathrooms ? Number(formData.bathrooms) : null,
          year_built: formData.year_built ? Number(formData.year_built) : null,
          status: 'draft'
        });

      if (error) throw error;

      toast({
        title: "Property Added",
        description: addingOnBehalf 
          ? "Property has been successfully registered on behalf of the owner"
          : "Your property has been successfully registered",
      });

      // Reset form
      setFormData({
        title: "",
        address: "",
        city: "",
        country: "",
        property_type: "",
        description: "",
        estimated_value: "",
        total_area: "",
        built_area: "",
        bedrooms: "",
        bathrooms: "",
        year_built: ""
      });
      setSelectedOwnerId("");
      setOwnerSearchTerm("");
      setPoaReference("");
      setAddingOnBehalf(false);

      onPropertyAdded?.();
    } catch (error) {
      console.error('Error adding property:', error);
      toast({
        title: "Error",
        description: "Failed to add property",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Add New Property
        </CardTitle>
        <CardDescription>
          Register a new property for potential tokenization on the REAM platform
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {validationError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{validationError}</AlertDescription>
            </Alert>
          )}
          
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Property Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Enter property name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address *</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="Street address"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    placeholder="City"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country *</Label>
                  <Input
                    id="country"
                    value={formData.country}
                    onChange={(e) => handleInputChange('country', e.target.value)}
                    placeholder="Country"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="property_type">Property Type *</Label>
                <Select value={formData.property_type} onValueChange={(value) => handleInputChange('property_type', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select property type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="residential">Residential</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                    <SelectItem value="industrial">Industrial</SelectItem>
                    <SelectItem value="land">Land</SelectItem>
                    <SelectItem value="mixed_use">Mixed Use</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="estimated_value">Estimated Value (USD)</Label>
                <Input
                  id="estimated_value"
                  type="number"
                  value={formData.estimated_value}
                  onChange={(e) => handleInputChange('estimated_value', e.target.value)}
                  placeholder="Enter estimated value"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Describe the property..."
                  className="min-h-[100px]"
                />
              </div>

              {/* Professional POA Section */}
              {userRole === 'professional' && (
                <div className="space-y-4 p-4 border rounded-lg bg-muted/20">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="poa-mode"
                      checked={addingOnBehalf}
                      onCheckedChange={setAddingOnBehalf}
                    />
                    <Label htmlFor="poa-mode" className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4" />
                      Adding on behalf of property owner
                    </Label>
                  </div>

                  {addingOnBehalf && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="owner-search">Search Owner *</Label>
                        <Input
                          id="owner-search"
                          value={ownerSearchTerm}
                          onChange={(e) => setOwnerSearchTerm(e.target.value)}
                          placeholder="Search by name or email..."
                        />
                        {availableOwners.length > 0 && (
                          <Select value={selectedOwnerId} onValueChange={setSelectedOwnerId}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select owner" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableOwners.map((owner) => (
                                <SelectItem key={owner.user_id} value={owner.user_id}>
                                  {owner.full_name || owner.email} ({owner.email})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="poa-reference" className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Power of Attorney Reference *
                        </Label>
                        <Input
                          id="poa-reference"
                          value={poaReference}
                          onChange={(e) => setPoaReference(e.target.value)}
                          placeholder="POA document reference or number"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="total_area">Total Area (sq ft)</Label>
                  <Input
                    id="total_area"
                    type="number"
                    value={formData.total_area}
                    onChange={(e) => handleInputChange('total_area', e.target.value)}
                    placeholder="Total area"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="built_area">Built Area (sq ft)</Label>
                  <Input
                    id="built_area"
                    type="number"
                    value={formData.built_area}
                    onChange={(e) => handleInputChange('built_area', e.target.value)}
                    placeholder="Built area"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bedrooms">Bedrooms</Label>
                  <Input
                    id="bedrooms"
                    type="number"
                    value={formData.bedrooms}
                    onChange={(e) => handleInputChange('bedrooms', e.target.value)}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bathrooms">Bathrooms</Label>
                  <Input
                    id="bathrooms"
                    type="number"
                    step="0.5"
                    value={formData.bathrooms}
                    onChange={(e) => handleInputChange('bathrooms', e.target.value)}
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="year_built">Year Built</Label>
                  <Input
                    id="year_built"
                    type="number"
                    value={formData.year_built}
                    onChange={(e) => handleInputChange('year_built', e.target.value)}
                    placeholder="YYYY"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Property Images</Label>
                <div className="flex items-center gap-2 p-3 border-2 border-dashed border-muted rounded-lg">
                  <Upload className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Image upload will be available soon
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Adding Property..." : "Add Property to Portfolio"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}