export interface Property {
  id: string;
  name: string;
  description: string;
  location: {
    address: string;
    city: string;
    country: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  type: 'Residential' | 'Commercial' | 'Industrial' | 'Land' | 'Mixed-Use' | 'Hospitality';
  images: string[];
  tokenization: {
    isTokenized: boolean;
    totalTokens: number;
    availableTokens: number;
    tokenPrice: number;
    currency: string;
    contractAddress?: string;
  };
  financials: {
    totalValue: number;
    estimatedYield: number;
    monthlyRent?: number;
    expenses?: number;
    lastValuation: Date;
  };
  documents: {
    titleDeed?: string;
    survey?: string;
    inspection?: string;
    insurance?: string;
  };
  verification: {
    isVerified: boolean;
    verifiedBy?: string;
    verificationDate?: Date;
  };
  status: 'Available' | 'Fully Funded' | 'Under Review' | 'Sold';
  createdAt: Date;
  updatedAt: Date;
}

export interface PropertyFilter {
  type?: string[];
  location?: string;
  priceRange?: {
    min: number;
    max: number;
  };
  yieldRange?: {
    min: number;
    max: number;
  };
  tokenizedOnly?: boolean;
  verifiedOnly?: boolean;
}