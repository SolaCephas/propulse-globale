-- Create tables for interactive plot and apartment sales

-- Plot sales status enum
CREATE TYPE plot_status AS ENUM ('available', 'reserved', 'sold', 'not_released');

-- Plots table for land/lot sales
CREATE TABLE public.plots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.investment_projects(id) ON DELETE CASCADE,
  plot_number TEXT NOT NULL,
  status plot_status NOT NULL DEFAULT 'not_released',
  price_usd NUMERIC NOT NULL,
  area_sqm NUMERIC NOT NULL,
  plot_type TEXT, -- corner, standard, premium, etc.
  coordinates JSONB NOT NULL, -- SVG path coordinates for the plot shape
  features TEXT[], -- lake view, road frontage, etc.
  reserved_by UUID REFERENCES auth.users(id),
  reserved_at TIMESTAMP WITH TIME ZONE,
  sold_to UUID REFERENCES auth.users(id),
  sold_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(project_id, plot_number)
);

-- Apartment units table for floor plan sales
CREATE TABLE public.apartment_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.investment_projects(id) ON DELETE CASCADE,
  unit_number TEXT NOT NULL,
  floor_number INTEGER NOT NULL,
  status plot_status NOT NULL DEFAULT 'not_released',
  price_usd NUMERIC NOT NULL,
  bedrooms INTEGER NOT NULL,
  bathrooms NUMERIC NOT NULL,
  area_sqm NUMERIC NOT NULL,
  unit_type TEXT, -- studio, 1br, 2br, penthouse, etc.
  coordinates JSONB NOT NULL, -- SVG path coordinates for the unit on floor plan
  features TEXT[], -- balcony, sea view, parking, etc.
  floor_plan_url TEXT,
  reserved_by UUID REFERENCES auth.users(id),
  reserved_at TIMESTAMP WITH TIME ZONE,
  sold_to UUID REFERENCES auth.users(id),
  sold_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(project_id, unit_number)
);

-- Floor plans metadata
CREATE TABLE public.floor_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.investment_projects(id) ON DELETE CASCADE,
  floor_number INTEGER NOT NULL,
  floor_name TEXT NOT NULL, -- Ground Floor, 1st Floor, Penthouse, etc.
  svg_data TEXT NOT NULL, -- Base SVG for the floor
  total_units INTEGER NOT NULL DEFAULT 0,
  available_units INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(project_id, floor_number)
);

-- Enable RLS
ALTER TABLE public.plots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apartment_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.floor_plans ENABLE ROW LEVEL SECURITY;

-- RLS Policies for plots
CREATE POLICY "Everyone can view plots"
  ON public.plots FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage plots"
  ON public.plots FOR ALL
  USING (is_admin());

-- RLS Policies for apartment_units
CREATE POLICY "Everyone can view units"
  ON public.apartment_units FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage units"
  ON public.apartment_units FOR ALL
  USING (is_admin());

-- RLS Policies for floor_plans
CREATE POLICY "Everyone can view floor plans"
  ON public.floor_plans FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage floor plans"
  ON public.floor_plans FOR ALL
  USING (is_admin());

-- Indexes for performance
CREATE INDEX idx_plots_project_id ON public.plots(project_id);
CREATE INDEX idx_plots_status ON public.plots(status);
CREATE INDEX idx_apartment_units_project_id ON public.apartment_units(project_id);
CREATE INDEX idx_apartment_units_floor ON public.apartment_units(floor_number);
CREATE INDEX idx_apartment_units_status ON public.apartment_units(status);
CREATE INDEX idx_floor_plans_project_id ON public.floor_plans(project_id);

-- Triggers for updated_at
CREATE TRIGGER update_plots_updated_at
  BEFORE UPDATE ON public.plots
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_apartment_units_updated_at
  BEFORE UPDATE ON public.apartment_units
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_floor_plans_updated_at
  BEFORE UPDATE ON public.floor_plans
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to update available units count
CREATE OR REPLACE FUNCTION update_floor_available_units()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.floor_plans
  SET available_units = (
    SELECT COUNT(*) 
    FROM public.apartment_units 
    WHERE floor_number = NEW.floor_number 
      AND project_id = NEW.project_id 
      AND status = 'available'
  )
  WHERE project_id = NEW.project_id 
    AND floor_number = NEW.floor_number;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER update_floor_units_on_status_change
  AFTER INSERT OR UPDATE OF status ON public.apartment_units
  FOR EACH ROW
  EXECUTE FUNCTION update_floor_available_units();