import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { 
  DollarSign, 
  TrendingUp, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock,
  AlertTriangle,
  Calculator,
  Sparkles,
  Shield
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Panel {
  id: string;
  intent_id: string;
  status: string;
  consolidated_report: any;
  marketability_score: number;
  encumbrance_check: boolean;
  created_at: string;
  intent?: {
    property_id: string;
    summary: string;
    property?: {
      title: string;
      address: string;
      city: string;
      country: string;
      estimated_value: number;
    };
  };
}

interface Offer {
  id: string;
  intent_id: string;
  offer_amount: number;
  offer_currency: string;
  status: string;
  terms: any;
  expires_at: string;
  created_at: string;
}

export function REAMOfferGeneration() {
  const [approvedPanels, setApprovedPanels] = useState<Panel[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [selectedPanel, setSelectedPanel] = useState<Panel | null>(null);
  const [generatingOffer, setGeneratingOffer] = useState(false);
  const [acceptingOffer, setAcceptingOffer] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch approved panels ready for offer generation
      const { data: panelsData, error: panelsError } = await supabase
        .from('ream_panels')
        .select(`
          *,
          intent:ream_intents(
            property_id,
            summary,
            property:properties(
              title,
              address,
              city,
              country,
              estimated_value
            )
          )
        `)
        .eq('status', 'approved')
        .order('created_at', { ascending: false });

      if (panelsError) throw panelsError;

      // Fetch existing offers
      const { data: offersData, error: offersError } = await supabase
        .from('ream_offers')
        .select('*')
        .order('created_at', { ascending: false });

      if (offersError) throw offersError;

      setApprovedPanels(panelsData || []);
      setOffers(offersData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load offer generation data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const generateAIBasedOffer = async (panel: Panel) => {
    setGeneratingOffer(true);
    setSelectedPanel(panel);
    
    try {
      const { data: userData } = await supabase.auth.getUser();
      
      // AI-based offer calculation (simplified)
      const propertyValue = panel.intent?.property?.estimated_value || 0;
      const marketabilityFactor = panel.marketability_score / 100;
      const riskAdjustment = panel.encumbrance_check ? 0.95 : 0.85;
      
      const baseOffer = propertyValue * marketabilityFactor * riskAdjustment;
      const platformFee = baseOffer * 0.025; // 2.5% platform fee
      const finalOffer = baseOffer - platformFee;

      // Generate offer terms
      const offerTerms = {
        tokenization_percentage: 80, // 80% of property value tokenized
        token_supply: Math.floor(finalOffer / 100), // $100 per token
        minimum_investment: 1000,
        expected_roi: "8-12% annually",
        rental_yield_sharing: "70% to token holders, 30% to platform",
        management_fee: "2% annually",
        exit_options: ["Secondary market trading", "Buyback after 5 years"],
        legal_structure: "Property Trust with Token Representation",
        compliance: ["SEC Registration", "KYC/AML Requirements"],
        risk_factors: [
          "Market volatility",
          "Liquidity risk", 
          "Regulatory changes",
          "Property management risks"
        ]
      };

      // Create offer record
      const { data: offer, error: offerError } = await supabase
        .from('ream_offers')
        .insert({
          intent_id: panel.intent_id,
          generated_by: userData.user?.id,
          offer_amount: Math.round(finalOffer),
          offer_currency: 'USD',
          status: 'pending',
          terms: offerTerms,
          expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
        })
        .select()
        .single();

      if (offerError) throw offerError;

      toast({
        title: "Offer Generated",
        description: `AI-generated offer of $${Math.round(finalOffer).toLocaleString()} created`,
      });

      fetchData();
    } catch (error) {
      console.error('Error generating offer:', error);
      toast({
        title: "Offer Generation Failed", 
        description: "Failed to generate tokenization offer",
        variant: "destructive",
      });
    } finally {
      setGeneratingOffer(false);
      setSelectedPanel(null);
    }
  };

  const handleAcceptOffer = async (offerId: string) => {
    setAcceptingOffer(offerId);
    
    try {
      const { data: userData } = await supabase.auth.getUser();
      
      // Update offer status to accepted
      const { error: offerError } = await supabase
        .from('ream_offers')
        .update({ status: 'accepted' })
        .eq('id', offerId);

      if (offerError) throw offerError;

      // Create smart contract record
      const { data: contract, error: contractError } = await supabase
        .from('ream_contracts')
        .insert({
          offer_id: offerId,
          status: 'draft',
          terms: {
            execution_type: 'automatic',
            blockchain: 'Ethereum',
            contract_standard: 'ERC-1155',
            governance_rights: true,
            voting_mechanism: 'Token-based',
            created_by: userData.user?.id
          }
        })
        .select()
        .single();

      if (contractError) throw contractError;

      toast({
        title: "Offer Accepted",
        description: "Smart contract creation initiated",
      });

      fetchData();
    } catch (error) {
      console.error('Error accepting offer:', error);
      toast({
        title: "Acceptance Failed",
        description: "Failed to accept tokenization offer", 
        variant: "destructive",
      });
    } finally {
      setAcceptingOffer("");
    }
  };

  const handleRejectOffer = async (offerId: string) => {
    try {
      const { error } = await supabase
        .from('ream_offers')
        .update({ status: 'rejected' })
        .eq('id', offerId);

      if (error) throw error;

      toast({
        title: "Offer Rejected",
        description: "Tokenization offer has been declined",
      });

      fetchData();
    } catch (error) {
      console.error('Error rejecting offer:', error);
      toast({
        title: "Rejection Failed",
        description: "Failed to reject offer",
        variant: "destructive",
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'expired':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-blue-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "secondary",
      accepted: "default",
      rejected: "destructive", 
      expired: "outline"
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants] || "secondary"}>
        {status.toUpperCase()}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="grid gap-4">
          {[1, 2].map((i) => (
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
          <h1 className="text-3xl font-bold">Offer Generation & Decision</h1>
          <p className="text-muted-foreground">
            AI-powered tokenization offers based on panel assessments
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Sparkles className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold text-primary">AI Offers</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Approved Panels Ready for Offer Generation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Generate Offers
            </CardTitle>
            <CardDescription>
              Approved panels ready for AI-generated tokenization offers
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {approvedPanels.length === 0 ? (
              <div className="text-center py-8">
                <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No approved panels ready for offers</p>
              </div>
            ) : (
              <div className="space-y-4">
                {approvedPanels.map((panel) => (
                  <Card key={panel.id} className="border">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold">
                            {panel.intent?.property?.title || 'Property Tokenization'}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {panel.intent?.property?.address}, {panel.intent?.property?.city}
                          </p>
                          <p className="text-sm font-medium text-green-600 mt-1">
                            Est. Value: ${panel.intent?.property?.estimated_value?.toLocaleString() || 'N/A'}
                          </p>
                        </div>
                        <Badge variant="default">Score: {panel.marketability_score}/100</Badge>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="text-xs text-muted-foreground">Panel Assessment</div>
                        <Progress value={panel.marketability_score} className="h-2" />
                        <div className="flex items-center gap-4 text-sm">
                          <span className="flex items-center gap-1">
                            <CheckCircle className="h-3 w-3 text-green-500" />
                            Marketability: {panel.marketability_score}%
                          </span>
                          <span className="flex items-center gap-1">
                            {panel.encumbrance_check ? (
                              <CheckCircle className="h-3 w-3 text-green-500" />
                            ) : (
                              <AlertTriangle className="h-3 w-3 text-yellow-500" />
                            )}
                            Encumbrance Check
                          </span>
                        </div>
                      </div>

                      <Button 
                        onClick={() => generateAIBasedOffer(panel)}
                        disabled={generatingOffer && selectedPanel?.id === panel.id}
                        className="w-full"
                        size="sm"
                      >
                        {generatingOffer && selectedPanel?.id === panel.id ? (
                          "Generating..."
                        ) : (
                          "Generate AI Offer"
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Generated Offers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Tokenization Offers
            </CardTitle>
            <CardDescription>
              Generated offers awaiting owner decision
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {offers.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No offers generated yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {offers.map((offer) => (
                  <Card key={offer.id} className="border">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">
                            ${offer.offer_amount.toLocaleString()} {offer.offer_currency}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            Expires: {new Date(offer.expires_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(offer.status)}
                          {getStatusBadge(offer.status)}
                        </div>
                      </div>

                      {offer.terms && (
                        <div className="space-y-3 mb-4">
                          <Separator />
                          <div className="grid gap-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Tokenization:</span>
                              <span>{offer.terms.tokenization_percentage}% of property value</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Token Supply:</span>
                              <span>{offer.terms.token_supply?.toLocaleString()} tokens</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Expected ROI:</span>
                              <span className="text-green-600">{offer.terms.expected_roi}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Management Fee:</span>
                              <span>{offer.terms.management_fee}</span>
                            </div>
                          </div>
                          
                          {offer.terms.risk_factors && (
                            <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg">
                              <div className="flex items-start gap-2">
                                <Shield className="h-4 w-4 text-amber-500 mt-0.5" />
                                <div>
                                  <div className="text-sm font-medium">Risk Factors</div>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    {offer.terms.risk_factors.slice(0, 2).join(', ')}
                                    {offer.terms.risk_factors.length > 2 && '...'}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {offer.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button 
                            onClick={() => handleAcceptOffer(offer.id)}
                            disabled={acceptingOffer === offer.id}
                            className="flex-1"
                            size="sm"
                          >
                            {acceptingOffer === offer.id ? "Accepting..." : "Accept Offer"}
                          </Button>
                          <Button 
                            onClick={() => handleRejectOffer(offer.id)}
                            variant="outline"
                            className="flex-1"
                            size="sm"
                          >
                            Reject
                          </Button>
                        </div>
                      )}

                      <div className="mt-3 text-xs text-muted-foreground">
                        Generated: {new Date(offer.created_at).toLocaleDateString()}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}