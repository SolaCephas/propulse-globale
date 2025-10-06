import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Building, MapPin, Calendar, TrendingUp, DollarSign, Download, MapIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Link } from "react-router-dom";

interface InvestmentProject {
  id: string;
  title: string;
  description: string;
  project_type: string;
  property_type: string;
  location: string;
  target_funding: number;
  current_funding: number;
  rt_price_per_share: number;
  total_shares: number;
  available_shares: number;
  expected_roi: number;
  project_duration_months: number;
  status: string;
  prospectus_url: string;
}

interface UserWallet {
  balance_rt: number;
}

export function InvestmentProjectsSection() {
  const [projects, setProjects] = useState<InvestmentProject[]>([]);
  const [wallet, setWallet] = useState<UserWallet | null>(null);
  const [loading, setLoading] = useState(true);
  const [investmentAmount, setInvestmentAmount] = useState("");
  const [selectedProject, setSelectedProject] = useState<InvestmentProject | null>(null);
  const [investmentLoading, setInvestmentLoading] = useState(false);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchProjects();
    fetchWallet();
  }, []);

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('investment_projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
      toast.error('Failed to load investment projects');
    } finally {
      setLoading(false);
    }
  };

  const fetchWallet = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: walletData, error } = await supabase
          .from('wallets')
          .select('balance_rt')
          .eq('user_id', user.id)
          .single();

        if (error && error.code !== 'PGRST116') throw error;
        setWallet(walletData);
      }
    } catch (error) {
      console.error('Error fetching wallet:', error);
    }
  };

  const handleInvestment = async () => {
    if (!selectedProject || !wallet || !investmentAmount) return;

    const rtAmount = parseFloat(investmentAmount);
    const shares = Math.floor(rtAmount / selectedProject.rt_price_per_share);

    if (rtAmount > wallet.balance_rt) {
      toast.error('Insufficient RT balance');
      return;
    }

    if (shares > selectedProject.available_shares) {
      toast.error('Not enough shares available');
      return;
    }

    setInvestmentLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Create project investment record
      const { error: investmentError } = await supabase
        .from('project_investments')
        .insert({
          investor_id: user.id,
          project_id: selectedProject.id,
          shares_purchased: shares,
          rt_amount: rtAmount,
          purchase_price_per_share: selectedProject.rt_price_per_share
        });

      if (investmentError) throw investmentError;

      // Update wallet
      const { error: walletError } = await supabase
        .from('wallets')
        .update({
          balance_rt: wallet.balance_rt - rtAmount
        })
        .eq('user_id', user.id);

      if (walletError) throw walletError;

      // Update project funding
      const { error: projectError } = await supabase
        .from('investment_projects')
        .update({
          current_funding: selectedProject.current_funding + rtAmount,
          available_shares: selectedProject.available_shares - shares
        })
        .eq('id', selectedProject.id);

      if (projectError) throw projectError;

      toast.success(`Successfully invested ${rtAmount} RT for ${shares} shares`);
      setInvestmentAmount("");
      setSelectedProject(null);
      fetchProjects();
      fetchWallet();
    } catch (error) {
      console.error('Error making investment:', error);
      toast.error('Failed to complete investment');
    } finally {
      setInvestmentLoading(false);
    }
  };

  const filteredProjects = projects.filter(project => {
    if (filter === "all") return true;
    return project.project_type === filter;
  });

  const getProjectTypeColor = (type: string) => {
    switch (type) {
      case 'development': return 'bg-blue-500';
      case 'ereit': return 'bg-green-500';
      case 'joint_venture': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-500';
      case 'funded': return 'bg-blue-500';
      case 'active': return 'bg-yellow-500';
      case 'completed': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-64 bg-muted animate-pulse rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Investment Projects</h2>
          <p className="text-muted-foreground">
            Explore REAM-driven developments, eREITs, and joint ventures
          </p>
        </div>
        {wallet && (
          <Badge variant="secondary" className="text-lg px-4 py-2">
            {wallet.balance_rt.toFixed(2)} RT Available
          </Badge>
        )}
      </div>

      {/* Filter Tabs */}
      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList>
          <TabsTrigger value="all">All Projects</TabsTrigger>
          <TabsTrigger value="development">Developments</TabsTrigger>
          <TabsTrigger value="ereit">eREITs</TabsTrigger>
          <TabsTrigger value="joint_venture">Joint Ventures</TabsTrigger>
        </TabsList>

        <TabsContent value={filter} className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => {
              const fundingProgress = (project.current_funding / project.target_funding) * 100;
              const sharesRemaining = project.available_shares;
              
              return (
                <Card key={project.id} className="flex flex-col">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-lg">{project.title}</CardTitle>
                        <div className="flex items-center space-x-2">
                          <Badge className={getProjectTypeColor(project.project_type)}>
                            {project.project_type.replace('_', ' ')}
                          </Badge>
                          <Badge variant="outline" className={getStatusColor(project.status)}>
                            {project.status}
                          </Badge>
                        </div>
                      </div>
                      <Building className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </CardHeader>
                  
                  <CardContent className="flex-grow space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {project.description}
                    </p>
                    
                    <div className="space-y-2">
                      <div className="flex items-center text-sm">
                        <MapPin className="h-4 w-4 mr-2" />
                        {project.location}
                      </div>
                      <div className="flex items-center text-sm">
                        <Calendar className="h-4 w-4 mr-2" />
                        {project.project_duration_months} months
                      </div>
                      <div className="flex items-center text-sm">
                        <TrendingUp className="h-4 w-4 mr-2" />
                        {project.expected_roi}% expected ROI
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Funding Progress</span>
                        <span>{fundingProgress.toFixed(1)}%</span>
                      </div>
                      <Progress value={fundingProgress} className="h-2" />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>${(project.current_funding / 1000000).toFixed(1)}M raised</span>
                        <span>${(project.target_funding / 1000000).toFixed(1)}M target</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Price per Share</span>
                        <p className="font-semibold">{project.rt_price_per_share} RT</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Shares Available</span>
                        <p className="font-semibold">{sharesRemaining.toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" className="flex-1">
                            <Download className="h-4 w-4 mr-2" />
                            Prospectus
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>{project.title} - Investment Prospectus</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                              Download the detailed investment prospectus for comprehensive project information.
                            </p>
                            <Button className="w-full">
                              <Download className="h-4 w-4 mr-2" />
                              Download PDF Prospectus
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>

                      {project.status === 'open' && wallet && (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              size="sm" 
                              className="flex-1"
                              onClick={() => setSelectedProject(project)}
                            >
                              Invest
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Invest in {project.title}</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <Label htmlFor="investment-amount">RT Amount</Label>
                                <Input
                                  id="investment-amount"
                                  type="number"
                                  placeholder="Enter RT amount"
                                  value={investmentAmount}
                                  onChange={(e) => setInvestmentAmount(e.target.value)}
                                />
                                {investmentAmount && (
                                  <p className="text-sm text-muted-foreground">
                                    You will receive: {Math.floor(parseFloat(investmentAmount) / project.rt_price_per_share)} shares
                                  </p>
                                )}
                              </div>
                              <Button 
                                onClick={handleInvestment}
                                disabled={!investmentAmount || investmentLoading}
                                className="w-full"
                              >
                                {investmentLoading ? "Processing..." : "Complete Investment"}
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}

                      <Link to={`/project/${project.id}/sales`}>
                        <Button variant="outline" className="w-full">
                          <MapIcon className="mr-2 h-4 w-4" />
                          View Sales Plan
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {filteredProjects.length === 0 && (
        <div className="text-center py-12">
          <Building className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Projects Found</h3>
          <p className="text-muted-foreground">
            {filter === "all" 
              ? "No investment projects are currently available."
              : `No ${filter.replace('_', ' ')} projects are currently available.`
            }
          </p>
        </div>
      )}
    </div>
  );
}