import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Plus, Loader2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface InvestmentProject {
  id: string;
  title: string;
  description: string;
  project_type: string;
  property_type: string;
  location: string;
  target_funding: number;
  current_funding: number;
  status: string;
  expected_roi: number;
}

export function InvestmentProjectsAdmin() {
  const [projects, setProjects] = useState<InvestmentProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project_type: 'development',
    property_type: 'residential',
    location: '',
    target_funding: '',
    expected_roi: '',
    project_duration_months: '',
    total_shares: '',
    rt_price_per_share: ''
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchProjects();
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
      toast({
        title: "Error",
        description: "Failed to load investment projects",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from('investment_projects')
        .insert({
          title: formData.title,
          description: formData.description,
          project_type: formData.project_type,
          property_type: formData.property_type,
          location: formData.location,
          target_funding: parseFloat(formData.target_funding),
          expected_roi: parseFloat(formData.expected_roi),
          project_duration_months: parseInt(formData.project_duration_months),
          total_shares: parseFloat(formData.total_shares),
          available_shares: parseFloat(formData.total_shares),
          rt_price_per_share: parseFloat(formData.rt_price_per_share),
          status: 'open'
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Investment project created successfully",
      });

      // Reset form
      setFormData({
        title: '',
        description: '',
        project_type: 'development',
        property_type: 'residential',
        location: '',
        target_funding: '',
        expected_roi: '',
        project_duration_months: '',
        total_shares: '',
        rt_price_per_share: ''
      });

      fetchProjects();
    } catch (error: any) {
      console.error('Error creating project:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create project",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create Investment Project</CardTitle>
          <CardDescription>
            Add new real estate investment opportunities for investors
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Project Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="project_type">Project Type</Label>
                <Select
                  value={formData.project_type}
                  onValueChange={(value) => setFormData({...formData, project_type: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="development">Development</SelectItem>
                    <SelectItem value="ereit">eREIT</SelectItem>
                    <SelectItem value="joint_venture">Joint Venture</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="property_type">Property Type</Label>
                <Select
                  value={formData.property_type}
                  onValueChange={(value) => setFormData({...formData, property_type: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="residential">Residential</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                    <SelectItem value="industrial">Industrial</SelectItem>
                    <SelectItem value="mixed_use">Mixed Use</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="target_funding">Target Funding (USD)</Label>
                <Input
                  id="target_funding"
                  type="number"
                  value={formData.target_funding}
                  onChange={(e) => setFormData({...formData, target_funding: e.target.value})}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="expected_roi">Expected ROI (%)</Label>
                <Input
                  id="expected_roi"
                  type="number"
                  step="0.1"
                  value={formData.expected_roi}
                  onChange={(e) => setFormData({...formData, expected_roi: e.target.value})}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="project_duration_months">Duration (Months)</Label>
                <Input
                  id="project_duration_months"
                  type="number"
                  value={formData.project_duration_months}
                  onChange={(e) => setFormData({...formData, project_duration_months: e.target.value})}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="total_shares">Total Shares</Label>
                <Input
                  id="total_shares"
                  type="number"
                  value={formData.total_shares}
                  onChange={(e) => setFormData({...formData, total_shares: e.target.value})}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="rt_price_per_share">RT Price per Share</Label>
                <Input
                  id="rt_price_per_share"
                  type="number"
                  step="0.01"
                  value={formData.rt_price_per_share}
                  onChange={(e) => setFormData({...formData, rt_price_per_share: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={4}
                required
              />
            </div>

            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Project
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Projects</CardTitle>
          <CardDescription>
            Manage all investment projects
          </CardDescription>
        </CardHeader>
        <CardContent>
          {projects.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Current</TableHead>
                  <TableHead>ROI</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell className="font-medium">{project.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {project.project_type.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>{project.location}</TableCell>
                    <TableCell>${(project.target_funding / 1000).toFixed(0)}K</TableCell>
                    <TableCell>${(project.current_funding / 1000).toFixed(0)}K</TableCell>
                    <TableCell>{project.expected_roi}%</TableCell>
                    <TableCell>
                      <Badge 
                        variant={project.status === 'open' ? 'default' : 'secondary'}
                      >
                        {project.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No projects created yet</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
