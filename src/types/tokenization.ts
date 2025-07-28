export interface PropertyMetadata {
  // Asset Classification
  assetClass: 'Residential' | 'Commercial' | 'Industrial' | 'Land' | 'Mixed-Use' | 'REIT';
  subType?: string; // e.g., "Single Family", "Office Tower", "Warehouse"
  
  // Location Data (Vancouver-specific)
  address: {
    street: string;
    city: string;
    province: 'BC';
    postalCode: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  
  // Legal Documentation
  bcLandTitleNumber: string;
  pidNumber?: string; // Parcel Identifier
  legalDescription: string;
  zoning: string;
  
  // File References
  titleDocumentsHash: string; // IPFS hash
  surveyPlansHash?: string;
  designFilesHash?: string; // CAD/Revit/BIM
  environmentalReportsHash?: string;
  
  // Valuation & Financial
  currentValuationCAD: number;
  assessedValueCAD?: number;
  annualPropertyTaxes?: number;
  operatingExpenses?: number;
  netOperatingIncome?: number;
  
  // Fractional Ownership
  totalSupply: number; // Total number of fractional tokens
  minInvestmentCAD: number;
  
  // Professional Verification
  verifiedSurveyor: {
    address: string;
    bcLsNumber: string; // BC Land Surveyor license
    name: string;
  };
  
  verifiedArchitect?: {
    address: string;
    aibc?: string; // Architectural Institute of BC number
    name: string;
  };
  
  // Compliance & Status
  isSecurityToken: boolean;
  exemptionType?: string; // e.g., "Accredited Investor"
  complianceStatus: 'Pending' | 'Approved' | 'Rejected';
  
  // Timestamps
  createdAt: number;
  lastUpdated: number;
}

export interface FractionalToken {
  id: string;
  parentPropertyId: string;
  ownerAddress: string;
  fractionNumerator: number;
  fractionDenominator: number;
  isTransferable: boolean;
  purchasePriceCAD: number;
  purchaseDate: number;
}

export interface TokenizationRequest {
  propertyData: Omit<PropertyMetadata, 'createdAt' | 'lastUpdated'>;
  requestedBy: string;
  documents: {
    titleDeed: File;
    surveyPlan?: File;
    designFiles?: File[];
    environmentalReports?: File[];
  };
  compliance: {
    exemptionType: string;
    investorAccreditation: boolean;
    expectedInvestors: number;
  };
}

export interface CanadianComplianceRules {
  province: 'BC' | 'AB' | 'ON' | 'QC' | 'NS' | 'NB' | 'MB' | 'SK' | 'PE' | 'NL' | 'YT' | 'NT' | 'NU';
  securityTokenRequirements: {
    accreditedInvestorOnly: boolean;
    maxInvestors: number;
    prospectusRequired: boolean;
    reportingRequirements: string[];
  };
  transferRestrictions: {
    holdPeriod: number; // in days
    resaleRestrictions: string[];
  };
}

export interface VancouverPropertyTypes {
  residential: {
    singleFamily: 'Single Detached' | 'Duplex' | 'Townhouse';
    multiFamily: 'Apartment' | 'Condominium' | 'Cooperative';
    rental: 'Purpose Built Rental' | 'Secondary Suite' | 'Laneway House';
  };
  commercial: {
    office: 'Class A' | 'Class B' | 'Class C' | 'Medical Office';
    retail: 'Shopping Centre' | 'Strip Mall' | 'Street Retail';
    hospitality: 'Hotel' | 'Restaurant' | 'Entertainment';
  };
  industrial: {
    warehouse: 'Distribution' | 'Manufacturing' | 'Cold Storage';
    flex: 'Office/Warehouse' | 'Research & Development';
  };
  land: {
    development: 'Residential Development' | 'Commercial Development';
    agricultural: 'ALR Land' | 'Farm Operation';
  };
}

export interface BlockchainConfig {
  network: 'ethereum' | 'polygon' | 'arbitrum';
  contractAddress: string;
  rpcUrl: string;
  chainId: number;
}

export interface IPFSConfig {
  gateway: string;
  apiKey?: string;
  pinningService: 'pinata' | 'infura' | 'web3storage';
}

export interface OracleIntegration {
  chainlink: {
    cadUsdPriceFeed: string;
    propertyValuationFeed?: string;
  };
  realEstateApis: {
    bcAssessment: string;
    mls: string;
    zoning: string;
  };
}