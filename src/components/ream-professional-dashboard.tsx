import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { 
  FileCheck, 
  Building2, 
  Upload, 
  CheckCircle, 
  XCircle, 
  Clock,
  AlertTriangle,
  Users,
  FileText
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Intent {
  id: string;
  property_id: string;
  summary: string;
  status: string;
  created_at: string;
  property?: {
    title: string;
    address: string;
    city: string;
    country: string;
  };
}

interface Validation {
  id: string;
  intent_id: string;
  role: string;
  status: string;
  validation_report: string;
  created_at: string;
}

export function REAMProfessionalDashboard() {
  const [intents, setIntents] = useState<Intent[]>([]);
  const [validations, setValidations] = useState<Validation[]>([]);
  const [selectedIntent, setSelectedIntent] = useState<string>("");
  const [validationRole, setValidationRole] = useState<string>("");
  const [validationReport, setValidationReport] = useState("");
  const [validationStatus, setValidationStatus] = useState<'ok' | 'no' | 'revisions_required'>('ok');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch pending intents
      const { data: intentsData, error: intentsError } = await supabase
        .from('ream_intents')
        .select(`
          *,
          property:properties(
            title,
            address,
            city,
            country
          )
        `)
        .in('status', ['pending', 'revisions_required'])
        .order('created_at', { ascending: false });

      if (intentsError) throw intentsError;

      // Fetch existing validations
      const { data: validationsData, error: validationsError } = await supabase
        .from('ream_validations')
        .select('*')
        .order('created_at', { ascending: false });

      if (validationsError) throw validationsError;

      setIntents(intentsData || []);
      setValidations(validationsData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitValidation = async () => {
    if (!selectedIntent || !validationRole || !validationReport.trim()) {
      toast({
        title: "Missing Information",
        description: "Please select an intent, role, and provide a validation report",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('ream_validations')
        .insert({
          intent_id: selectedIntent,
          performed_by: userData.user?.id,
          role: validationRole as 'lawyer' | 'architect' | 'valuer' | 'estate_firm' | 'other',
          status: validationStatus,
          validation_report: validationReport.trim()
        });

      if (error) throw error;

      toast({
        title: "Validation Submitted",
        description: "Your professional validation has been recorded",
      });

      // Reset form
      setSelectedIntent("");
      setValidationRole("");
      setValidationReport("");
      setValidationStatus('ok');

      // Refresh data
      fetchData();
    } catch (error) {
      console.error('Error submitting validation:', error);
      toast({
        title: "Submission Failed",
        description: "Failed to submit validation",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ok':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'no':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'revisions_required':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-blue-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "secondary",
      ok: "default",
      no: "destructive",
      revisions_required: "outline"
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || "secondary"}>
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Professional Dashboard</h1>
          <p className="text-muted-foreground">
            REAM Protocol validation and assessment tools
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Users className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold text-primary">Professional</span>
        </div>
      </div>

      <Tabs defaultValue="validate" className="space-y-4">
        <TabsList>
          <TabsTrigger value="validate">Submit Validation</TabsTrigger>
          <TabsTrigger value="intents">Pending Intents</TabsTrigger>
          <TabsTrigger value="history">Validation History</TabsTrigger>
        </TabsList>

        <TabsContent value="validate" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCheck className="h-5 w-5" />
                Submit Professional Validation
              </CardTitle>
              <CardDescription>
                Provide validation report for tokenization intent (Lawyer A, Architect A level)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Select Intent to Validate</Label>
                    <Select value={selectedIntent} onValueChange={setSelectedIntent}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose an intent" />
                      </SelectTrigger>
                      <SelectContent>
                        {intents.map((intent) => (
                          <SelectItem key={intent.id} value={intent.id}>
                            <div>
                              <div className="font-medium">
                                {intent.property?.title || 'Untitled Property'}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {intent.property?.address}, {intent.property?.city}
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Professional Role</Label>
                    <Select value={validationRole} onValueChange={setValidationRole}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="lawyer">Lawyer A</SelectItem>
                        <SelectItem value="architect">Architect A</SelectItem>
                        <SelectItem value="valuer">Estate Valuer</SelectItem>
                        <SelectItem value="estate_firm">Estate Firm</SelectItem>
                        <SelectItem value="other">Other Professional</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Validation Result</Label>
                    <Select 
                      value={validationStatus} 
                      onValueChange={(value: 'ok' | 'no' | 'revisions_required') => setValidationStatus(value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ok">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            Approved (OK)
                          </div>
                        </SelectItem>
                        <SelectItem value="revisions_required">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                            Revisions Required
                          </div>
                        </SelectItem>
                        <SelectItem value="no">
                          <div className="flex items-center gap-2">
                            <XCircle className="h-4 w-4 text-red-500" />
                            Rejected (NO)
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Validation Report</Label>
                    <Textarea
                      placeholder="Provide detailed validation report including findings, compliance status, and recommendations..."
                      value={validationReport}
                      onChange={(e) => setValidationReport(e.target.value)}
                      className="min-h-[200px]"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Professional Indemnity</Label>
                    <div className="flex items-center gap-2 p-3 border rounded-lg">
                      <Upload className="h-4 w-4" />
                      <span className="text-sm text-muted-foreground">
                        Upload indemnity documentation (coming soon)
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <Button 
                onClick={handleSubmitValidation}
                disabled={submitting || !selectedIntent || !validationRole || !validationReport.trim()}
                className="w-full"
              >
                {submitting ? "Submitting..." : "Submit Professional Validation"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="intents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pending Tokenization Intents</CardTitle>
              <CardDescription>
                Properties awaiting professional validation
              </CardDescription>
            </CardHeader>
            <CardContent>
              {intents.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No pending intents found</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {intents.map((intent) => (
                    <Card key={intent.id} className="border">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg">
                              {intent.property?.title || 'Untitled Property'}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {intent.property?.address}, {intent.property?.city}, {intent.property?.country}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(intent.status)}
                            {getStatusBadge(intent.status)}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className="text-sm font-medium">Intent Summary:</p>
                          <p className="text-sm text-muted-foreground">
                            {intent.summary}
                          </p>
                        </div>

                        <div className="mt-4 text-sm text-muted-foreground">
                          Submitted: {new Date(intent.created_at).toLocaleDateString()}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Validation History</CardTitle>
              <CardDescription>
                Your completed professional validations
              </CardDescription>
            </CardHeader>
            <CardContent>
              {validations.length === 0 ? (
                <div className="text-center py-8">
                  <FileCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No validations completed yet</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {validations.map((validation) => (
                    <Card key={validation.id} className="border">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="font-semibold">
                              {validation.role.charAt(0).toUpperCase() + validation.role.slice(1)} Validation
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              Intent ID: {validation.intent_id}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(validation.status)}
                            {getStatusBadge(validation.status)}
                          </div>
                        </div>

                        {validation.validation_report && (
                          <div className="mb-4">
                            <p className="text-sm font-medium mb-2">Validation Report</p>
                            <p className="text-sm text-muted-foreground bg-muted p-3 rounded">
                              {validation.validation_report}
                            </p>
                          </div>
                        )}

                        <div className="text-sm text-muted-foreground">
                          Completed: {new Date(validation.created_at).toLocaleDateString()}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}