import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface EmailRequest {
  to: string;
  subject: string;
  body: string;
  template?: string;
  data?: Record<string, any>;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Verify authentication
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    const emailRequest: EmailRequest = await req.json();

    // Validate input
    if (!emailRequest.to || !emailRequest.subject || !emailRequest.body) {
      throw new Error('Missing required fields: to, subject, body');
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailRequest.to)) {
      throw new Error('Invalid email address');
    }

    // Queue email for sending
    const { data: queuedEmail, error: queueError } = await supabaseClient
      .from('email_queue')
      .insert({
        recipient_email: emailRequest.to,
        recipient_user_id: user.id,
        subject: emailRequest.subject,
        body: emailRequest.body,
        template_name: emailRequest.template || null,
        template_data: emailRequest.data || {},
        status: 'pending'
      })
      .select()
      .single();

    if (queueError) {
      console.error('Queue error:', queueError);
      throw new Error('Failed to queue email');
    }

    console.log('Email queued successfully:', queuedEmail.id);

    // TODO: Implement actual email sending via Resend or similar service
    // For now, we just queue the email. You would need to:
    // 1. Get RESEND_API_KEY from environment
    // 2. Use Resend SDK to send email
    // 3. Update email_queue status to 'sent' or 'failed'

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Email queued successfully',
        email_id: queuedEmail.id
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error('Email function error:', error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Failed to process email request'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: error.message === 'Unauthorized' ? 401 : 400,
      }
    );
  }
});
