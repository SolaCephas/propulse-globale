import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useEmailNotification } from "@/hooks/use-email-notification";
import { interestSchema, validateAndSanitize } from "@/lib/validation";
import { Heart, DollarSign, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface PropertyInterestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  propertyId: string;
  propertyTitle: string;
  interestType: 'interest' | 'pre_bid';
}

export function PropertyInterestDialog({
  open,
  onOpenChange,
  propertyId,
  propertyTitle,
  interestType
}: PropertyInterestDialogProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [preBidAmount, setPreBidAmount] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [validationError, setValidationError] = useState("");
  const { toast } = useToast();
  const { sendPropertyInterestNotification } = useEmailNotification();

  const handleSubmit = async () => {
    if (!propertyId) return;

    setValidationError("");
    
    // Validate input
    const validationData = {
      interest_type: interestType,
      message: message || undefined,
      pre_bid_amount: interestType === 'pre_bid' && preBidAmount ? parseFloat(preBidAmount) : undefined,
      anonymous
    };

    const validated = validateAndSanitize(interestSchema, validationData);
    if ('error' in validated) {
      setValidationError(validated.error);
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('property_interest')
        .insert({
          property_id: propertyId,
          user_id: user.id,
          interest_type: interestType,
          message: message || null,
          pre_bid_amount: interestType === 'pre_bid' && preBidAmount ? parseFloat(preBidAmount) : null,
          anonymous
        });

      if (error) throw error;

      // Send notification to property owner
      try {
        const { data: property } = await supabase
          .from('properties')
          .select('owner_id')
          .eq('id', propertyId)
          .single();

        if (property) {
          const { data: owner } = await supabase
            .from('profiles')
            .select('email')
            .eq('user_id', property.owner_id)
            .single();

          if (owner?.email) {
            await sendPropertyInterestNotification(propertyTitle, owner.email);
          }
        }
      } catch (emailError) {
        console.error('Failed to send notification:', emailError);
      }

      toast({
        title: "Interest Submitted",
        description: `Your ${interestType === 'interest' ? 'interest' : 'pre-bid'} has been recorded for ${propertyTitle}`,
      });

      setMessage("");
      setPreBidAmount("");
      setAnonymous(false);
      setValidationError("");
      onOpenChange(false);
    } catch (error: any) {
      console.error('Error submitting interest:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to submit interest",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const isValid = interestType === 'interest' || 
    (interestType === 'pre_bid' && preBidAmount && parseFloat(preBidAmount) > 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {interestType === 'interest' ? (
              <>
                <Heart className="h-5 w-5 text-primary" />
                Express Interest
              </>
            ) : (
              <>
                <DollarSign className="h-5 w-5 text-primary" />
                Submit Pre-Bid
              </>
            )}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {validationError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{validationError}</AlertDescription>
            </Alert>
          )}
          
          <div>
            <h4 className="font-semibold text-sm text-muted-foreground">Property</h4>
            <p className="text-sm">{propertyTitle}</p>
          </div>

          {interestType === 'pre_bid' && (
            <div className="space-y-2">
              <Label htmlFor="preBidAmount">Pre-Bid Amount (USD)</Label>
              <Input
                id="preBidAmount"
                type="number"
                placeholder="Enter your pre-bid amount"
                value={preBidAmount}
                onChange={(e) => setPreBidAmount(e.target.value)}
                min="0"
                step="0.01"
              />
              <p className="text-xs text-muted-foreground">
                This is a non-binding indication of interest and will not be public until tokenization.
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="message">Message (Optional)</Label>
            <Textarea
              id="message"
              placeholder={`Share why you're interested in this ${interestType === 'pre_bid' ? 'investment opportunity' : 'property'}...`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-[80px]"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="anonymous"
              checked={anonymous}
              onCheckedChange={(checked) => setAnonymous(checked as boolean)}
            />
            <Label htmlFor="anonymous" className="text-sm">
              Submit anonymously
            </Label>
          </div>

          <div className="bg-muted/50 p-4 rounded-lg">
            <h4 className="font-medium text-sm mb-2">Important Notice</h4>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• This property is not yet tokenized and cannot be traded</li>
              <li>• Your {interestType === 'interest' ? 'interest' : 'pre-bid'} is non-binding</li>
              <li>• You'll be notified when tokenization begins</li>
              <li>• All interactions are subject to REAM's terms of service</li>
            </ul>
          </div>

          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={loading || !isValid}
              className="flex-1"
            >
              {loading ? "Submitting..." : `Submit ${interestType === 'interest' ? 'Interest' : 'Pre-Bid'}`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}