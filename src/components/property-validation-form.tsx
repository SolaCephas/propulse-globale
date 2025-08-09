import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, MapPin, DollarSign } from 'lucide-react';

interface Property {
  id: string;
  title: string;
  address: string;
  city: string;
  country: string;
  status: string;
}

interface PropertyValidationFormProps {
  professionalId: string;
}

export const PropertyValidationForm: React.FC<PropertyValidationFormProps> = ({ 
  professionalId 
}) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState('');
  const [estimatedValue, setEstimatedValue] = useState('');
  const [validationReport, setValidationReport] = useState('');
  const [validationDocuments, setValidationDocuments] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingProperties, setLoadingProperties] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchAvailableProperties();
  }, []);

  const fetchAvailableProperties = async () => {
    try {
      setLoadingProperties(true);
      const { data, error } = await supabase
        .from('properties')
        .select('id, title, address, city, country, status')
        .in('status', ['draft', 'pending_validation'])
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProperties(data || []);
    } catch (error: any) {
      toast({
        title: "Error loading properties",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoadingProperties(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setValidationDocuments(files);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedPropertyId || !estimatedValue || !validationReport) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // Upload documents if any
      let documentUrls: string[] = [];
      if (validationDocuments.length > 0) {
        for (const file of validationDocuments) {
          const fileName = `${Date.now()}_${file.name}`;
          const { error: uploadError } = await supabase.storage
            .from('validation-documents')
            .upload(fileName, file);

          if (uploadError) throw uploadError;
          documentUrls.push(fileName);
        }
      }

      // Create validation record
      const { error } = await supabase
        .from('professional_validations')
        .insert({
          professional_id: professionalId,
          property_id: selectedPropertyId,
          estimated_value: parseFloat(estimatedValue),
          validation_report: validationReport,
          validation_documents: documentUrls,
          status: 'pending'
        });

      if (error) throw error;

      // Update property status to under_validation
      const { error: updateError } = await supabase
        .from('properties')
        .update({ 
          status: 'pending_validation',
          professional_id: professionalId 
        })
        .eq('id', selectedPropertyId);

      if (updateError) throw updateError;

      toast({
        title: "Validation Created",
        description: "Property validation has been successfully created.",
      });

      // Reset form
      setSelectedPropertyId('');
      setEstimatedValue('');
      setValidationReport('');
      setValidationDocuments([]);
      
      // Refresh properties list
      fetchAvailableProperties();
    } catch (error: any) {
      toast({
        title: "Error creating validation",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loadingProperties) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading properties...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="property">Select Property</Label>
        <Select value={selectedPropertyId} onValueChange={setSelectedPropertyId}>
          <SelectTrigger>
            <SelectValue placeholder="Choose a property to validate" />
          </SelectTrigger>
          <SelectContent>
            {properties.map((property) => (
              <SelectItem key={property.id} value={property.id}>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <div>
                    <div className="font-medium">{property.title}</div>
                    <div className="text-sm text-muted-foreground">
                      {property.address}, {property.city}, {property.country}
                    </div>
                  </div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {properties.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No properties available for validation at this time.
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="estimatedValue">Estimated Value (USD)</Label>
        <div className="relative">
          <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            id="estimatedValue"
            type="number"
            placeholder="Enter estimated property value"
            value={estimatedValue}
            onChange={(e) => setEstimatedValue(e.target.value)}
            className="pl-10"
            min="0"
            step="0.01"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="validationReport">Validation Report</Label>
        <Textarea
          id="validationReport"
          placeholder="Provide detailed validation report including property condition, market analysis, legal compliance, and any recommendations..."
          value={validationReport}
          onChange={(e) => setValidationReport(e.target.value)}
          className="min-h-[120px]"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="documents">Supporting Documents (Optional)</Label>
        <Input
          id="documents"
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          onChange={handleFileChange}
        />
        <p className="text-xs text-muted-foreground">
          Upload photos, inspection reports, or other supporting documentation.
          Supported formats: PDF, DOC, DOCX, JPG, PNG
        </p>
      </div>

      <Button 
        type="submit" 
        className="w-full" 
        disabled={loading || properties.length === 0}
      >
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Create Validation
      </Button>
    </form>
  );
};