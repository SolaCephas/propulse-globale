import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface EmailNotification {
  to: string;
  subject: string;
  body: string;
  template?: string;
  data?: Record<string, any>;
}

export const useEmailNotification = () => {
  const { toast } = useToast();

  const sendEmail = async (notification: EmailNotification) => {
    try {
      const { data, error } = await supabase.functions.invoke('send-notification-email', {
        body: notification
      });

      if (error) throw error;

      return { success: true, data };
    } catch (error: any) {
      console.error('Failed to send email:', error);
      toast({
        variant: "destructive",
        title: "Email Failed",
        description: error.message || "Failed to send email notification",
      });
      return { success: false, error };
    }
  };

  const sendPropertyInterestNotification = async (propertyTitle: string, ownerEmail: string) => {
    return sendEmail({
      to: ownerEmail,
      subject: `New Interest in Your Property: ${propertyTitle}`,
      body: `Someone has expressed interest in your property "${propertyTitle}". Log in to your dashboard to view details.`,
      template: 'property_interest'
    });
  };

  const sendValidationCompleteNotification = async (propertyTitle: string, ownerEmail: string, status: string) => {
    return sendEmail({
      to: ownerEmail,
      subject: `Validation ${status} for ${propertyTitle}`,
      body: `The professional validation for your property "${propertyTitle}" has been ${status}. Log in to view the full report.`,
      template: 'validation_complete',
      data: { propertyTitle, status }
    });
  };

  const sendTokenizationCompleteNotification = async (propertyTitle: string, ownerEmail: string) => {
    return sendEmail({
      to: ownerEmail,
      subject: `Tokenization Complete: ${propertyTitle}`,
      body: `Your property "${propertyTitle}" has been successfully tokenized and is now available for investment!`,
      template: 'tokenization_complete',
      data: { propertyTitle }
    });
  };

  const sendInvestmentConfirmation = async (investorEmail: string, propertyTitle: string, amount: number) => {
    return sendEmail({
      to: investorEmail,
      subject: `Investment Confirmed: ${propertyTitle}`,
      body: `Your investment of $${amount.toFixed(2)} in "${propertyTitle}" has been confirmed. Thank you for investing!`,
      template: 'investment_confirmation',
      data: { propertyTitle, amount }
    });
  };

  return {
    sendEmail,
    sendPropertyInterestNotification,
    sendValidationCompleteNotification,
    sendTokenizationCompleteNotification,
    sendInvestmentConfirmation
  };
};
