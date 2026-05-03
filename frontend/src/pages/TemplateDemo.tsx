import React, { useState } from 'react';
import { ArrowLeft, Play, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SimpleTemplateEditor from '../components/common/SimpleTemplateEditor';
import Button from '../components/common/Button';
import { Template } from '../types';
import toast from 'react-hot-toast';

const TemplateDemo: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  console.log('TemplateDemo component loaded');

  React.useEffect(() => {
    console.log('TemplateDemo component mounted');
  }, []);

  // Demo template with sample data
  const demoTemplate: Template = {
    _id: 'demo-template',
    title: 'Welcome Email Template',
    subject: 'Welcome to {{company}}, {{name}}!',
    to: ['user@example.com'],
    cc: ['manager@company.com'],
    bcc: [],
    body: `
      <h2>Welcome aboard, {{name}}!</h2>
      <p>We're excited to have you join our team at <strong>{{company}}</strong>.</p>
      <p>Here are your details:</p>
      <ul>
        <li><strong>Name:</strong> {{name}}</li>
        <li><strong>Email:</strong> {{email}}</li>
        <li><strong>Designation:</strong> {{designation}}</li>
        <li><strong>Start Date:</strong> {{date}}</li>
      </ul>
      <p>Please reach out to your manager or HR if you have any questions.</p>
      <p>Best regards,<br>The {{company}} Team</p>
    `,
    bodyType: 'html',
    attachments: [],
    images: [],
    projectId: 'demo-project',
    userId: 'demo-user',
    createdBy: 'demo-user',
    updatedBy: 'demo-user',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const [currentTemplate, setCurrentTemplate] = useState<Template>(demoTemplate);

  const handleSave = async (templateData: Partial<Template>) => {
    console.log('Demo handleSave called with:', templateData);
    setIsLoading(true);
    try {
      // Simulate API call
      console.log('Simulating API call...');
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Update current template with new data
      setCurrentTemplate(prev => ({ ...prev, ...templateData }));
      
      toast.success('Demo template saved successfully!');
      console.log('Demo template saved:', templateData);
    } catch (error) {
      console.error('Demo save error:', error);
      toast.error('Failed to save template');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async (templateData: Partial<Template>) => {
    console.log('Demo handleSend called with:', templateData);
    setIsLoading(true);
    try {
      // Simulate sending email
      console.log('Simulating email send...');
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.success('Demo email sent successfully!');
      console.log('Demo email sent:', templateData);
    } catch (error) {
      console.error('Demo send error:', error);
      toast.error('Failed to send email');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard');
  };

  const resetTemplate = () => {
    setCurrentTemplate(demoTemplate);
    toast.success('Template reset to demo data');
  };

  return (
    <div className="w-full min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft size={20} />
                <span>Back to Dashboard</span>
              </button>
              <div className="h-6 w-px bg-gray-300" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Template Editor Demo</h1>
                <p className="text-sm text-gray-600 mt-1">
                  Experience the rich text editor with token insertion and email management
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={resetTemplate}
                className="flex items-center space-x-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reset Demo</span>
              </Button>
              <div className="flex items-center space-x-2 px-3 py-2 bg-blue-50 rounded-lg">
                <Play className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-700">Live Demo</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Demo Features Info */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">🚀 Demo Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">Rich Text Editor</h3>
              <p className="text-sm text-gray-600">
                Both Subject and Body support formatting, tokens, and HTML output
              </p>
            </div>
            <div className="bg-white rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">Dynamic Tokens</h3>
              <p className="text-sm text-gray-600">
                Insert {'{{name}}'}, {'{{email}}'}, {'{{company}}'} and more with live preview
              </p>
            </div>
            <div className="bg-white rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">Email Management</h3>
              <p className="text-sm text-gray-600">
                Multi-email selection with autocomplete for To, CC, and BCC
              </p>
            </div>
          </div>
        </div>

        {/* Template Editor */}
        <SimpleTemplateEditor
          template={currentTemplate}
          onSave={handleSave}
          onSend={handleSend}
          onCancel={handleCancel}
          isLoading={isLoading}
          mode="edit"
        />

        {/* Instructions */}
        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">📝 Try These Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Rich Text Editing:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Use the toolbar to format text (bold, italic, colors)</li>
                <li>• Insert tokens by clicking the token buttons</li>
                <li>• Preview your changes in real-time</li>
                <li>• Switch between Edit and Preview modes</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Email Management:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Type email addresses and press Enter to add them</li>
                <li>• Use commas or semicolons as separators</li>
                <li>• Add multiple recipients, CC, and BCC</li>
                <li>• Email validation is built-in</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateDemo;