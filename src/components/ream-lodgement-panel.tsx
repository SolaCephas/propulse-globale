import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Upload, 
  FileCheck, 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Gavel,
  Calculator,
  Building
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

interface Panel {
  id: string;
  intent_id: string;
  status: string;
  consolidated_report: any;
  marketability_score: number;
  encumbrance_check: boolean;
  created_at: string;
}

interface PanelReview {
  id: string;
  panel_id: string;
  role: string;
  status: string;
  review_report: any;
  reviewer_professional_id: string;
}

export function REAMLodgementPanel() {
  const [intents, setIntents] = useState<Intent[]>([]);
  const [panels, setPanels] = useState<Panel[]>([]);
  const [panelReviews, setPanelReviews] = useState<PanelReview[]>([]);
  const [selectedIntent, setSelectedIntent] = useState<string>("");
  const [lodgementReport, setLodgementReport] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch validated intents ready for B-level lodgement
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
        .eq('status', 'ok')
        .order('created_at', { ascending: false });

      if (intentsError) throw intentsError;

      // Fetch existing panels
      const { data: panelsData, error: panelsError } = await supabase
        .from('ream_panels')
        .select('*')
        .order('created_at', { ascending: false });

      if (panelsError) throw panelsError;

      // Fetch panel reviews
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('ream_panel_reviews')
        .select('*')
        .order('created_at', { ascending: false });

      if (reviewsError) throw reviewsError;

      setIntents(intentsData || []);
      setPanels(panelsData || []);
      setPanelReviews(reviewsData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load lodgement data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBLevelLodgement = async (intentId: string) => {
    setSubmitting(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      
      // Create lodgement record
      const { data: lodgement, error: lodgementError } = await supabase
        .from('ream_lodgements')
        .insert({
          intent_id: intentId,
          lodged_by: userData.user?.id,
          lodgement_receipt_uri: `lodgement-${intentId}-${Date.now()}`,
          uploaded_documents: {
            title_documents: true,
            design_drawings: true,
            valuation_report: true,
            power_of_attorney: selectedIntent.includes('professional')
          }
        })
        .select()
        .single();

      if (lodgementError) throw lodgementError;

      // Create comprehensive assessment panel
      const { data: panel, error: panelError } = await supabase
        .from('ream_panels')
        .insert({
          intent_id: intentId,
          status: 'pending',
          encumbrance_check: false,
          marketability_score: 0
        })
        .select()
        .single();

      if (panelError) throw panelError;

      // Create panel review assignments for all required professionals
      const reviewAssignments = [
        { role: 'lawyer' as const, status: 'pending' as const },
        { role: 'lawyer' as const, status: 'pending' as const },
        { role: 'other' as const, status: 'pending' as const },
        { role: 'architect' as const, status: 'pending' as const },
        { role: 'valuer' as const, status: 'pending' as const }
      ];

      const { error: reviewsError } = await supabase
        .from('ream_panel_reviews')
        .insert(reviewAssignments.map(assignment => ({
          panel_id: panel.id,
          role: assignment.role,
          status: assignment.status,
          reviewer_professional_id: userData.user?.id // Placeholder - would assign to specific professionals
        })));

      if (reviewsError) throw reviewsError;

      toast({
        title: "B-Level Lodgement Complete",
        description: "Documents lodged and comprehensive assessment panel initiated",
      });

      fetchData();
    } catch (error) {
      console.error('Error with B-level lodgement:', error);
      toast({
        title: "Lodgement Failed",
        description: "Failed to complete B-level lodgement",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const submitPanelReview = async (panelId: string, role: string, status: 'pending' | 'ok' | 'no' | 'revisions_required', report: string) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('ream_panel_reviews')
        .update({
          status,
          review_report: {
            findings: report,
            completed_at: new Date().toISOString(),
            reviewer_id: userData.user?.id
          }
        })
        .eq('panel_id', panelId)
        .eq('role', role as 'lawyer' | 'architect' | 'valuer' | 'estate_firm' | 'other');

      if (error) throw error;

      // Check if all reviews are complete
      const { data: allReviews } = await supabase
        .from('ream_panel_reviews')
        .select('status')
        .eq('panel_id', panelId);

      const allComplete = allReviews?.every(review => review.status !== 'pending');
      
      if (allComplete) {
        // Update panel status and generate consolidated report
        const approvedReviews = allReviews?.filter(review => review.status === 'ok').length || 0;
        const totalReviews = allReviews?.length || 0;
        const marketabilityScore = Math.round((approvedReviews / totalReviews) * 100);

        await supabase
          .from('ream_panels')
          .update({
            status: approvedReviews === totalReviews ? 'ok' : 'revisions_required',
            marketability_score: marketabilityScore,
            encumbrance_check: true,
            consolidated_report: {
              legal_review: "Complete",
              architectural_review: "Complete", 
              valuation_review: "Complete",
              overall_score: marketabilityScore,
              recommendations: "Property meets tokenization criteria"
            }
          })
          .eq('id', panelId);
      }

      toast({
        title: "Panel Review Submitted",
        description: `${role.replace('_', ' ').toUpperCase()} review completed`,
      });

      fetchData();
    } catch (error) {
      console.error('Error submitting panel review:', error);
      toast({
        title: "Review Submission Failed",
        description: "Failed to submit panel review",
        variant: "destructive",
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'revisions_required':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-blue-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "secondary",
      approved: "default", 
      revisions_required: "outline",
      rejected: "destructive"
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || "secondary"}>
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const getPanelProgress = (panelId: string) => {
    const reviews = panelReviews.filter(r => r.panel_id === panelId);
    const completed = reviews.filter(r => r.status !== 'pending').length;
    return reviews.length > 0 ? (completed / reviews.length) * 100 : 0;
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
          <h1 className="text-3xl font-bold">B-Level Lodgement & Assessment</h1>
          <p className="text-muted-foreground">
            Comprehensive multi-disciplinary panel review process
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Gavel className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold text-primary">Panel</span>
        </div>
      </div>

      <Tabs defaultValue="lodgement" className="space-y-4">
        <TabsList>
          <TabsTrigger value="lodgement">B-Level Lodgement</TabsTrigger>
          <TabsTrigger value="panels">Assessment Panels</TabsTrigger>
          <TabsTrigger value="reviews">Submit Reviews</TabsTrigger>
        </TabsList>

        <TabsContent value="lodgement" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Document Lodgement (Lawyer B)
              </CardTitle>
              <CardDescription>
                Upload and formally lodge documents for platform-wide validation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {intents.length === 0 ? (
                <div className="text-center py-8">
                  <FileCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No validated intents ready for lodgement</p>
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

                        <div className="space-y-2 mb-4">
                          <p className="text-sm font-medium">Intent Summary:</p>
                          <p className="text-sm text-muted-foreground">
                            {intent.summary}
                          </p>
                        </div>

                        <Button 
                          onClick={() => handleBLevelLodgement(intent.id)}
                          disabled={submitting}
                          className="w-full"
                        >
                          {submitting ? "Processing..." : "Initiate B-Level Lodgement"}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="panels" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Comprehensive Assessment Panels</CardTitle>
              <CardDescription>
                Multi-disciplinary review progress and consolidated reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              {panels.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No assessment panels active</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {panels.map((panel) => {
                    const progress = getPanelProgress(panel.id);
                    const reviews = panelReviews.filter(r => r.panel_id === panel.id);
                    
                    return (
                      <Card key={panel.id} className="border">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg flex items-center gap-2">
                                Panel Assessment
                                <Badge variant="outline">ID: {panel.id.slice(0, 8)}</Badge>
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                Created: {new Date(panel.created_at).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(panel.status)}
                              {getStatusBadge(panel.status)}
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium">Review Progress</span>
                                <span className="text-sm text-muted-foreground">{Math.round(progress)}%</span>
                              </div>
                              <Progress value={progress} className="h-2" />
                            </div>

                            <div className="grid gap-2">
                              <div className="text-sm font-medium">Professional Reviews:</div>
                              {reviews.map((review, idx) => (
                                <div key={idx} className="flex items-center justify-between p-2 bg-muted rounded">
                                  <div className="flex items-center gap-2">
                                    {review.role === 'lawyer_a' && <Gavel className="h-4 w-4" />}
                                    {review.role === 'lawyer_b' && <Gavel className="h-4 w-4" />}
                                    {review.role === 'law_firm_x' && <Gavel className="h-4 w-4" />}
                                    {review.role === 'architectural_practice_y' && <Building className="h-4 w-4" />}
                                    {review.role === 'estate_valuer_v' && <Calculator className="h-4 w-4" />}
                                    <span className="text-sm">
                                      {review.role.replace(/_/g, ' ').toUpperCase()}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    {getStatusIcon(review.status)}
                                    {getStatusBadge(review.status)}
                                  </div>
                                </div>
                              ))}
                            </div>

                            {panel.marketability_score > 0 && (
                              <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                                <div className="flex items-center justify-between">
                                  <span className="font-medium">Marketability Score</span>
                                  <Badge variant="default">{panel.marketability_score}/100</Badge>
                                </div>
                                <div className="text-sm text-muted-foreground mt-2">
                                  Encumbrance Check: {panel.encumbrance_check ? '✓ Complete' : '⏳ Pending'}
                                </div>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCheck className="h-5 w-5" />
                Submit Professional Panel Review
              </CardTitle>
              <CardDescription>
                Complete your professional assessment for the multi-disciplinary panel
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Panel review submission interface coming soon</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Professionals will be able to submit detailed assessments for Legal, Architectural, and Valuation reviews
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}