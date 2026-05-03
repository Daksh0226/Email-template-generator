import React, { useState, useRef } from 'react';
import { 
  Eye, 
  Edit, 
  Paperclip, 
  Image, 
  Upload, 
  X, 
  FileText, 
  Download,
  Save,
  Type,
  Code
} from 'lucide-react';
import Button from '../common/Button';
import Input from '../common/Input';
import { Template } from '../../types';
import fileUploadService from '../../services/fileUploadService';
import toast from 'react-hot-toast';

interface TemplateEditorProps {
  template: Template;
  onSave: (template: Partial<Template>) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

interface FileUpload {
  file: File;
  preview?: string;
  type: 'attachment' | 'image';
}

const TemplateEditor: React.FC<TemplateEditorProps> = ({ 
  template, 
  onSave, 
  onCancel, 
  isLoading = false 
}) => {
  const [editMode, setEditMode] = useState(true);
  const [formData, setFormData] = useState({
    title: template.title || '',
    subject: template.subject || '',
    to: template.to || [],
    cc: template.cc || [],
    bcc: template.bcc || [],
    body: template.body || '',
    bodyType: template.bodyType || 'html' as 'html' | 'text'
  });
  
  const [fileUploads, setFileUploads] = useState<FileUpload[]>([]);
  const [toInput, setToInput] = useState('');
  const [ccInput, setCcInput] = useState('');
  const [bccInput, setBccInput] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleEmailArrayChange = (field: 'to' | 'cc' | 'bcc', value: string) => {
    const emails = value.split(',').map(email => email.trim()).filter(email => email);
    setFormData(prev => ({
      ...prev,
      [field]: emails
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

  const insertImageToBody = (imageUrl: string) => {
    const imageTag = `<img src="${imageUrl}" alt="Uploaded image" style="max-width: 100%; height: auto;" />`;
    setFormData(prev => ({
      ...prev,
      body: prev.body + '\n' + imageTag
    }));
  };

  const handleSave = async () => {
    // Validate required fields
    if (!formData.title.trim() || !formData.subject.trim() || !formData.body.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (formData.to.length === 0) {
      toast.error('Please add at least one recipient');
      return;
    }

    try {
      // Upload files first if any
      let uploadedFiles: any[] = [];
      if (fileUploads.length > 0) {
        toast.loading('Uploading files...');
        uploadedFiles = await fileUploadService.uploadFiles(fileUploads.map(upload => upload.file));
        toast.dismiss();
      }

      // Prepare template data
      const templateData: Partial<Template> = {
        ...formData,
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

      onSave(templateData);
    } catch (error: any) {
      toast.error(error.message || 'Failed to upload files');
    }
  };

  const renderPreview = () => {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
        <div className="border-b border-gray-200 pb-4 mb-6">
          <h2 className="text-2xl font-bold text-gray-900">{formData.title}</h2>
          <div className="mt-2 space-y-1">
            <p><strong>Subject:</strong> {formData.subject}</p>
            <p><strong>To:</strong> {formData.to.join(', ')}</p>
            {formData.cc.length > 0 && <p><strong>CC:</strong> {formData.cc.join(', ')}</p>}
            {formData.bcc.length > 0 && <p><strong>BCC:</strong> {formData.bcc.join(', ')}</p>}
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Email Content</h3>
          <div className="border rounded-lg p-4 bg-gray-50">
            {formData.bodyType === 'html' ? (
              <div dangerouslySetInnerHTML={{ __html: formData.body }} />
            ) : (
              <pre className="whitespace-pre-wrap font-sans">{formData.body}</pre>
            )}
          </div>
        </div>

        {fileUploads.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3">Attachments & Images</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {fileUploads.map((upload, index) => (
                <div key={index} className="border rounded-lg p-3 bg-gray-50">
                  <div className="flex items-center justify-between">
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
    );
  };

  const renderEditor = () => {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
        <div className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Template Title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Enter template title"
              required
            />
            <Input
              label="Email Subject"
              value={formData.subject}
              onChange={(e) => handleInputChange('subject', e.target.value)}
              placeholder="Enter email subject"
              required
            />
          </div>

          {/* Recipients */}
          <div className="space-y-4">
            <div>
              <Input
                label="To (Recipients)"
                value={toInput}
                onChange={(e) => {
                  setToInput(e.target.value);
                  handleEmailArrayChange('to', e.target.value);
                }}
                placeholder="email1@example.com, email2@example.com"
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                Separate multiple emails with commas
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="CC (Optional)"
                value={ccInput}
                onChange={(e) => {
                  setCcInput(e.target.value);
                  handleEmailArrayChange('cc', e.target.value);
                }}
                placeholder="cc@example.com"
              />
              <Input
                label="BCC (Optional)"
                value={bccInput}
                onChange={(e) => {
                  setBccInput(e.target.value);
                  handleEmailArrayChange('bcc', e.target.value);
                }}
                placeholder="bcc@example.com"
              />
            </div>
          </div>

          {/* Body Type Toggle */}
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium">Body Type:</span>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => handleInputChange('bodyType', 'html')}
                className={`flex items-center space-x-2 px-3 py-1 rounded-md text-sm ${
                  formData.bodyType === 'html' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                <Code className="w-4 h-4" />
                <span>HTML</span>
              </button>
              <button
                type="button"
                onClick={() => handleInputChange('bodyType', 'text')}
                className={`flex items-center space-x-2 px-3 py-1 rounded-md text-sm ${
                  formData.bodyType === 'text' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                <Type className="w-4 h-4" />
                <span>Text</span>
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Body *
            </label>
            <textarea
              value={formData.body}
              onChange={(e) => handleInputChange('body', e.target.value)}
              rows={12}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder={
                formData.bodyType === 'html' 
                  ? 'Enter HTML content...' 
                  : 'Enter plain text content...'
              }
              required
            />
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
                    <div className="flex items-center space-x-2">
                      {upload.type === 'image' && (
                        <button
                          type="button"
                          onClick={() => insertImageToBody(upload.preview!)}
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          Insert
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Hidden File Inputs */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={(e) => handleFileChange(e, 'attachment')}
          className="hidden"
        />
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => handleFileChange(e, 'image')}
          className="hidden"
        />
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header with Action Buttons */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          {editMode ? 'Edit Template' : 'Preview Template'}
        </h1>
        <div className="flex items-center space-x-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setEditMode(!editMode)}
            className="flex items-center space-x-2"
          >
            {editMode ? (
              <>
                <Eye className="w-4 h-4" />
                <span>Preview</span>
              </>
            ) : (
              <>
                <Edit className="w-4 h-4" />
                <span>Edit</span>
              </>
            )}
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={isLoading}
            className="flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>{isLoading ? 'Saving...' : 'Save Template'}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
        </div>
      </div>

      {/* Content */}
      {editMode ? renderEditor() : renderPreview()}
    </div>
  );
};

export default TemplateEditor;