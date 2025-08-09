import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Eye, Edit, MapPin, DollarSign, Calendar, FileText } from 'lucide-react';

interface Validation {
  id: string;
  property_id: string;
  estimated_value: number;
  validation_report: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  completed_at: string | null;
  validation_documents: string[] | null;
  properties: {
    title: string;
    address: string;
    city: string;
    country: string;
  };
}

interface ValidationsListProps {
  professionalId: string;
}

const statusColors = {
  pending: 'bg-warning/10 text-warning border-warning/20',
  approved: 'bg-success/10 text-success border-success/20',
  rejected: 'bg-destructive/10 text-destructive border-destructive/20'
};

export const ValidationsList: React.FC<ValidationsListProps> = ({ professionalId }) => {
  const [validations, setValidations] = useState<Validation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedValidation, setSelectedValidation] = useState<Validation | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchValidations();
  }, [professionalId]);

  const fetchValidations = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('professional_validations')
        .select(`
          *,
          properties (
            title,
            address,
            city,
            country
          )
        `)
        .eq('professional_id', professionalId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setValidations(data || []);
    } catch (error: any) {
      toast({
        title: "Error loading validations",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateValidationStatus = async (validationId: string, newStatus: string) => {
    try {
      setUpdatingStatus(validationId);
      
      const updateData: any = { status: newStatus };
      if (newStatus !== 'pending') {
        updateData.completed_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('professional_validations')
        .update(updateData)
        .eq('id', validationId);

      if (error) throw error;

      // Update property status based on validation status
      const validation = validations.find(v => v.id === validationId);
      if (validation) {
        const propertyStatus = newStatus === 'approved' ? 'verified' : 
                             newStatus === 'rejected' ? 'draft' : 'pending_validation';
        
        const { error: propError } = await supabase
          .from('properties')
          .update({ 
            status: propertyStatus,
            validated_value: newStatus === 'approved' ? validation.estimated_value : null,
            validated_at: newStatus === 'approved' ? new Date().toISOString() : null
          })
          .eq('id', validation.property_id);

        if (propError) throw propError;
      }

      toast({
        title: "Status Updated",
        description: `Validation status has been updated to ${newStatus}.`,
      });

      fetchValidations();
    } catch (error: any) {
      toast({
        title: "Error updating status",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUpdatingStatus(null);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading validations...</span>
      </div>
    );
  }

  if (validations.length === 0) {
    return (
      <div className="text-center py-8">
        <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-medium text-foreground mb-2">No Validations Yet</h3>
        <p className="text-muted-foreground">
          You haven't created any property validations yet. Start by creating a new validation.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Property</TableHead>
            <TableHead>Estimated Value</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {validations.map((validation) => (
            <TableRow key={validation.id}>
              <TableCell>
                <div className="space-y-1">
                  <div className="font-medium">{validation.properties.title}</div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    {validation.properties.address}, {validation.properties.city}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  {formatCurrency(validation.estimated_value)}
                </div>
              </TableCell>
              <TableCell>
                <Badge className={statusColors[validation.status]}>
                  {validation.status}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1 text-sm">
                  <Calendar className="h-3 w-3 text-muted-foreground" />
                  {formatDate(validation.created_at)}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setSelectedValidation(validation)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Validation Details</DialogTitle>
                        <DialogDescription>
                          Property: {validation.properties.title}
                        </DialogDescription>
                      </DialogHeader>
                      {selectedValidation && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <h4 className="font-medium text-sm">Estimated Value</h4>
                              <p className="text-lg font-semibold">
                                {formatCurrency(selectedValidation.estimated_value)}
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium text-sm">Status</h4>
                              <Badge className={statusColors[selectedValidation.status]}>
                                {selectedValidation.status}
                              </Badge>
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-medium text-sm mb-2">Validation Report</h4>
                            <div className="bg-muted p-3 rounded-md text-sm">
                              {selectedValidation.validation_report}
                            </div>
                          </div>

                          {selectedValidation.validation_documents && 
                           selectedValidation.validation_documents.length > 0 && (
                            <div>
                              <h4 className="font-medium text-sm mb-2">Supporting Documents</h4>
                              <div className="space-y-1">
                                {selectedValidation.validation_documents.map((doc, index) => (
                                  <div key={index} className="flex items-center gap-2 text-sm">
                                    <FileText className="h-4 w-4" />
                                    {doc}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>

                  {validation.status === 'pending' && (
                    <Select
                      value={validation.status}
                      onValueChange={(value) => updateValidationStatus(validation.id, value)}
                      disabled={updatingStatus === validation.id}
                    >
                      <SelectTrigger className="w-[120px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};