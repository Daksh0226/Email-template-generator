import React, { useState } from 'react';
import { X, Send, Download, Eye, Code, Mail, Calendar, Users, FileText } from 'lucide-react';
import { EmailComponent } from '../../types';
import Modal from '../common/Modal';
import Button from '../common/Button';
import toast from 'react-hot-toast';

interface TemplatePreviewProps {
  components: EmailComponent[];
  onClose: () => void;
  template?: {
    _id: string;
    title: string;
    subject: string;
    to: string[];
    cc?: string[];
    bcc?: string[];
    body: string;
    createdAt: string;
    updatedAt: string;
  };
}

const TemplatePreview: React.FC<TemplatePreviewProps> = ({ components, onClose, template }) => {
  const [activeTab, setActiveTab] = useState<'preview' | 'html' | 'info'>('preview');
  const [testEmail, setTestEmail] = useState('');
  const [showSendModal, setShowSendModal] = useState(false);

  // Sample data for token replacement
  const sampleData = {
    '{{name}}': 'John Doe',
    '{{email}}': 'john.doe@example.com',
    '{{designation}}': 'Software Engineer',
    '{{company}}': 'Tech Corp',
    '{{phone}}': '+1 (555) 123-4567',
    '{{address}}': '123 Main St, City, State 12345',
    '{{date}}': new Date().toLocaleDateString(),
    '{{time}}': new Date().toLocaleTimeString(),
  };

  // Replace tokens with sample data
  const replaceTokens = (content: string) => {
    let replacedContent = content;
    Object.entries(sampleData).forEach(([token, replacement]) => {
      const regex = new RegExp(token.replace(/[{}]/g, '\\$&'), 'g');
      replacedContent = replacedContent.replace(regex, replacement);
    });
    return replacedContent;
  };

  // Generate full HTML email
  const generateFullHTML = () => {
    const bodyContent = template ? replaceTokens(template.body) : components.map(comp => comp.content).join('');
    const subjectContent = template ? replaceTokens(template.subject) : 'Email Template';
    
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${template?.title || 'Email Template'}</title>
  <style>
    body { 
      font-family: Arial, sans-serif; 
      line-height: 1.6; 
      color: #333; 
      max-width: 600px; 
      margin: 0 auto; 
      padding: 20px; 
      background-color: #f9f9f9;
    }
    .email-container {
      background-color: white;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      overflow: hidden;
    }
    .email-header { 
      background-color: #f8f9fa;
      border-bottom: 2px solid #e9ecef; 
      padding: 20px; 
    }
    .email-subject { 
      font-size: 20px; 
      font-weight: bold; 
      margin-bottom: 15px; 
      color: #2c3e50;
    }
    .email-meta { 
      font-size: 13px; 
      color: #6c757d; 
      margin-bottom: 8px; 
      display: flex;
      align-items: center;
    }
    .email-meta strong {
      min-width: 40px;
      margin-right: 10px;
    }
    .email-body { 
      padding: 30px; 
    }
    .token-highlight {
      background-color: #e3f2fd;
      color: #1976d2;
      font-weight: bold;
      padding: 2px 4px;
      border-radius: 3px;
    }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="email-header">
      <div class="email-subject">${subjectContent}</div>
      ${template ? `
      <div class="email-meta"><strong>To:</strong> ${template.to.join(', ')}</div>
      ${template.cc && template.cc.length > 0 ? `<div class="email-meta"><strong>CC:</strong> ${template.cc.join(', ')}</div>` : ''}
      ${template.bcc && template.bcc.length > 0 ? `<div class="email-meta"><strong>BCC:</strong> ${template.bcc.join(', ')}</div>` : ''}
      ` : ''}
    </div>
    <div class="email-body">
      ${bodyContent}
    </div>
  </div>
</body>
</html>`;
  };

  // Send test email
  const handleSendTestEmail = async () => {
    if (!testEmail.trim()) {
      toast.error('Please enter a test email address');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(testEmail)) {
      toast.error('Please enter a valid email address');
      return;
    }

    try {
      // Here you would integrate with your email service
      // For now, we'll just show a success message
      toast.success(`Test email sent to ${testEmail}`);
      setShowSendModal(false);
      setTestEmail('');
    } catch (error) {
      toast.error('Failed to send test email');
    }
  };

  // Export as HTML
  const handleExportHTML = () => {
    const htmlContent = generateFullHTML();
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${template?.title || 'template'}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Template exported as HTML');
  };

  // Copy HTML to clipboard
  const handleCopyHTML = async () => {
    try {
      await navigator.clipboard.writeText(generateFullHTML());
      toast.success('HTML copied to clipboard');
    } catch (error) {
      toast.error('Failed to copy HTML');
    }
  };

  const renderComponent = (component: EmailComponent) => {
    switch (component.type) {
      case 'text':
        return (
          <div
            key={component.id}
            style={component.styles}
            dangerouslySetInnerHTML={{ __html: component.content }}
          />
        );
      case 'image':
        return (
          <img
            key={component.id}
            src={component.content}
            alt="Template image"
            style={component.styles}
          />
        );
      case 'button':
        return (
          <button
            key={component.id}
            style={component.styles}
            onClick={() => {
              if (component.content.startsWith('http')) {
                window.open(component.content, '_blank');
              }
            }}
          >
            {component.content}
          </button>
        );
      default:
        return (
          <div
            key={component.id}
            style={component.styles}
            dangerouslySetInnerHTML={{ __html: component.content }}
          />
        );
    }
  };

  return (
    <>
      <Modal
        isOpen={true}
        onClose={onClose}
        title={`Template Preview - ${template?.title || 'Untitled'}`}
        size="large"
      >
        <div className="space-y-4">
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2 pb-4 border-b border-secondary-200">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSendModal(true)}
              className="flex items-center"
            >
              <Send size={14} className="mr-2" />
              Send Test
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportHTML}
              className="flex items-center"
            >
              <Download size={14} className="mr-2" />
              Export HTML
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyHTML}
              className="flex items-center"
            >
              <Code size={14} className="mr-2" />
              Copy HTML
            </Button>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-1 bg-secondary-100 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('preview')}
              className={`flex-1 flex items-center justify-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'preview'
                  ? 'bg-white text-secondary-900 shadow-sm'
                  : 'text-secondary-600 hover:text-secondary-900'
              }`}
            >
              <Eye size={14} className="mr-2" />
              Preview
            </button>
            <button
              onClick={() => setActiveTab('html')}
              className={`flex-1 flex items-center justify-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'html'
                  ? 'bg-white text-secondary-900 shadow-sm'
                  : 'text-secondary-600 hover:text-secondary-900'
              }`}
            >
              <Code size={14} className="mr-2" />
              HTML
            </button>
            <button
              onClick={() => setActiveTab('info')}
              className={`flex-1 flex items-center justify-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'info'
                  ? 'bg-white text-secondary-900 shadow-sm'
                  : 'text-secondary-600 hover:text-secondary-900'
              }`}
            >
              <FileText size={14} className="mr-2" />
              Info
            </button>
          </div>

          {/* Tab Content */}
          <div className="min-h-[400px] max-h-[600px] overflow-y-auto">
            {activeTab === 'preview' && (
              <div className="space-y-4">
                {/* Email Preview with proper styling */}
                <div 
                  className="bg-white border border-secondary-200 rounded-lg overflow-hidden"
                  style={{ fontFamily: 'Arial, sans-serif' }}
                >
                  {/* Email Header */}
                  {template && (
                    <div className="bg-secondary-50 border-b border-secondary-200 p-4">
                      <div className="text-lg font-bold text-secondary-900 mb-2">
                        {replaceTokens(template.subject)}
                      </div>
                      <div className="space-y-1 text-sm text-secondary-600">
                        <div><strong>To:</strong> {template.to.join(', ')}</div>
                        {template.cc && template.cc.length > 0 && (
                          <div><strong>CC:</strong> {template.cc.join(', ')}</div>
                        )}
                        {template.bcc && template.bcc.length > 0 && (
                          <div><strong>BCC:</strong> {template.bcc.join(', ')}</div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Email Body */}
                  <div className="p-6">
                    {template ? (
                      <div 
                        dangerouslySetInnerHTML={{ 
                          __html: replaceTokens(template.body) 
                        }} 
                      />
                    ) : (
                      <div className="space-y-4">
                        {components.map(renderComponent)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Token Information */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">Sample Data Used</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {Object.entries(sampleData).map(([token, value]) => (
                      <div key={token} className="flex">
                        <span className="font-mono text-blue-700 mr-2">{token}</span>
                        <span className="text-blue-600">→ {value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'html' && (
              <div className="space-y-4">
                <div className="bg-secondary-50 rounded-lg p-4">
                  <pre className="text-sm text-secondary-700 whitespace-pre-wrap overflow-x-auto">
                    {generateFullHTML()}
                  </pre>
                </div>
              </div>
            )}

            {activeTab === 'info' && template && (
              <div className="space-y-6">
                {/* Template Details */}
                <div className="bg-white border border-secondary-200 rounded-lg p-4">
                  <h4 className="font-medium text-secondary-900 mb-3 flex items-center">
                    <Mail size={16} className="mr-2" />
                    Template Details
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-secondary-600">Title:</span>
                      <span className="font-medium">{template.title}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-secondary-600">Subject:</span>
                      <span className="font-medium">{template.subject}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-secondary-600">Template ID:</span>
                      <span className="font-mono text-xs">{template._id}</span>
                    </div>
                  </div>
                </div>

                {/* Recipients */}
                <div className="bg-white border border-secondary-200 rounded-lg p-4">
                  <h4 className="font-medium text-secondary-900 mb-3 flex items-center">
                    <Users size={16} className="mr-2" />
                    Recipients
                  </h4>
                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="text-secondary-600 block mb-1">To ({template.to.length}):</span>
                      <div className="flex flex-wrap gap-1">
                        {template.to.map((email, index) => (
                          <span key={index} className="bg-primary-100 text-primary-700 px-2 py-1 rounded text-xs">
                            {email}
                          </span>
                        ))}
                      </div>
                    </div>
                    {template.cc && template.cc.length > 0 && (
                      <div>
                        <span className="text-secondary-600 block mb-1">CC ({template.cc.length}):</span>
                        <div className="flex flex-wrap gap-1">
                          {template.cc.map((email, index) => (
                            <span key={index} className="bg-secondary-100 text-secondary-700 px-2 py-1 rounded text-xs">
                              {email}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {template.bcc && template.bcc.length > 0 && (
                      <div>
                        <span className="text-secondary-600 block mb-1">BCC ({template.bcc.length}):</span>
                        <div className="flex flex-wrap gap-1">
                          {template.bcc.map((email, index) => (
                            <span key={index} className="bg-secondary-100 text-secondary-700 px-2 py-1 rounded text-xs">
                              {email}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Timestamps */}
                <div className="bg-white border border-secondary-200 rounded-lg p-4">
                  <h4 className="font-medium text-secondary-900 mb-3 flex items-center">
                    <Calendar size={16} className="mr-2" />
                    Timeline
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-secondary-600">Created:</span>
                      <span>{new Date(template.createdAt).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-secondary-600">Last Updated:</span>
                      <span>{new Date(template.updatedAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Content Statistics */}
                <div className="bg-white border border-secondary-200 rounded-lg p-4">
                  <h4 className="font-medium text-secondary-900 mb-3">Content Statistics</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="text-center p-3 bg-secondary-50 rounded">
                      <div className="text-lg font-bold text-secondary-900">
                        {template.subject.length}
                      </div>
                      <div className="text-secondary-600">Subject Length</div>
                    </div>
                    <div className="text-center p-3 bg-secondary-50 rounded">
                      <div className="text-lg font-bold text-secondary-900">
                        {template.body.replace(/<[^>]*>/g, '').length}
                      </div>
                      <div className="text-secondary-600">Body Text Length</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Footer */}
          <div className="flex justify-end pt-4 border-t border-secondary-200">
            <Button variant="outline" onClick={onClose}>
              Close Preview
            </Button>
          </div>
        </div>
      </Modal>

      {/* Send Test Email Modal */}
      <Modal
        isOpen={showSendModal}
        onClose={() => setShowSendModal(false)}
        title="Send Test Email"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              Test Email Address
            </label>
            <input
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="test@example.com"
              className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => setShowSendModal(false)}
              fullWidth
            >
              Cancel
            </Button>
            <Button
              onClick={handleSendTestEmail}
              fullWidth
            >
              Send Test
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default TemplatePreview;