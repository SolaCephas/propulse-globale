import React, { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Upload, FileText, CheckCircle } from 'lucide-react';

interface DocumentUploadFormProps {
  userId: string;
}

const documentTypes = [
  { value: 'property_deed', label: 'Property Deed' },
  { value: 'survey_report', label: 'Survey Report' },
  { value: 'inspection_report', label: 'Inspection Report' },
  { value: 'appraisal_report', label: 'Appraisal Report' },
  { value: 'legal_documents', label: 'Legal Documents' },
  { value: 'insurance_documents', label: 'Insurance Documents' },
  { value: 'tax_documents', label: 'Tax Documents' },
  { value: 'permit_documents', label: 'Permit Documents' },
  { value: 'environmental_report', label: 'Environmental Report' },
  { value: 'other', label: 'Other Documents' }
];

export const DocumentUploadForm: React.FC<DocumentUploadFormProps> = ({ userId }) => {
  const [documentType, setDocumentType] = useState('');
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [notes, setNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setDocumentFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!documentType || !documentFile) {
      toast({
        title: "Validation Error",
        description: "Please select a document type and choose a file to upload.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);

    try {
      // Upload file to storage
      const fileName = `${Date.now()}_${documentFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from('verification-documents')
        .upload(fileName, documentFile);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('verification-documents')
        .getPublicUrl(fileName);

      // Create document record
      const { error } = await supabase
        .from('verification_documents')
        .insert({
          user_id: userId,
          document_type: documentType as any,
          document_url: publicUrl,
          notes: notes || null,
          status: 'pending'
        });

      if (error) throw error;

      toast({
        title: "Document Uploaded",
        description: "Your document has been successfully uploaded and is pending verification.",
      });

      // Reset form
      setDocumentType('');
      setDocumentFile(null);
      setNotes('');
      setUploadedFiles(prev => [...prev, fileName]);
      
      // Reset file input
      const fileInput = document.getElementById('document-file') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="documentType">Document Type</Label>
          <Select value={documentType} onValueChange={setDocumentType}>
            <SelectTrigger>
              <SelectValue placeholder="Select document type" />
            </SelectTrigger>
            <SelectContent>
              {documentTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    {type.label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="document-file">Document File</Label>
          <Input
            id="document-file"
            type="file"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"
            onChange={handleFileChange}
            required
          />
          <p className="text-xs text-muted-foreground">
            Supported formats: PDF, DOC, DOCX, JPG, PNG, TXT (Max size: 10MB)
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">Additional Notes (Optional)</Label>
          <Textarea
            id="notes"
            placeholder="Add any additional information about this document..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="min-h-[80px]"
          />
        </div>

        <Button type="submit" className="w-full" disabled={uploading}>
          {uploading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="mr-2 h-4 w-4" />
              Upload Document
            </>
          )}
        </Button>
      </form>

      {uploadedFiles.length > 0 && (
        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-success" />
              Recent Uploads
            </CardTitle>
            <CardDescription>
              Documents successfully uploaded in this session
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {uploadedFiles.map((fileName, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span>{fileName}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};