import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { 
  Coins, 
  FileText, 
  CheckCircle, 
  Clock,
  AlertTriangle,
  Zap,
  Shield,
  Link,
  Trophy,
  BarChart3
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Contract {
  id: string;
  offer_id: string;
  status: string;
  terms: any;
  contract_address: string;
  contract_hash: string;
  executed_at: string;
  created_at: string;
  offer?: {
    intent_id: string;
    offer_amount: number;
    offer_currency: string;
    terms: any;
  };
}

interface Token {
  id: string;
  property_id: string;
  owner_id: string;
  token_identifier: string;
  status: string;
  contract_id: string;
  token_metadata: any;
  minted_at: string;
}

interface TxVK {
  id: string;
  txvk: string;
  subject_type: string;
  subject_id: string;
  metadata: any;
  created_at: string;
}

export function REAMTokenizationEngine() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [tokens, setTokens] = useState<Token[]>([]);
  const [txvks, setTxvks] = useState<TxVK[]>([]);
  const [executingContract, setExecutingContract] = useState<string>("");
  const [mintingToken, setMintingToken] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch contracts ready for execution
      const { data: contractsData, error: contractsError } = await supabase
        .from('ream_contracts')
        .select(`
          *,
          offer:ream_offers(
            intent_id,
            offer_amount,
            offer_currency,
            terms
          )
        `)
        .order('created_at', { ascending: false });

      if (contractsError) throw contractsError;

      // Fetch existing tokens
      const { data: tokensData, error: tokensError } = await supabase
        .from('ream_tokens')
        .select('*')
        .order('minted_at', { ascending: false });

      if (tokensError) throw tokensError;

      // Fetch transaction validation keys
      const { data: txvkData, error: txvkError } = await supabase
        .from('ream_txvk')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (txvkError) throw txvkError;

      setContracts(contractsData || []);
      setTokens(tokensData || []);
      setTxvks(txvkData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load tokenization data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const executeSmartContract = async (contractId: string) => {
    setExecutingContract(contractId);
    
    try {
      // Simulate smart contract deployment and execution
      const contractAddress = `0x${Math.random().toString(16).substr(2, 40)}`;
      const contractHash = `0x${Math.random().toString(16).substr(2, 64)}`;
      
      const { error: contractError } = await supabase
        .from('ream_contracts')
        .update({
          status: 'executed',
          contract_address: contractAddress,
          contract_hash: contractHash,
          executed_at: new Date().toISOString()
        })
        .eq('id', contractId);

      if (contractError) throw contractError;

      toast({
        title: "Smart Contract Executed",
        description: `Contract deployed at ${contractAddress.slice(0, 10)}...`,
      });

      fetchData();
    } catch (error) {
      console.error('Error executing contract:', error);
      toast({
        title: "Contract Execution Failed",
        description: "Failed to execute smart contract",
        variant: "destructive",
      });
    } finally {
      setExecutingContract("");
    }
  };

  const mintPropertyToken = async (contractId: string) => {
    setMintingToken(contractId);
    
    try {
      const { data: userData } = await supabase.auth.getUser();
      
      // Find the contract and related offer
      const contract = contracts.find(c => c.id === contractId);
      if (!contract?.offer) {
        throw new Error('Contract or offer not found');
      }

      // Generate token identifier
      const tokenIdentifier = `REAM-${Date.now()}-${Math.random().toString(36).substr(2, 8).toUpperCase()}`;
      
      // Create token metadata
      const tokenMetadata = {
        standard: 'ERC-1155',
        name: `REAM Property Token`,
        symbol: 'RPT',
        tokenization_amount: contract.offer.offer_amount,
        total_supply: contract.offer.terms?.token_supply || 1000,
        contract_address: contract.contract_address,
        rights: {
          rental_income: true,
          voting_rights: true,
          transfer_rights: true,
          buyback_rights: true
        },
        compliance: {
          kyc_required: true,
          accredited_investor: false,
          geographic_restrictions: ['US', 'EU', 'UK']
        },
        created_at: new Date().toISOString()
      };

      // Mint token
      const { data: token, error: tokenError } = await supabase
        .from('ream_tokens')
        .insert({
          property_id: contract.offer.intent_id, // Using intent_id as property reference
          owner_id: userData.user?.id,
          token_identifier: tokenIdentifier,
          status: 'minted',
          contract_id: contractId,
          token_metadata: tokenMetadata
        })
        .select()
        .single();

      if (tokenError) throw tokenError;

      // Initialize custody record
      const { error: custodyError } = await supabase
        .from('ream_custody')
        .insert({
          token_id: token.id,
          held_by: 'REAM',
          custody_metadata: {
            custody_type: 'platform_managed',
            insurance_coverage: true,
            multi_sig_wallet: true,
            cold_storage: false
          }
        });

      if (custodyError) throw custodyError;

      toast({
        title: "Token Minted Successfully",
        description: `Token ${tokenIdentifier} has been created and added to portfolio`,
      });

      fetchData();
    } catch (error) {
      console.error('Error minting token:', error);
      toast({
        title: "Token Minting Failed",
        description: "Failed to mint property token",
        variant: "destructive",
      });
    } finally {
      setMintingToken("");
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'executed':
      case 'minted':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-blue-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      draft: "secondary",
      executed: "default",
      minted: "default",
      failed: "destructive"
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
          <h1 className="text-3xl font-bold">Tokenization Engine</h1>
          <p className="text-muted-foreground">
            Smart contract execution, token minting, and blockchain validation
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Zap className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold text-primary">Engine</span>
        </div>
      </div>

      <Tabs defaultValue="contracts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="contracts">Smart Contracts</TabsTrigger>
          <TabsTrigger value="tokens">Minted Tokens</TabsTrigger>
          <TabsTrigger value="txvk">Transaction Keys</TabsTrigger>
          <TabsTrigger value="custody">Custody Records</TabsTrigger>
        </TabsList>

        <TabsContent value="contracts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Smart Contract Execution
              </CardTitle>
              <CardDescription>
                Deploy and execute tokenization smart contracts on blockchain
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {contracts.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No contracts ready for execution</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {contracts.map((contract) => (
                    <Card key={contract.id} className="border">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg">
                              Contract #{contract.id.slice(0, 8)}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              Value: ${contract.offer?.offer_amount?.toLocaleString()} {contract.offer?.offer_currency}
                            </p>
                            {contract.contract_address && (
                              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                                <Link className="h-3 w-3" />
                                {contract.contract_address}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(contract.status)}
                            {getStatusBadge(contract.status)}
                          </div>
                        </div>

                        {contract.terms && (
                          <div className="space-y-2 mb-4">
                            <Separator />
                            <div className="grid gap-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Blockchain:</span>
                                <span>{contract.terms.blockchain || 'Ethereum'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Standard:</span>
                                <span>{contract.terms.contract_standard || 'ERC-1155'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Governance:</span>
                                <span>{contract.terms.governance_rights ? 'Enabled' : 'Disabled'}</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {contract.status === 'draft' && (
                          <Button 
                            onClick={() => executeSmartContract(contract.id)}
                            disabled={executingContract === contract.id}
                            className="w-full"
                          >
                            {executingContract === contract.id ? "Executing..." : "Execute Smart Contract"}
                          </Button>
                        )}

                        {contract.status === 'executed' && (
                          <Button 
                            onClick={() => mintPropertyToken(contract.id)}
                            disabled={mintingToken === contract.id}
                            className="w-full"
                            variant="secondary"
                          >
                            {mintingToken === contract.id ? "Minting..." : "Mint Property Token"}
                          </Button>
                        )}

                        <div className="mt-3 text-xs text-muted-foreground">
                          Created: {new Date(contract.created_at).toLocaleDateString()}
                          {contract.executed_at && (
                            <>
                              {' • '}
                              Executed: {new Date(contract.executed_at).toLocaleDateString()}
                            </>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tokens" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Coins className="h-5 w-5" />
                Minted Property Tokens
              </CardTitle>
              <CardDescription>
                Tokenized real estate assets with blockchain validation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {tokens.length === 0 ? (
                <div className="text-center py-8">
                  <Coins className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No tokens minted yet</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {tokens.map((token) => (
                    <Card key={token.id} className="border">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg flex items-center gap-2">
                              <Trophy className="h-5 w-5 text-yellow-500" />
                              {token.token_identifier}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              Token ID: {token.id.slice(0, 12)}...
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(token.status)}
                            {getStatusBadge(token.status)}
                          </div>
                        </div>

                        {token.token_metadata && (
                          <div className="space-y-3">
                            <Separator />
                            <div className="grid gap-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Standard:</span>
                                <span>{token.token_metadata.standard}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Total Supply:</span>
                                <span>{token.token_metadata.total_supply?.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Value:</span>
                                <span className="text-green-600">
                                  ${token.token_metadata.tokenization_amount?.toLocaleString()}
                                </span>
                              </div>
                            </div>

                            {token.token_metadata.rights && (
                              <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                                <div className="text-sm font-medium mb-2">Token Rights</div>
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                  {Object.entries(token.token_metadata.rights).map(([right, enabled]) => (
                                    <div key={right} className="flex items-center gap-1">
                                      {enabled ? (
                                        <CheckCircle className="h-3 w-3 text-green-500" />
                                      ) : (
                                        <Clock className="h-3 w-3 text-gray-400" />
                                      )}
                                      <span className="capitalize">
                                        {right.replace('_', ' ')}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="mt-4 text-xs text-muted-foreground">
                          Minted: {new Date(token.minted_at).toLocaleDateString()}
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
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Transaction Validation Keys
              </CardTitle>
              <CardDescription>
                Immutable audit trail of all tokenization process steps
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {txvks.length === 0 ? (
                <div className="text-center py-8">
                  <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No transaction keys recorded</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {txvks.map((txvk) => (
                    <Card key={txvk.id} className="border-l-4 border-l-primary">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="font-mono text-sm font-semibold">
                              {txvk.txvk}
                            </div>
                            <div className="text-sm text-muted-foreground mt-1">
                              Type: {txvk.subject_type} • Subject: {txvk.subject_id.slice(0, 8)}...
                            </div>
                            {txvk.metadata && (
                              <div className="text-xs text-muted-foreground mt-2">
                                {JSON.stringify(txvk.metadata, null, 0).slice(0, 100)}...
                              </div>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(txvk.created_at).toLocaleDateString()}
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

        <TabsContent value="custody" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Custody & Portfolio Management
              </CardTitle>
              <CardDescription>
                Token custody records and portfolio updates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Custody management interface coming soon</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Track token custody, insurance coverage, and portfolio updates
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}