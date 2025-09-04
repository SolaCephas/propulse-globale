import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Building2, 
  FileCheck, 
  Users, 
  DollarSign, 
  FileText, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Coins
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { REAMLodgementPanel } from "./ream-lodgement-panel";
import { REAMOfferGeneration } from "./ream-offer-generation";
import { REAMTokenizationEngine } from "./ream-tokenization-engine";
import { REAMIntentSubmission } from "./ream-intent-submission";

interface TokenizationProcess {
  id: string;
  property_id: string;
  initiator_id: string;
  source: 'owner' | 'professional';
  summary: string;
  status: 'pending' | 'ok' | 'no' | 'revisions_required' | 'validated' | 'approved';
  created_at: string;
  property?: {
    title: string;
    address: string;
    city: string;
    country: string;
  };
}

interface ValidationRecord {
  id: string;
  intent_id: string;
  performed_by: string;
  role: 'lawyer' | 'architect' | 'valuer' | 'estate_firm' | 'other';
  status: 'pending' | 'ok' | 'no' | 'revisions_required' | 'validated' | 'approved';
  validation_report: string;
  created_at: string;
}

interface TxVKRecord {
  id: string;
  txvk: string;
  subject_type: string;
  subject_id: string;
  created_at: string;
}

export function REAMTokenizationWorkflow() {
  const [processes, setProcesses] = useState<TokenizationProcess[]>([]);
  const [validations, setValidations] = useState<ValidationRecord[]>([]);
  const [txvks, setTxvks] = useState<TxVKRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("intents");
  const [userId, setUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchTokenizationData();
    checkUserRole();
  }, []);

  const checkUserRole = async () => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      setUserId(userData.user.id);

      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userData.user.id);

      const roles = data?.map(r => r.role) || [];
      const hasProfessionalRole = roles.includes('professional') || roles.includes('admin');
      setUserRole(hasProfessionalRole ? 'professional' : 'owner');
    } catch (error) {
      console.error('Error checking user role:', error);
    }
  };

  const fetchTokenizationData = async () => {
    try {
      // Fetch REAM intents with property details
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
        .order('created_at', { ascending: false });

      if (intentsError) throw intentsError;

      // Fetch validations
      const { data: validationsData, error: validationsError } = await supabase
        .from('ream_validations')
        .select('*')
        .order('created_at', { ascending: false });

      if (validationsError) throw validationsError;

      // Fetch TxVK records
      const { data: txvkData, error: txvkError } = await supabase
        .from('ream_txvk')
        .select('*')
        .order('created_at', { ascending: false });

      if (txvkError) throw txvkError;

      setProcesses(intentsData || []);
      setValidations(validationsData || []);
      setTxvks(txvkData || []);
    } catch (error) {
      console.error('Error fetching tokenization data:', error);
      toast({
        title: "Error",
        description: "Failed to load tokenization data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ok':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'no':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'revisions_required':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      default:
        return <Clock className="h-5 w-5 text-blue-500" />;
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

  const getProgressValue = (status: string) => {
    switch (status) {
      case 'pending':
        return 25;
      case 'revisions_required':
        return 50;
      case 'ok':
        return 100;
      case 'no':
        return 0;
      default:
        return 0;
    }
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
          <h1 className="text-3xl font-bold">REAM Tokenization Protocol</h1>
          <p className="text-muted-foreground">
            Comprehensive property tokenization workflow management
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Building2 className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold text-primary">REAM</span>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="intents" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Intents
          </TabsTrigger>
          <TabsTrigger value="validations" className="flex items-center gap-2">
            <FileCheck className="h-4 w-4" />
            A-Level
          </TabsTrigger>
          <TabsTrigger value="lodgement" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            B-Level
          </TabsTrigger>
          <TabsTrigger value="offers" className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Offers
          </TabsTrigger>
          <TabsTrigger value="tokenization" className="flex items-center gap-2">
            <Coins className="h-4 w-4" />
            Tokenization
          </TabsTrigger>
          <TabsTrigger value="txvk" className="flex items-center gap-2">
            <Coins className="h-4 w-4" />
            TxVK
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="intents" className="space-y-4">
          {/* Intent Submission Form for Professionals */}
          {userRole === 'professional' && userId && (
            <REAMIntentSubmission 
              userRole={userRole} 
              userId={userId}
              onIntentSubmitted={fetchTokenizationData}
            />
          )}
          
          <Card>
            <CardHeader>
              <CardTitle>Property Tokenization Intents</CardTitle>
              <CardDescription>
                Property owners and professionals can submit tokenization intents
              </CardDescription>
            </CardHeader>
            <CardContent>
              {processes.length === 0 ? (
                <div className="text-center py-8">
                  <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No tokenization intents found</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {processes.map((process) => (
                    <Card key={process.id} className="border">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg">
                              {process.property?.title || 'Untitled Property'}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {process.property?.address}, {process.property?.city}, {process.property?.country}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(process.status)}
                            {getStatusBadge(process.status)}
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <p className="text-sm font-medium mb-2">Intent Summary</p>
                            <p className="text-sm text-muted-foreground">
                              {process.summary || 'No summary provided'}
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="font-medium">Initiated by:</span>
                              <Badge variant="outline" className="ml-2">
                                {process.source.charAt(0).toUpperCase() + process.source.slice(1)}
                              </Badge>
                            </div>
                            <div>
                              <span className="font-medium">Created:</span>
                              <span className="ml-2">
                                {new Date(process.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-sm mb-2">
                              <span>Progress</span>
                              <span>{getProgressValue(process.status)}%</span>
                            </div>
                            <Progress value={getProgressValue(process.status)} className="h-2" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="validations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Professional Validations</CardTitle>
              <CardDescription>
                A-level professional validations (Lawyer A, Architect A)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {validations.length === 0 ? (
                <div className="text-center py-8">
                  <FileCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No validations found</p>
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
                              Professional ID: {validation.performed_by}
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

        <TabsContent value="txvk" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Transaction Validation Keys (TxVK)</CardTitle>
              <CardDescription>
                Blockchain-anchored validation keys for each process stage
              </CardDescription>
            </CardHeader>
            <CardContent>
              {txvks.length === 0 ? (
                <div className="text-center py-8">
                  <Coins className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No TxVK records found</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {txvks.map((txvk) => (
                    <Card key={txvk.id} className="border">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="font-mono text-lg font-semibold">
                              {txvk.txvk}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              Type: {txvk.subject_type.toUpperCase()}
                            </p>
                          </div>
                          <Badge variant="outline">
                            Validated
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium">Subject ID:</span>
                            <span className="ml-2 font-mono text-xs">
                              {txvk.subject_id}
                            </span>
                          </div>
                          <div>
                            <span className="font-medium">Created:</span>
                            <span className="ml-2">
                              {new Date(txvk.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lodgement" className="space-y-4">
          <REAMLodgementPanel />
        </TabsContent>

        <TabsContent value="offers" className="space-y-4">
          <REAMOfferGeneration />
        </TabsContent>

        <TabsContent value="tokenization" className="space-y-4">
          <REAMTokenizationEngine />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Intents</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{processes.length}</div>
                <p className="text-xs text-muted-foreground">
                  Tokenization submissions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Validations</CardTitle>
                <FileCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{validations.length}</div>
                <p className="text-xs text-muted-foreground">
                  Professional reviews
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">TxVK Generated</CardTitle>
                <Coins className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{txvks.length}</div>
                <p className="text-xs text-muted-foreground">
                  Blockchain validations
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>REAM Protocol Status</CardTitle>
              <CardDescription>
                Real-time overview of the complete tokenization pipeline
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-lg font-semibold mb-2">Active Tokenization Processes</div>
                  <div className="text-3xl font-bold text-primary">{processes.length}</div>
                </div>
                
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="p-4 border rounded-lg">
                    <div className="text-sm font-medium text-muted-foreground">Pending Review</div>
                    <div className="text-2xl font-bold">
                      {processes.filter(p => p.status === 'pending').length}
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <div className="text-sm font-medium text-muted-foreground">Validated</div>
                    <div className="text-2xl font-bold text-green-600">
                      {validations.filter(v => v.status === 'ok').length}
                    </div>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <div className="text-sm font-medium text-muted-foreground">Transaction Keys</div>
                    <div className="text-2xl font-bold text-blue-600">
                      {txvks.length}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}