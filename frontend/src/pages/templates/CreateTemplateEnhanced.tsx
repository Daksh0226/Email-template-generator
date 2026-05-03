import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Eye, Settings } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

import { useAppStore } from '../../store/useAppStore';
import { TemplateForm } from '../../types';
import Button from '../../components/common/Button';
import EmailSelector from '../../components/common/EmailSelector';
import Modal from '../../components/common/Modal';
import ManageTokensModal from '../../components/templates/ManageTokensModal';
import SimpleRichTextEditor from '../../components/templates/SimpleRichTextEditor';
import TemplatePreview from '../../components/template-builder/TemplatePreview';
import '../../styles/EmailTemplateEditor.css';

interface Token {
  _id?: string;
  name: string;
  value: string;
  description?: string;
  isDefault?: boolean;
}





const CreateTemplateEnhanced: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { createTemplate, isLoading, tokens, fetchTokens } = useAppStore();
  
  const [showPreview, setShowPreview] = useState(false);
  const [showTokenManagement, setShowTokenManagement] = useState(false);
  
  // Refs for the editors
  const subjectRef = useRef<any>(null);
  const bodyRef = useRef<any>(null);
  
  // State for managing available tokens in each section
  const [subjectTokens, setSubjectTokens] = useState<Token[]>([]);
  const [bodyTokens, setBodyTokens] = useState<Token[]>([]);

  // Default tokens if none are available
  const defaultTokens: Token[] = [
    { name: 'Name', value: 'name', description: 'Recipient\'s full name', isDefault: true },
    { name: 'Email', value: 'email', description: 'Recipient\'s email address', isDefault: true },
    { name: 'Designation', value: 'designation', description: 'Job title or position', isDefault: true },
    { name: 'Company', value: 'company', description: 'Company name', isDefault: true },
    { name: 'Phone', value: 'phone', description: 'Phone number', isDefault: true },
    { name: 'Address', value: 'address', description: 'Recipient\'s address', isDefault: true },
  ];

  const availableTokens = tokens.length > 0 ? tokens : defaultTokens;

  useEffect(() => {
    fetchTokens();
  }, [fetchTokens]);

  // Initialize token lists with default tokens
  useEffect(() => {
    setSubjectTokens(availableTokens);
    setBodyTokens(availableTokens);
  }, [availableTokens]);

  // Function to add token to subject list
  const addTokenToSubject = (token: Token) => {
    setSubjectTokens(prev => {
      const exists = prev.some(t => t.value === token.value);
      if (!exists) {
        return [...prev, token];
      }
      return prev;
    });
  };

  // Function to add token to body list
  const addTokenToBody = (token: Token) => {
    setBodyTokens(prev => {
      const exists = prev.some(t => t.value === token.value);
      if (!exists) {
        return [...prev, token];
      }
      return prev;
    });
  };

  // Function to add token to both lists
  const addTokenToBoth = (token: Token) => {
    addTokenToSubject(token);
    addTokenToBody(token);
  };

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TemplateForm>({
    defaultValues: {
      title: '',
      subject: '',
      to: [],
      cc: [],
      bcc: [],
      body: '',
    },
  });

  const watchedValues = watch();

  // Token insertion functions
  const insertTokenToSubject = (token: Token) => {
    if (subjectRef.current) {
      try {
        const quill = subjectRef.current.getEditor();
        const range = quill.getSelection();
        const index = range ? range.index : quill.getLength();
        
        const tokenValue = `{{${token.value}}}`;
        
        // Insert the token with styling
        quill.insertText(index, tokenValue);
        
        // Apply formatting to the inserted token
        quill.formatText(index, tokenValue.length, {
          'background': '#e3f2fd',
          'color': '#1976d2',
          'bold': true,
        });
        
        // Move cursor after the inserted token
        quill.setSelection(index + tokenValue.length);
        
        // Focus back to the editor
        quill.focus();
        
        toast.success(`${token.name} added to subject`);
      } catch (error) {
        console.error('Error inserting token to subject:', error);
        toast.error('Failed to insert token to subject');
      }
    }
  };

  const insertTokenToBody = (token: Token) => {
    if (bodyRef.current) {
      try {
        const quill = bodyRef.current.getEditor();
        const range = quill.getSelection();
        const index = range ? range.index : quill.getLength();
        
        const tokenValue = `{{${token.value}}}`;
        
        // Insert the token with styling
        quill.insertText(index, tokenValue);
        
        // Apply formatting to the inserted token
        quill.formatText(index, tokenValue.length, {
          'background': '#e3f2fd',
          'color': '#1976d2',
          'bold': true,
        });
        
        // Move cursor after the inserted token
        quill.setSelection(index + tokenValue.length);
        
        // Focus back to the editor
        quill.focus();
        
        toast.success(`${token.name} added to body`);
      } catch (error) {
        console.error('Error inserting token to body:', error);
        toast.error('Failed to insert token to body');
      }
    }
  };

  const onSubmit = async (data: TemplateForm) => {
    if (!projectId) return;

    // Validate required fields
    if (!data.title.trim()) {
      toast.error('Please enter a template title');
      return;
    }

    if (!data.subject.trim()) {
      toast.error('Please enter an email subject');
      return;
    }

    if (!data.body.trim() || data.body === '<p><br></p>') {
      toast.error('Please enter email body content');
      return;
    }

    if (!data.to || data.to.length === 0) {
      toast.error('Please add at least one recipient');
      return;
    }

    try {
      await createTemplate(projectId, data);
      toast.success('Template created successfully!');
      navigate(`/projects/${projectId}`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to create template');
    }
  };

  const generatePreview = () => {
    // Validate required fields before showing preview
    if (!watchedValues.title.trim()) {
      toast.error('Please enter a template title');
      return;
    }

    if (!watchedValues.subject.trim()) {
      toast.error('Please enter an email subject');
      return;
    }

    if (!watchedValues.body.trim() || watchedValues.body === '<p><br></p>') {
      toast.error('Please enter email body content');
      return;
    }

    if (!watchedValues.to || watchedValues.to.length === 0) {
      toast.error('Please add at least one recipient');
      return;
    }

    setShowPreview(true);
  };

  return (
    <div className="w-full h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-2 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate(`/projects/${projectId}`)}
              className="p-1.5 hover:bg-gray-100 rounded transition-colors"
            >
              <ArrowLeft size={16} className="text-gray-600" />
            </button>
            <h1 className="text-lg font-semibold text-gray-900">Create Email Template</h1>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={generatePreview}
              className="flex items-center space-x-1 px-3 py-1.5 text-sm"
            >
              <Eye size={14} />
              <span>Preview</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowTokenManagement(true)}
              className="flex items-center space-x-1 px-3 py-1.5 text-sm"
            >
              <Settings size={14} />
              <span>Manage Tokens</span>
            </Button>
            <Button
              type="submit"
              form="template-form"
              disabled={isLoading}
              className="flex items-center space-x-1 px-3 py-1.5 text-sm"
            >
              <Save size={14} />
              <span>{isLoading ? 'Saving...' : 'Save Template'}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-3 overflow-hidden">
        <form id="template-form" onSubmit={handleSubmit(onSubmit)} className="h-full">
          <div className="grid grid-cols-12 gap-3 h-full">
            {/* Left Column - Template Details & Recipients */}
            <div className="col-span-4 space-y-3">
              {/* Template Title */}
              <div className="bg-white rounded border border-gray-200 p-3">
                <h3 className="text-sm font-medium text-gray-900 mb-2">Template Details</h3>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Template Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register('title', { required: 'Template title is required' })}
                    type="text"
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="Enter template title"
                  />
                  {errors.title && (
                    <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
                  )}
                </div>
              </div>

              {/* Email Recipients */}
              <div className="bg-white rounded border border-gray-200 p-3 flex-1">
                <h3 className="text-sm font-medium text-gray-900 mb-2">Recipients</h3>
                <div className="space-y-2">
                  <EmailSelector
                    label="To Recipients"
                    required
                    value={watchedValues.to}
                    onChange={(emails) => setValue('to', emails)}
                    placeholder="Enter recipient emails..."
                    suggestions={['admin@company.com']}
                  />
                  
                  <EmailSelector
                    label="CC Recipients"
                    value={watchedValues.cc}
                    onChange={(emails) => setValue('cc', emails)}
                    placeholder="Enter CC emails..."
                    suggestions={['manager@company.com']}
                  />
                  
                  <EmailSelector
                    label="BCC Recipients"
                    value={watchedValues.bcc}
                    onChange={(emails) => setValue('bcc', emails)}
                    placeholder="Enter BCC emails..."
                    suggestions={['archive@company.com']}
                  />
                </div>
              </div>
            </div>

            {/* Right Column - Email Content */}
            <div className="col-span-8 flex flex-col">
              <div className="bg-white rounded border border-gray-200 p-3 flex-1 flex flex-col">
                <h3 className="text-sm font-medium text-gray-900 mb-3">Email Content</h3>
                
                <div className="flex-1 flex flex-col space-y-3">
                  {/* Subject Line Section */}
                  <div className="border border-gray-200 rounded p-3">
                    <div className="subject-editor">
                      <SimpleRichTextEditor
                        ref={subjectRef}
                        label="Subject Line"
                        required
                        value={watchedValues.subject}
                        onChange={(value) => setValue('subject', value)}
                        placeholder="Enter email subject..."
                        height="100px"
                      />
                    </div>
                    
                    {/* Available Variables for Subject */}
                    <div className="mt-2">
                      <div className="text-xs font-medium text-gray-700 mb-1">Available Variables</div>
                      <div className="flex flex-wrap gap-1">
                        {subjectTokens.map((token) => (
                          <button
                            key={`subject-${token.value}`}
                            type="button"
                            onClick={() => insertTokenToSubject(token)}
                            className="token-btn-subject inline-flex items-center px-2 py-1 text-xs font-mono border rounded transition-colors hover:shadow-sm"
                          >
                            {`{{${token.value}}}`}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Email Body Section */}
                  <div className="border border-gray-200 rounded p-3 flex-1 flex flex-col">
                    <div className="flex-1 body-editor">
                      <SimpleRichTextEditor
                        ref={bodyRef}
                        label="Email Body"
                        required
                        value={watchedValues.body}
                        onChange={(value) => setValue('body', value)}
                        placeholder="Compose your email message..."
                        height="300px"
                      />
                    </div>
                    
                    {/* Available Variables for Body */}
                    <div className="mt-2">
                      <div className="text-xs font-medium text-gray-700 mb-1">Available Variables</div>
                      <div className="flex flex-wrap gap-1">
                        {bodyTokens.map((token) => (
                          <button
                            key={`body-${token.value}`}
                            type="button"
                            onClick={() => insertTokenToBody(token)}
                            className="token-btn-body inline-flex items-center px-2 py-1 text-xs font-mono border rounded transition-colors hover:shadow-sm"
                          >
                            {`{{${token.value}}}`}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Preview Modal */}
      {showPreview && (
        <TemplatePreview
          components={[{
            id: 'preview',
            type: 'text' as const,
            content: watchedValues.body,
            styles: {
              fontSize: '16px',
              color: '#333333',
              padding: '10px',
              textAlign: 'left' as const,
            }
          }]}
          template={{
            _id: 'preview-template',
            title: watchedValues.title,
            subject: watchedValues.subject,
            to: watchedValues.to,
            cc: watchedValues.cc,
            bcc: watchedValues.bcc,
            body: watchedValues.body,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }}
          onClose={() => setShowPreview(false)}
        />
      )}

      {/* Manage Tokens Modal */}
      <ManageTokensModal
        isOpen={showTokenManagement}
        onClose={() => setShowTokenManagement(false)}
        onInsertToSubject={insertTokenToSubject}
        onInsertToBody={insertTokenToBody}
        onAddTokenToBoth={addTokenToBoth}
        subjectRef={subjectRef}
        bodyRef={bodyRef}
      />
    </div>
  );
};

export default CreateTemplateEnhanced;