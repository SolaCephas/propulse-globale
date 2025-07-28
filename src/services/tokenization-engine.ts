import { PropertyMetadata, TokenizationRequest, FractionalToken, CanadianComplianceRules } from '@/types/tokenization';

export class TokenizationEngine {
  private contractAddress: string;
  private web3Provider: any;
  private ipfsClient: any;

  constructor(contractAddress: string, web3Provider: any, ipfsClient: any) {
    this.contractAddress = contractAddress;
    this.web3Provider = web3Provider;
    this.ipfsClient = ipfsClient;
  }

  /**
   * Validates property data for Vancouver/BC compliance
   */
  async validatePropertyForTokenization(propertyData: Omit<PropertyMetadata, 'createdAt' | 'lastUpdated'>): Promise<{
    isValid: boolean;
    errors: string[];
    warnings: string[];
  }> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate BC Land Title Number format
    if (!this.validateBCLandTitle(propertyData.bcLandTitleNumber)) {
      errors.push('Invalid BC Land Title Number format');
    }

    // Check if property is already tokenized
    const isDuplicate = await this.checkDuplicateTokenization(propertyData.bcLandTitleNumber);
    if (isDuplicate) {
      errors.push('Property is already tokenized');
    }

    // Validate surveyor credentials
    if (!await this.validateBCSurveyor(propertyData.verifiedSurveyor.bcLsNumber)) {
      errors.push('Surveyor not registered with BCLS');
    }

    // Check zoning compliance for tokenization
    if (!this.isZoningCompliantForTokenization(propertyData.zoning)) {
      warnings.push('Property zoning may restrict certain types of investment');
    }

