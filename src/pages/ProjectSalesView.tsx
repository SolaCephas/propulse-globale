import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Navbar } from '@/components/ui/navbar';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { InteractiveSitePlan } from '@/components/interactive-site-plan';
import { InteractiveFloorPlan } from '@/components/interactive-floor-plan';
import { ArrowLeft, Building2, MapIcon } from 'lucide-react';
import { toast } from 'sonner';

interface Project {
  id: string;
  title: string;
  description: string | null;
  location: string;
  project_type: string;
  property_type: string;
}

const ProjectSalesView = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasPlots, setHasPlots] = useState(false);
  const [hasUnits, setHasUnits] = useState(false);

  useEffect(() => {
    if (projectId) {
      fetchProject();
      checkAvailability();
    }
  }, [projectId]);

  const fetchProject = async () => {
    try {
      const { data, error } = await supabase
        .from('investment_projects')
        .select('*')
        .eq('id', projectId)
        .single();

      if (error) throw error;
      setProject(data);
    } catch (error) {
      console.error('Error fetching project:', error);
      toast.error('Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  const checkAvailability = async () => {
    try {
      const [plotsResult, unitsResult] = await Promise.all([
        supabase.from('plots').select('id', { count: 'exact', head: true }).eq('project_id', projectId),
        supabase.from('apartment_units').select('id', { count: 'exact', head: true }).eq('project_id', projectId),
      ]);

      setHasPlots((plotsResult.count ?? 0) > 0);
      setHasUnits((unitsResult.count ?? 0) > 0);
    } catch (error) {
      console.error('Error checking availability:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-12 w-64 mb-6" />
          <Skeleton className="h-[600px] w-full" />
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <Card className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Project Not Found</h2>
            <Button onClick={() => navigate('/')}>Return Home</Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => navigate('/')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Projects
        </Button>

        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">{project.title}</h1>
          <p className="text-muted-foreground text-lg">{project.location}</p>
          {project.description && (
            <p className="mt-4 text-foreground/80">{project.description}</p>
          )}
        </div>

        <Tabs defaultValue={hasPlots ? 'plots' : 'units'} className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            {hasPlots && (
              <TabsTrigger value="plots">
                <MapIcon className="mr-2 h-4 w-4" />
                Site Plan
              </TabsTrigger>
            )}
            {hasUnits && (
              <TabsTrigger value="units">
                <Building2 className="mr-2 h-4 w-4" />
                Floor Plans
              </TabsTrigger>
            )}
          </TabsList>

          {hasPlots && (
            <TabsContent value="plots">
              <InteractiveSitePlan projectId={projectId!} />
            </TabsContent>
          )}

          {hasUnits && (
            <TabsContent value="units">
              <InteractiveFloorPlan projectId={projectId!} />
            </TabsContent>
          )}

          {!hasPlots && !hasUnits && (
            <Card className="p-8 text-center">
              <h3 className="text-xl font-semibold mb-2">Coming Soon</h3>
              <p className="text-muted-foreground">
                Sales information for this project will be available soon.
              </p>
            </Card>
          )}
        </Tabs>
      </main>
    </div>
  );
};

export default ProjectSalesView;