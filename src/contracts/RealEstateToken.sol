// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title RealEstateToken
 * @dev Enhanced ERC721 token for Canadian real estate tokenization
 * Compliant with BC Land Title Registry requirements
 */
contract RealEstateToken is ERC721, ERC721Enumerable, AccessControl, ReentrancyGuard {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant SURVEYOR_ROLE = keccak256("SURVEYOR_ROLE");
    bytes32 public constant ARCHITECT_ROLE = keccak256("ARCHITECT_ROLE");
    
    struct RealEstateMetadata {
        string assetClass; // "Residential", "Commercial", "Industrial", "Land", "Mixed-Use"
        string geoHash; // GeoJSON coordinates for Vancouver
        string bcLandTitleNumber; // BC Land Title Registry reference
        string ipfsDocumentHash; // Title documents on IPFS
        string designFilesHash; // CAD/Revit/BIM files hash
        address verifiedSurveyor; // KYC'd BC Land Surveyor
        address verifiedArchitect; // Registered architect (optional)
        uint256 totalSupply; // Total fractional tokens for this property
        uint256 valuationCAD; // Current valuation in CAD cents
        bool isCompliant; // Canadian securities compliance status
        uint64 lastUpdated;
    }
    
    struct FractionalOwnership {
        uint256 parentTokenId; // Reference to main property token
        uint256 fractionNumerator; // e.g., 1 for 1/100
        uint256 fractionDenominator; // e.g., 100 for 1/100
        bool isTransferable; // Compliance with Canadian securities law
    }
    
    mapping(uint256 => RealEstateMetadata) public propertyData;
    mapping(uint256 => FractionalOwnership) public fractionalData;
    mapping(string => bool) public registeredBCTitles; // Prevent duplicate tokenization
    
    uint256 private _tokenIdCounter;
    
    event PropertyTokenized(
        uint256 indexed tokenId,
        string bcLandTitleNumber,
        string assetClass,
        address indexed surveyor
    );
    
    event FractionalTokenCreated(
        uint256 indexed fractionalTokenId,
        uint256 indexed parentTokenId,
        uint256 fractionNumerator,
        uint256 fractionDenominator
    );
    
    event PropertyValuationUpdated(
        uint256 indexed tokenId,
        uint256 oldValuation,
        uint256 newValuation
    );
    
    constructor() ERC721("Vancouver Real Estate Token", "VRET") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
    }
    
    /**
     * @dev Tokenize a new property (main token)
     * @param to Address to mint the token to
     * @param metadata Property metadata including BC Land Title info
     */
    function tokenizeProperty(
        address to,
        RealEstateMetadata memory metadata
    ) public onlyRole(MINTER_ROLE) returns (uint256) {
        require(!registeredBCTitles[metadata.bcLandTitleNumber], "Property already tokenized");
        require(hasRole(SURVEYOR_ROLE, metadata.verifiedSurveyor), "Invalid surveyor");
        
        uint256 tokenId = _tokenIdCounter++;
        
        metadata.lastUpdated = uint64(block.timestamp);
        propertyData[tokenId] = metadata;
        registeredBCTitles[metadata.bcLandTitleNumber] = true;
        
        _safeMint(to, tokenId);
        
        emit PropertyTokenized(
            tokenId,
            metadata.bcLandTitleNumber,
            metadata.assetClass,
            metadata.verifiedSurveyor
        );
        
        return tokenId;
    }
    
    /**
     * @dev Create fractional ownership tokens
     * @param parentTokenId The main property token ID
     * @param fractionNumerator Numerator of the fraction owned
     * @param fractionDenominator Denominator of the fraction owned
     * @param to Address to mint fractional token to
     */
    function createFractionalToken(
        uint256 parentTokenId,
        uint256 fractionNumerator,
        uint256 fractionDenominator,
        address to
    ) public onlyRole(MINTER_ROLE) returns (uint256) {
        require(_exists(parentTokenId), "Parent token does not exist");
        require(fractionNumerator < fractionDenominator, "Invalid fraction");
        require(fractionDenominator <= propertyData[parentTokenId].totalSupply, "Exceeds total supply");
        
        uint256 fractionalTokenId = _tokenIdCounter++;
        
        fractionalData[fractionalTokenId] = FractionalOwnership({
            parentTokenId: parentTokenId,
            fractionNumerator: fractionNumerator,
            fractionDenominator: fractionDenominator,
            isTransferable: propertyData[parentTokenId].isCompliant
        });
        
        _safeMint(to, fractionalTokenId);
        
        emit FractionalTokenCreated(
            fractionalTokenId,
            parentTokenId,
            fractionNumerator,
            fractionDenominator
        );
        
        return fractionalTokenId;
    }
    
    /**
     * @dev Update property valuation (Chainlink oracle integration point)
     */
    function updateValuation(
        uint256 tokenId,
        uint256 newValuationCAD
    ) public onlyRole(MINTER_ROLE) {
        require(_exists(tokenId), "Token does not exist");
        
        uint256 oldValuation = propertyData[tokenId].valuationCAD;
        propertyData[tokenId].valuationCAD = newValuationCAD;
        propertyData[tokenId].lastUpdated = uint64(block.timestamp);
        
        emit PropertyValuationUpdated(tokenId, oldValuation, newValuationCAD);
    }
    
    /**
     * @dev Update design files hash (for architect updates)
     */
    function updateDesignFiles(
        uint256 tokenId,
        string memory newDesignFilesHash
    ) public {
        require(_exists(tokenId), "Token does not exist");
        require(
            hasRole(ARCHITECT_ROLE, msg.sender) || 
            msg.sender == propertyData[tokenId].verifiedArchitect,
            "Not authorized architect"
        );
        
        propertyData[tokenId].designFilesHash = newDesignFilesHash;
        propertyData[tokenId].lastUpdated = uint64(block.timestamp);
    }
    
    // Required overrides
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 tokenId,
        uint256 batchSize
    ) internal override(ERC721, ERC721Enumerable) {
        // Check if fractional token is transferable under Canadian securities law
        if (fractionalData[tokenId].parentTokenId != 0) {
            require(fractionalData[tokenId].isTransferable, "Transfer restricted by compliance");
        }
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
    }
    
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721Enumerable, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}