    // Validate minimum investment amounts for compliance
    if (propertyData.minInvestmentCAD < 1000) {
      warnings.push('Minimum investment below recommended threshold for retail investors');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Uploads documents to IPFS and returns hashes
   */
  async uploadDocumentsToIPFS(documents: TokenizationRequest['documents']): Promise<{
    titleDeedHash: string;
    surveyPlanHash?: string;
    designFilesHash?: string;
    environmentalReportsHash?: string;
  }> {
    const uploadFile = async (file: File): Promise<string> => {
      const result = await this.ipfsClient.add(file);
      return result.path;
    };

    const titleDeedHash = await uploadFile(documents.titleDeed);
    
    const surveyPlanHash = documents.surveyPlan 
      ? await uploadFile(documents.surveyPlan)
      : undefined;

    let designFilesHash: string | undefined;
    if (documents.designFiles && documents.designFiles.length > 0) {
      // Create a directory for multiple design files
      const designFileHashes = await Promise.all(
        documents.designFiles.map(file => uploadFile(file))
      );
      // Store as JSON manifest
      const manifest = {
        files: designFileHashes,
        uploadedAt: Date.now()
      };
      const manifestResult = await this.ipfsClient.add(JSON.stringify(manifest));
      designFilesHash = manifestResult.path;
    }

    let environmentalReportsHash: string | undefined;
    if (documents.environmentalReports && documents.environmentalReports.length > 0) {
      const reportHashes = await Promise.all(
        documents.environmentalReports.map(file => uploadFile(file))
      );
      const manifest = {
        files: reportHashes,
        uploadedAt: Date.now()
      };
      const manifestResult = await this.ipfsClient.add(JSON.stringify(manifest));
      environmentalReportsHash = manifestResult.path;
    }

    return {
      titleDeedHash,
      surveyPlanHash,
      designFilesHash,
      environmentalReportsHash
    };
  }

  /**
   * Creates a new property token
   */
  async tokenizeProperty(request: TokenizationRequest): Promise<{
    success: boolean;
    tokenId?: string;
    transactionHash?: string;
    error?: string;
  }> {
    try {
      // Step 1: Validate property data
      const validation = await this.validatePropertyForTokenization(request.propertyData);
      if (!validation.isValid) {
        return {
          success: false,
          error: `Validation failed: ${validation.errors.join(', ')}`
        };
      }

      // Step 2: Upload documents to IPFS
      const documentHashes = await this.uploadDocumentsToIPFS(request.documents);

      // Step 3: Prepare metadata for blockchain
      const blockchainMetadata = {
        ...request.propertyData,
        titleDocumentsHash: documentHashes.titleDeedHash,
        surveyPlansHash: documentHashes.surveyPlanHash || '',
        designFilesHash: documentHashes.designFilesHash || '',
        environmentalReportsHash: documentHashes.environmentalReportsHash || '',
        createdAt: Date.now(),
        lastUpdated: Date.now()
      };

      // Step 4: Call smart contract to mint token
      const contract = new this.web3Provider.eth.Contract(
        this.getABI(),
        this.contractAddress
      );

      const tx = await contract.methods.tokenizeProperty(
        request.requestedBy,
        this.formatMetadataForContract(blockchainMetadata)
      ).send({
        from: request.requestedBy,
        gas: 500000
      });

      // Step 5: Extract token ID from transaction receipt
      const tokenId = tx.events.PropertyTokenized.returnValues.tokenId;

      return {
        success: true,
        tokenId,
        transactionHash: tx.transactionHash
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  /**
   * Creates fractional ownership tokens
   */
  async createFractionalTokens(
    parentTokenId: string,
    totalFractions: number,
    pricePerFractionCAD: number
  ): Promise<{
    success: boolean;
    fractionalTokenIds?: string[];
    error?: string;
  }> {
    try {
      const contract = new this.web3Provider.eth.Contract(
        this.getABI(),
        this.contractAddress
      );

      const fractionalTokenIds: string[] = [];

      // Create fractional tokens (typically pre-minted for marketplace)
      for (let i = 1; i <= totalFractions; i++) {
        const tx = await contract.methods.createFractionalToken(
          parentTokenId,
          1, // numerator
          totalFractions, // denominator
          this.contractAddress // initially owned by contract
        ).send({
          gas: 300000
        });

        const fractionalTokenId = tx.events.FractionalTokenCreated.returnValues.fractionalTokenId;
        fractionalTokenIds.push(fractionalTokenId);
      }

      return {
        success: true,
        fractionalTokenIds
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create fractional tokens'
      };
    }
  }

  /**
   * Gets Canadian compliance rules for BC
   */
  getBCComplianceRules(): CanadianComplianceRules {
    return {
      province: 'BC',
      securityTokenRequirements: {
        accreditedInvestorOnly: false, // BC allows retail with proper disclosure
        maxInvestors: 50, // For private placement exemption
        prospectusRequired: false, // Under exemption
        reportingRequirements: [
          'Annual financial statements',
          'Quarterly distribution reports',
          'Material change notifications'
        ]
      },
      transferRestrictions: {
        holdPeriod: 120, // 4 months for BC
        resaleRestrictions: [
          'Must comply with securities laws',
          'Purchaser representations required',
          'Right of first refusal may apply'
        ]
      }
    };
  }

  /**
   * Validates BC Land Title Number format
   */
  private validateBCLandTitle(titleNumber: string): boolean {
    // BC Land Title format: CA1234567F or similar
    const bcTitleRegex = /^[A-Z]{2}\d{7}[A-Z]?$/;
    return bcTitleRegex.test(titleNumber);
  }

  /**
   * Checks if property is already tokenized
   */
  private async checkDuplicateTokenization(bcLandTitle: string): Promise<boolean> {
    try {
      const contract = new this.web3Provider.eth.Contract(
        this.getABI(),
        this.contractAddress
      );
      
      return await contract.methods.registeredBCTitles(bcLandTitle).call();
    } catch {
      return false;
    }
  }

  /**
   * Validates BC Land Surveyor registration
   */
  private async validateBCSurveyor(bcLsNumber: string): Promise<boolean> {
    // In production, this would query the BCLS registry
    // For now, basic format validation
    const bcLsRegex = /^LS-\d{4,6}$/;
    return bcLsRegex.test(bcLsNumber);
  }

  /**
   * Checks if zoning allows investment tokenization
   */
  private isZoningCompliantForTokenization(zoning: string): boolean {
    // Most zones allow investment, but some restrictions may apply
    const restrictedZones = ['ALR', 'P-1', 'P-2']; // Agricultural, Park zones
    return !restrictedZones.some(zone => zoning.includes(zone));
  }

  /**
   * Formats metadata for smart contract
   */
  private formatMetadataForContract(metadata: PropertyMetadata): any {
    return {
      assetClass: metadata.assetClass,
      geoHash: JSON.stringify(metadata.address.coordinates),
      bcLandTitleNumber: metadata.bcLandTitleNumber,
      ipfsDocumentHash: metadata.titleDocumentsHash,
      designFilesHash: metadata.designFilesHash || '',
      verifiedSurveyor: metadata.verifiedSurveyor.address,
      verifiedArchitect: metadata.verifiedArchitect?.address || '0x0000000000000000000000000000000000000000',
      totalSupply: metadata.totalSupply,
      valuationCAD: Math.floor(metadata.currentValuationCAD * 100), // Convert to cents
      isCompliant: metadata.complianceStatus === 'Approved',
      lastUpdated: Math.floor(Date.now() / 1000)
    };
  }

  /**
   * Returns the smart contract ABI
   */
  private getABI(): any[] {
    // This would be the actual ABI from the compiled contract
    return [
      // Simplified ABI for demo
      {
        "name": "tokenizeProperty",
        "type": "function",
        "inputs": [
          {"name": "to", "type": "address"},
          {"name": "metadata", "type": "tuple"}
        ],
        "outputs": [{"name": "", "type": "uint256"}]
      },
      {
        "name": "createFractionalToken", 
        "type": "function",
        "inputs": [
          {"name": "parentTokenId", "type": "uint256"},
          {"name": "fractionNumerator", "type": "uint256"},
          {"name": "fractionDenominator", "type": "uint256"},
          {"name": "to", "type": "address"}
        ],
        "outputs": [{"name": "", "type": "uint256"}]
      }
    ];
  }
}