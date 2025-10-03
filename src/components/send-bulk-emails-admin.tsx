import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Mail, Loader2, Send } from 'lucide-react';

export function SendBulkEmailsAdmin() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    recipient_type: 'all',
    subject: '',
    body: '',
    role_filter: ''
  });
  const { toast } = useToast();

  const handleSendBulkEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let recipients: { email: string; user_id: string }[] = [];

      // Fetch recipients based on filter
      let query = supabase.from('profiles').select('user_id, email');

      if (formData.recipient_type === 'role' && formData.role_filter) {
        const { data: roleUsers } = await supabase
          .from('user_roles')
          .select('user_id')
          .eq('role', formData.role_filter as 'admin' | 'investor' | 'owner' | 'professional');

        const userIds = roleUsers?.map(r => r.user_id) || [];
        query = query.in('user_id', userIds);
      }

      const { data, error } = await query;

      if (error) throw error;
      recipients = data || [];

      // Queue emails for each recipient
      const emailPromises = recipients.map(recipient =>
        supabase.from('email_queue').insert({
          recipient_email: recipient.email,
          recipient_user_id: recipient.user_id,
          subject: formData.subject,
          body: formData.body,
          status: 'pending'
        })
      );

      await Promise.all(emailPromises);

      toast({
        title: "Emails Queued",
        description: `${recipients.length} emails have been queued for sending`,
      });

      // Reset form
      setFormData({
        recipient_type: 'all',
        subject: '',
        body: '',
        role_filter: ''
      });
    } catch (error: any) {
      console.error('Error queuing emails:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to queue emails",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Send Bulk Emails
        </CardTitle>
        <CardDescription>
          Send email notifications to all users or specific user groups
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSendBulkEmail} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="recipient_type">Recipient Group</Label>
            <Select
              value={formData.recipient_type}
              onValueChange={(value) => setFormData({...formData, recipient_type: value})}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                <SelectItem value="role">By Role</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.recipient_type === 'role' && (
            <div className="space-y-2">
              <Label htmlFor="role_filter">Select Role</Label>
              <Select
                value={formData.role_filter}
                onValueChange={(value) => setFormData({...formData, role_filter: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose role..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="investor">Investors</SelectItem>
                  <SelectItem value="owner">Property Owners</SelectItem>
                  <SelectItem value="professional">Professionals</SelectItem>
                  <SelectItem value="admin">Admins</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="subject">Email Subject</Label>
            <Input
              id="subject"
              value={formData.subject}
              onChange={(e) => setFormData({...formData, subject: e.target.value})}
              placeholder="Enter email subject..."
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="body">Email Body</Label>
            <Textarea
              id="body"
              value={formData.body}
              onChange={(e) => setFormData({...formData, body: e.target.value})}
              placeholder="Enter email message..."
              rows={8}
              required
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Queueing Emails...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Queue Bulk Email
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
