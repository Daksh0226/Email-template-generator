import React, { useState, useRef, useEffect } from 'react';
import { 
  Eye, 
  Edit, 
  Paperclip, 
  Image, 
  X, 
  FileText, 
  Save,
  Send,
  Copy,
  Eye as EyeIcon
} from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../common/Button';
import Input from '../common/Input';
import RichTextEditor from '../common/RichTextEditor';
import EmailSelector from '../common/EmailSelector';
import { Template } from '../../types';
import fileUploadService from '../../services/fileUploadService';
import { useNavigate } from 'react-router-dom';

interface EnhancedTemplateEditorProps {
  template?: Template;
  onSave: (template: Partial<Template>) => void;
  onCancel: () => void;
  onSend?: (template: Partial<Template>) => void;
  isLoading?: boolean;
  mode?: 'create' | 'edit';
}

interface FileUpload {
  file: File;
  preview?: string;
  type: 'attachment' | 'image';
}

const defaultEmailSuggestions = [
  'admin@company.com',
  'support@company.com',
  'noreply@company.com',
  'info@company.com',
  'contact@company.com',
];

const EnhancedTemplateEditor: React.FC<EnhancedTemplateEditorProps> = ({ 
  template, 
  onSave, 
  onCancel,
  onSend,
  isLoading = false,
  mode = 'create' 
}) => {
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [formData, setFormData] = useState({
    title: template?.title || '',
    subject: template?.subject || '',
    to: template?.to || [],
    cc: template?.cc || [],
    bcc: template?.bcc || [],
    body: template?.body || '',
  });
  
  const [fileUploads, setFileUploads] = useState<FileUpload[]>([]);
  const [emailSuggestions] = useState<string[]>(defaultEmailSuggestions);
  const navigate = useNavigate();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Preview state for rendered template content
  const [previewContent, setPreviewContent] = useState('');

  useEffect(() => {
    // Generate preview content with token replacement simulation
    let content = formData.body;
    
    // Replace common tokens with sample data for preview
    const tokenReplacements = {
      '{{name}}': 'John Doe',
      '{{email}}': 'john.doe@example.com',
      '{{designation}}': 'Software Engineer',
      '{{company}}': 'Tech Corp',
      '{{phone}}': '+1 (555) 123-4567',
      '{{address}}': '123 Main St, City, State 12345',
      '{{date}}': new Date().toLocaleDateString(),
      '{{time}}': new Date().toLocaleTimeString(),
    };

    Object.entries(tokenReplacements).forEach(([token, replacement]) => {
      content = content.replace(new RegExp(token, 'g'), replacement);
    });

    setPreviewContent(content);
  }, [formData.body]);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleInputChange = (field: keyof typeof formData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileUpload = (type: 'attachment' | 'image') => {
    const input = type === 'attachment' ? fileInputRef.current : imageInputRef.current;
    input?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, type: 'attachment' | 'image') => {
    const files = Array.from(event.target.files || []);
    
    files.forEach(file => {
      // Validate file using service
      const validation = fileUploadService.validateFile(file);
      if (!validation.isValid) {
        toast.error(`${file.name}: ${validation.error}`);
        return;
      }

      // Validate file type for images
      if (type === 'image' && !file.type.startsWith('image/')) {
        toast.error(`${file.name} is not a valid image file.`);
        return;
      }

      const upload: FileUpload = {
        file,
        type,
        preview: type === 'image' ? URL.createObjectURL(file) : undefined
      };

      setFileUploads(prev => [...prev, upload]);
    });

    // Reset input
    event.target.value = '';
  };

  const removeFile = (index: number) => {
    setFileUploads(prev => {
      const newUploads = [...prev];
      const removed = newUploads.splice(index, 1)[0];
      if (removed.preview) {
        URL.revokeObjectURL(removed.preview);
      }
      return newUploads;
    });
  };

  const validateForm = (): boolean => {
    if (!formData.title.trim()) {
      toast.error('Please enter a template title');
      return false;
    }

    if (!formData.subject.trim()) {
      toast.error('Please enter an email subject');
      return false;
    }

    // Check if body has meaningful content (not just empty HTML tags)
    const bodyText = formData.body.replace(/<[^>]*>/g, '').trim();
    if (!bodyText || bodyText === 'Enter your email content here...') {
      toast.error('Please enter email body content');
      return false;
    }

    if (formData.to.length === 0) {
      toast.error('Please add at least one recipient');
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    console.log('Save button clicked!');
    console.log('Form data:', formData);
    
    if (!validateForm()) {
      console.log('Form validation failed');
      return;
    }

    try {
      // Upload files first if any
      let uploadedFiles: any[] = [];
      if (fileUploads.length > 0) {
        console.log('Uploading files...');
        toast.loading('Uploading files...');
        try {
          uploadedFiles = await fileUploadService.uploadFiles(fileUploads.map(upload => upload.file));
          toast.dismiss();
        } catch (uploadError) {
          console.error('File upload failed:', uploadError);
          toast.dismiss();
          toast.error('File upload failed, saving template without attachments');
          uploadedFiles = [];
        }
      }

      // Prepare template data
      const templateData: Partial<Template> = {
        ...formData,
        bodyType: 'html',
        attachments: uploadedFiles
          .filter(file => !file.type.startsWith('image/'))
          .map(file => ({
            filename: file.filename,
            path: file.path,
            size: file.size,
            type: file.type
          })),
        images: uploadedFiles
          .filter(file => file.type.startsWith('image/'))
          .map(file => ({
            filename: file.filename,
            path: file.path,
            size: file.size,
            alt: file.filename
          }))
      };

      console.log('Prepared template data:', templateData);
      console.log('Calling onSave with data...');
      
      await onSave(templateData);
      toast.success(`Template ${mode === 'create' ? 'created' : 'updated'} successfully!`);
    } catch (error: any) {
      console.error('Save error:', error);
      toast.error(error.message || 'Failed to save template');
    }
  };

  const handleSend = async () => {
    if (!validateForm()) return;
    
    if (onSend) {
      try {
        await onSend(formData);
        toast.success('Email sent successfully!');
      } catch (error: any) {
        toast.error(error.message || 'Failed to send email');
      }
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const renderPreview = () => {
    return (
      <div className="bg-white rounded-lg shadow-lg max-w-4xl mx-auto">
        <div className="border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">{formData.title}</h2>
            <div className="flex space-x-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(previewContent)}
              >
                <Copy className="w-4 h-4 mr-1" />
                Copy
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setViewMode('edit')}
              >
                <Edit className="w-4 h-4 mr-1" />
                Edit
              </Button>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Email Header */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="space-y-2">
              <div><strong>Subject:</strong> {formData.subject}</div>
              <div><strong>To:</strong> {formData.to.join(', ')}</div>
              {formData.cc.length > 0 && <div><strong>CC:</strong> {formData.cc.join(', ')}</div>}
              {formData.bcc.length > 0 && <div><strong>BCC:</strong> {formData.bcc.join(', ')}</div>}
            </div>
          </div>

          {/* Email Body Preview */}
          <div className="border rounded-lg p-4">
            <div 
              className="prose max-w-none"
              dangerouslySetInnerHTML={{ __html: previewContent }} 
            />
          </div>

          {/* Attachments Preview */}
          {fileUploads.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-3">Attachments</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fileUploads.map((upload, index) => (
                  <div key={index} className="border rounded-lg p-3 bg-gray-50">
                    <div className="flex items-center space-x-3">
                      {upload.type === 'image' ? (
                        <Image className="w-5 h-5 text-blue-600" />
                      ) : (
                        <FileText className="w-5 h-5 text-gray-600" />
                      )}
                      <div>
                        <p className="font-medium">{upload.file.name}</p>
                        <p className="text-sm text-gray-500">
                          {formatFileSize(upload.file.size)}
                        </p>
                      </div>
                    </div>
                    {upload.preview && (
                      <div className="mt-2">
                        <img 
                          src={upload.preview} 
                          alt={upload.file.name} 
                          className="max-w-full h-32 object-cover rounded"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderEditor = () => {
    return (
      <div className="bg-white rounded-lg shadow-lg max-w-4xl mx-auto">
        <div className="border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {mode === 'create' ? 'Create New Template' : 'Edit Template'}
              </h2>
              <p className="text-gray-600 mt-1">
                {mode === 'create' 
                  ? 'Create a professional email template with rich text and dynamic tokens' 
                  : 'Update your email template content and settings'
                }
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setViewMode('preview')}
                className="flex items-center space-x-2"
              >
                <EyeIcon className="w-4 h-4" />
                <span>Preview</span>
              </Button>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Template Title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Enter template title"
              required
            />
          </div>

          {/* Email Editor Container - Groups Subject + Body */}
          <div className="border border-gray-300 rounded-md p-4 bg-gray-50 space-y-4">
            
            {/* Subject Line - Outside Rich Text Editor */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Subject *
              </label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => handleInputChange('subject', e.target.value)}
                placeholder="Enter your email subject..."
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base bg-white text-left"
                style={{
                  textAlign: 'left',
                  direction: 'ltr'
                }}
                required
              />
            </div>

            {/* Vertical Spacing Divider */}
            <div className="border-t border-gray-200 my-6"></div>

            {/* Body with Rich Text Editor */}
            <div className="mb-0">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Body *
              </label>
              <div className="bg-white rounded-md border border-gray-300">
                <RichTextEditor
                  value={formData.body}
                  onChange={(value) => handleInputChange('body', value)}
                  placeholder="Enter your email content..."
                  height="300px"
                  showTokens={true}
                  required
                />
              </div>
            </div>
          </div>

          {/* Recipients */}
          <div className="space-y-4">
            <EmailSelector
              label="To (Recipients)"
              value={formData.to}
              onChange={(emails) => handleInputChange('to', emails)}
              placeholder="Enter recipient email addresses..."
              suggestions={emailSuggestions}
              required
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <EmailSelector
                label="CC (Optional)"
                value={formData.cc}
                onChange={(emails) => handleInputChange('cc', emails)}
                placeholder="Enter CC email addresses..."
                suggestions={emailSuggestions}
              />
              <EmailSelector
                label="BCC (Optional)"
                value={formData.bcc}
                onChange={(emails) => handleInputChange('bcc', emails)}
                placeholder="Enter BCC email addresses..."
                suggestions={emailSuggestions}
              />
            </div>
          </div>

          {/* File Upload Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleFileUpload('attachment')}
                className="flex items-center space-x-2"
              >
                <Paperclip className="w-4 h-4" />
                <span>Add Attachment</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleFileUpload('image')}
                className="flex items-center space-x-2"
              >
                <Image className="w-4 h-4" />
                <span>Add Image</span>
              </Button>
            </div>

            {/* File Uploads Display */}
            {fileUploads.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-medium">Uploaded Files:</h4>
                {fileUploads.map((upload, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {upload.type === 'image' ? (
                        <Image className="w-5 h-5 text-blue-600" />
                      ) : (
                        <FileText className="w-5 h-5 text-gray-600" />
                      )}
                      <div>
                        <p className="font-medium">{upload.file.name}</p>
                        <p className="text-sm text-gray-500">
                          {formatFileSize(upload.file.size)}
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-6 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
            
            <div className="flex space-x-3">
              {onSend && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSend}
                  disabled={isLoading}
                  className="bg-green-50 text-green-700 border-green-300 hover:bg-green-100"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Send Now
                </Button>
              )}
              <Button
                type="button"
                onClick={handleSave}
                disabled={isLoading}
                className="bg-blue-600 text-white hover:bg-blue-700"
              >
                <Save className="w-4 h-4 mr-2" />
                {isLoading ? 'Saving...' : 'Save Template'}
              </Button>
            </div>
          </div>
        </div>

        {/* Hidden file inputs */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => handleFileChange(e, 'attachment')}
        />
        <input
          ref={imageInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFileChange(e, 'image')}
        />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {viewMode === 'preview' ? renderPreview() : renderEditor()}
      </div>
    </div>
  );
};

export default EnhancedTemplateEditor;