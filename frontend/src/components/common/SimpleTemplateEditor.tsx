import React, { useState } from 'react';
import { ArrowLeft, Save, Send } from 'lucide-react';
import Button from './Button';
import Input from './Input';
import { Template } from '../../types';

interface SimpleTemplateEditorProps {
  template?: Partial<Template>;
  onSave: (template: Partial<Template>) => void;
  onCancel: () => void;
  onSend?: (template: Partial<Template>) => void;
  isLoading?: boolean;
  mode?: 'create' | 'edit';
}

const SimpleTemplateEditor: React.FC<SimpleTemplateEditorProps> = ({
  template,
  onSave,
  onCancel,
  onSend,
  isLoading = false,
  mode = 'create'
}) => {
  const [formData, setFormData] = useState({
    title: template?.title || '',
    subject: template?.subject || '',
    to: template?.to || [''],
    cc: template?.cc || [],
    bcc: template?.bcc || [],
    body: template?.body || '<p>Enter your email content here...</p>',
  });

  const handleSave = () => {
    console.log('Simple editor save clicked');
    onSave(formData);
  };

  const handleSend = () => {
    if (onSend) {
      console.log('Simple editor send clicked');
      onSend(formData);
    }
  };

  return (
    <div className="w-full bg-white rounded-lg shadow-sm p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {mode === 'create' ? 'Create New Template' : 'Edit Template'}
        </h1>
        <p className="text-gray-600">
          {mode === 'create' ? 'Create a new email template' : 'Edit your email template'}
        </p>
      </div>

      <div className="space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Template Title
          </label>
          <Input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Enter template title"
            required
          />
        </div>

        {/* Subject */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Subject
          </label>
          <Input
            type="text"
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            placeholder="Enter email subject"
            required
          />
        </div>

        {/* To */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            To
          </label>
          <Input
            type="email"
            value={formData.to[0]}
            onChange={(e) => setFormData({ ...formData, to: [e.target.value] })}
            placeholder="recipient@example.com"
            required
          />
        </div>

        {/* Body */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Message Body
          </label>
          <textarea
            value={formData.body}
            onChange={(e) => setFormData({ ...formData, body: e.target.value })}
            rows={8}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter your email content here..."
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-6 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Cancel
          </Button>

          <div className="flex space-x-3">
            {onSend && (
              <Button
                type="button"
                variant="outline"
                onClick={handleSend}
                disabled={isLoading}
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
    </div>
  );
};

export default SimpleTemplateEditor;