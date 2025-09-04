import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FileText, Upload, Building2, Users, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Property {
  id: string;
  title: string;
  address: string;
  city: string;
  country: string;
  status: string;
  owner_id: string;
}

interface REAMIntentSubmissionProps {
  userRole?: string;
  userId?: string;
  onIntentSubmitted?: () => void;
}

export function REAMIntentSubmission({ userRole, userId, onIntentSubmitted }: REAMIntentSubmissionProps) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<string>("");
  const [summary, setSummary] = useState("");
  const [source, setSource] = useState<'owner' | 'professional'>('owner');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('properties')
        .select('*');

      // If user is owner, only show their properties
      // If professional, show all properties that can be tokenized
      if (userRole === 'owner') {
        query = query.eq('owner_id', userId);
      } else {
        // Professionals can see properties in various stages
        query = query.in('status', ['draft', 'pending_validation', 'verified']);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      setProperties(data || []);
    } catch (error) {
      console.error('Error fetching properties:', error);
      toast({
        title: "Error",
        description: "Failed to load properties",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitIntent = async () => {
    if (!selectedProperty || !summary.trim()) {
      toast({
        title: "Missing Information",
        description: "Please select a property and provide a summary",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase
        .from('ream_intents')
        .insert({
          property_id: selectedProperty,
          initiator_id: userId,
          source: source,
          summary: summary.trim(),
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Intent Submitted",
        description: "Your tokenization intent has been submitted successfully",
      });

      // Reset form
      setSelectedProperty("");
      setSummary("");
      
      // Call callback to refresh parent data
      onIntentSubmitted?.();
      
      // Generate TxVK automatically via trigger
      console.log('Intent submitted with ID:', data.id);

    } catch (error) {
      console.error('Error submitting intent:', error);
      toast({
        title: "Submission Failed",
        description: "Failed to submit tokenization intent",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getPropertyStatusBadge = (status: string) => {
    const variants = {
      draft: "secondary",
      pending_validation: "outline",
      verified: "default",
      tokenized: "default"
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || "secondary"}>
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center gap-2">
          <Building2 className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold text-primary">REAM</span>
        </div>
        <Separator orientation="vertical" className="h-6" />
        <h1 className="text-2xl font-bold">Submit Tokenization Intent</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Intent Submission Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Property Tokenization Intent
            </CardTitle>
            <CardDescription>
              Submit your property for the REAM tokenization protocol
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="source">Submission Type</Label>
              <Select value={source} onValueChange={(value: 'owner' | 'professional') => setSource(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="owner">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      Property Owner
                    </div>
                  </SelectItem>
                  <SelectItem value="professional">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Professional (Lawyer/Architect)
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="property">Select Property</Label>
              <Select 
                value={selectedProperty} 
                onValueChange={setSelectedProperty}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder={loading ? "Loading properties..." : "Choose a property"} />
                </SelectTrigger>
                <SelectContent>
                  {properties.map((property) => (
                    <SelectItem key={property.id} value={property.id}>
                      <div className="flex items-center justify-between w-full">
                        <div>
                          <div className="font-medium">{property.title}</div>
                          <div className="text-sm text-muted-foreground">
                            {property.address}, {property.city}
                          </div>
                        </div>
                        {getPropertyStatusBadge(property.status)}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="summary">Intent Summary</Label>
              <Textarea
                id="summary"
                placeholder="Describe the tokenization intent, objectives, and any specific requirements..."
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="min-h-[120px]"
              />
              <p className="text-sm text-muted-foreground">
                Provide details about why this property should be tokenized and any special considerations.
              </p>
            </div>

            <Button 
              onClick={handleSubmitIntent}
              disabled={submitting || !selectedProperty || !summary.trim()}
              className="w-full"
            >
              {submitting ? "Submitting..." : "Submit Tokenization Intent"}
            </Button>
          </CardContent>
        </Card>

        {/* Process Overview */}
        <Card>
          <CardHeader>
            <CardTitle>REAM Tokenization Process</CardTitle>
            <CardDescription>
              Overview of the comprehensive assessment protocol
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20">
                <div className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold">
                  1
                </div>
                <div>
                  <h4 className="font-medium">Intent Submission</h4>
                  <p className="text-sm text-muted-foreground">
                    Owner or Professional submits tokenization intent with property details
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20">
                <div className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center text-sm font-bold">
                  2
                </div>
                <div>
                  <h4 className="font-medium">Initial Validation</h4>
                  <p className="text-sm text-muted-foreground">
                    Lawyer A + Architect A perform reports and indemnity validation
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-950/20">
                <div className="w-6 h-6 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold">
                  3
                </div>
                <div>
                  <h4 className="font-medium">Document Lodgement</h4>
                  <p className="text-sm text-muted-foreground">
                    Lawyer B uploads comprehensive documentation package
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg bg-purple-50 dark:bg-purple-950/20">
                <div className="w-6 h-6 rounded-full bg-purple-500 text-white flex items-center justify-center text-sm font-bold">
                  4
                </div>
                <div>
                  <h4 className="font-medium">Comprehensive Assessment</h4>
                  <p className="text-sm text-muted-foreground">
                    Multi-professional panel review with Legal Layers A & B, Law Firm X, Architect Practice Y, Estate Valuer V, Estate Valuer Firm K
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg bg-red-50 dark:bg-red-950/20">
                <div className="w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center text-sm font-bold">
                  5
                </div>
                <div>
                  <h4 className="font-medium">Offer & Acceptance</h4>
                  <p className="text-sm text-muted-foreground">
                    Presentation to owner and acceptance process
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg bg-indigo-50 dark:bg-indigo-950/20">
                <div className="w-6 h-6 rounded-full bg-indigo-500 text-white flex items-center justify-center text-sm font-bold">
                  6
                </div>
                <div>
                  <h4 className="font-medium">Smart Contract & Tokenization</h4>
                  <p className="text-sm text-muted-foreground">
                    Contract execution, token issuance, and blockchain validation
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-muted rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5" />
                <div>
                  <h4 className="font-medium">Transaction Validation Keys (TxVK)</h4>
                  <p className="text-sm text-muted-foreground">
                    Each stage generates a unique TxVK for blockchain verification and tamper-evident history
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}