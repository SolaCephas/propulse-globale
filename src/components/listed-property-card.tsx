import { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PropertyInterestDialog } from "./property-interest-dialog";
import { Heart, DollarSign, ExternalLink, MapPin, Calendar, Users } from "lucide-react";

interface ListedPropertyCardProps {
  id: string;
  title: string;
  location: string;
  description?: string;
  image?: string;
  estimatedValue?: number;
  completionPercentage: number;
  externalListingUrl?: string;
  externalListingPlatform?: string;
  listedSince: string;
  interestCount: number;
  propertyType: string;
}

export function ListedPropertyCard({
  id,
  title,
  location,
  description,
  image,
  estimatedValue,
  completionPercentage,
  externalListingUrl,
  externalListingPlatform,
  listedSince,
  interestCount,
  propertyType
}: ListedPropertyCardProps) {
  const [showInterestDialog, setShowInterestDialog] = useState(false);
  const [showPreBidDialog, setShowPreBidDialog] = useState(false);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getCompletionColor = (percentage: number) => {
    if (percentage < 30) return "text-red-600";
    if (percentage < 70) return "text-yellow-600";
    return "text-green-600";
  };

  return (
    <>
      <Card className="hover:shadow-lg transition-shadow duration-200 border-l-4 border-l-orange-500">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start mb-2">
            <Badge variant="secondary" className="bg-orange-100 text-orange-800 border-orange-200">
              Listed Property
            </Badge>
            <Badge variant="outline" className="text-xs">
              {propertyType}
            </Badge>
          </div>
          
          {image && (
            <div className="w-full h-48 rounded-lg overflow-hidden mb-3">
              <img 
                src={image} 
                alt={title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          
          <div>
            <h3 className="font-semibold text-lg mb-1">{title}</h3>
            <div className="flex items-center text-sm text-muted-foreground mb-2">
              <MapPin className="h-4 w-4 mr-1" />
              {location}
            </div>
            {description && (
              <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Tokenization Progress</span>
              <span className={`text-sm font-bold ${getCompletionColor(completionPercentage)}`}>
                {completionPercentage}%
              </span>
            </div>
            <Progress value={completionPercentage} className="h-2" />
          </div>

          {estimatedValue && (
            <div className="flex justify-between items-center py-2 border-t">
              <span className="text-sm text-muted-foreground">Estimated Value</span>
              <span className="font-semibold">${estimatedValue.toLocaleString()}</span>
            </div>
          )}

          <div className="flex justify-between items-center text-sm">
            <div className="flex items-center text-muted-foreground">
              <Calendar className="h-4 w-4 mr-1" />
              Listed {formatDate(listedSince)}
            </div>
            <div className="flex items-center">
              <Users className="h-4 w-4 mr-1" />
              <span>{interestCount} interested</span>
            </div>
          </div>

          {externalListingUrl && externalListingPlatform && (
            <div className="pt-2 border-t">
              <a 
                href={externalListingUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center text-sm text-primary hover:underline"
              >
                <ExternalLink className="h-4 w-4 mr-1" />
                View on {externalListingPlatform}
              </a>
            </div>
          )}
        </CardContent>

        <CardFooter className="pt-0">
          <div className="w-full space-y-2">
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1"
                onClick={() => setShowInterestDialog(true)}
              >
                <Heart className="h-4 w-4 mr-1" />
                Express Interest
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1"
                onClick={() => setShowPreBidDialog(true)}
              >
                <DollarSign className="h-4 w-4 mr-1" />
                Pre-Bid
              </Button>
            </div>
            
            <div className="text-center">
              <Badge variant="outline" className="text-xs text-orange-600 border-orange-200">
                Coming Soon • Pre-Tokenization
              </Badge>
            </div>
          </div>
        </CardFooter>
      </Card>

      <PropertyInterestDialog
        open={showInterestDialog}
        onOpenChange={setShowInterestDialog}
        propertyId={id}
        propertyTitle={title}
        interestType="interest"
      />

      <PropertyInterestDialog
        open={showPreBidDialog}
        onOpenChange={setShowPreBidDialog}
        propertyId={id}
        propertyTitle={title}
        interestType="pre_bid"
      />
    </>
  );
}