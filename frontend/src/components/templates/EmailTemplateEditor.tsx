import React, { useState, useRef, useEffect } from 'react';
import { Eye, Settings, Save, Plus, X } from 'lucide-react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useAppStore } from '../../store/useAppStore';
import ManageTokensModal from './ManageTokensModal';
import '../../styles/EmailTemplateEditor.css';

interface EmailFormData {
  title: string;
  subject: string;
  body: string;
  to: string[];
  cc: string[];
  bcc: string[];
}

interface Variable {
  id: string;
  name: string;
  value: string;
  description: string;
}

const EmailTemplateEditor: React.FC = () => {
  const { tokens, fetchTokens } = useAppStore();
  
  const [formData, setFormData] = useState<EmailFormData>({
    title: '',
    subject: '',
    body: '',
    to: [],
    cc: [],
    bcc: []
  });

  const [toInput, setToInput] = useState('');
  const [ccInput, setCcInput] = useState('');
  const [bccInput, setBccInput] = useState('');
  const [currentFocus, setCurrentFocus] = useState<'subject' | 'body'>('subject');
  const [isManageTokensOpen, setIsManageTokensOpen] = useState(false);

  const subjectRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<ReactQuill>(null);

  // Default variables (only 2)
  const defaultVariables: Variable[] = [
    { id: 'default-1', name: 'Name', value: 'name', description: 'Recipient name' },
    { id: 'default-2', name: 'Email', value: 'email', description: 'Recipient email' }
  ];

  // Combine default variables with tokens from manage token
  const availableVariables: Variable[] = [
    ...defaultVariables,
    ...tokens.map(token => ({
      id: token._id || token.name,
      name: token.name,
      value: token.value,
      description: token.description || `Custom token: ${token.name}`
    }))
  ];

  // Fetch tokens when component mounts
  useEffect(() => {
    fetchTokens();
  }, [fetchTokens]);

  // Quill toolbar modules
  const modules = {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      ['link'],
      ['clean']
    ]
  };

  const formats = ['bold', 'italic', 'underline', 'strike', 'link'];

  // Handle email input parsing
  const parseEmails = (input: string): string[] => {
    const separators = /[,;\s]+/;
    return input
      .split(separators)
      .map(email => email.trim())
      .filter(email => email.length > 0 && email.includes('@'));
  };

  // Handle email input keydown
  const handleEmailKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    type: 'to' | 'cc' | 'bcc'
  ) => {
    const separators = ['Enter', 'Tab', ',', ';', ' '];
    const input = e.currentTarget.value;
    
    if (separators.includes(e.key) && input.includes('@')) {
      e.preventDefault();
      const emails = parseEmails(input);
      if (emails.length > 0) {
        setFormData(prev => ({
          ...prev,
          [type]: [...prev[type], ...emails]
        }));
        
        // Clear input
        if (type === 'to') setToInput('');
        if (type === 'cc') setCcInput('');
        if (type === 'bcc') setBccInput('');
      }
    }
  };

  // Remove email from list
  const removeEmail = (email: string, type: 'to' | 'cc' | 'bcc') => {
    setFormData(prev => ({
      ...prev,
      [type]: prev[type].filter(e => e !== email)
    }));
  };

  // Insert variable at cursor position
  const insertVariable = (variable: Variable) => {
    const token = `{{${variable.value}}}`;
    
    if (currentFocus === 'subject' && subjectRef.current) {
      const input = subjectRef.current;
      const start = input.selectionStart || 0;
      const end = input.selectionEnd || 0;
      const currentValue = formData.subject;
      const newValue = currentValue.substring(0, start) + token + currentValue.substring(end);
      
      setFormData(prev => ({ ...prev, subject: newValue }));
      
      // Set cursor position after the inserted token
      setTimeout(() => {
        input.focus();
        input.setSelectionRange(start + token.length, start + token.length);
      }, 0);
    } else if (currentFocus === 'body' && bodyRef.current) {
      const editor = bodyRef.current.getEditor();
      const range = editor.getSelection();
      const index = range ? range.index : editor.getLength();
      editor.insertText(index, token);
      editor.setSelection(index + token.length, 0);
    }
  };

  // Insert token from modal to subject
  const insertTokenToSubject = (token: any) => {
    const tokenText = `{{${token.value}}}`;
    
    if (subjectRef.current) {
      const input = subjectRef.current;
      const start = input.selectionStart || 0;
      const end = input.selectionEnd || 0;
      const currentValue = formData.subject;
      const newValue = currentValue.substring(0, start) + tokenText + currentValue.substring(end);
      
      setFormData(prev => ({ ...prev, subject: newValue }));
      
      setTimeout(() => {
        input.focus();
        input.setSelectionRange(start + tokenText.length, start + tokenText.length);
      }, 0);
    }
  };

  // Insert token from modal to body
  const insertTokenToBody = (token: any) => {
    const tokenText = `{{${token.value}}}`;
    
    if (bodyRef.current) {
      const editor = bodyRef.current.getEditor();
      const range = editor.getSelection();
      const index = range ? range.index : editor.getLength();
      editor.insertText(index, tokenText);
      editor.setSelection(index + tokenText.length, 0);
    }
  };

  // Handle form submission
  const handleSave = () => {
    console.log('Saving template:', formData);
    // Add save logic here
  };

  const handlePreview = () => {
    console.log('Preview template:', formData);
    // Add preview logic here
  };

  const handleManageTokens = () => {
    console.log('Manage tokens');
    // Add token management logic here
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Email Template Editor</h1>
          <p className="text-gray-600 mt-1">Create and customize your email templates</p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* LEFT COLUMN - Template Details & Recipients */}
          <div className="space-y-6">
            {/* Template Details */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Template Details</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Template Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter template title"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Recipients */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Recipients</h2>
              
              {/* To Recipients */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  To Recipients *
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.to.map((email, index) => (
                    <span
                      key={index}
                      className="email-badge bg-blue-100 text-blue-800"
                    >
                      <span className="email-text">{email}</span>
                      <button
                        onClick={() => removeEmail(email, 'to')}
                        className="remove-btn text-blue-600 hover:text-blue-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <input
                  type="email"
                  value={toInput}
                  onChange={(e) => setToInput(e.target.value)}
                  onKeyDown={(e) => handleEmailKeyDown(e, 'to')}
                  placeholder="Enter recipient emails..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Press Enter, Tab, comma, semicolon, or space after @ to add emails
                </p>
              </div>

              {/* CC Recipients */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  CC Recipients
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.cc.map((email, index) => (
                    <span
                      key={index}
                      className="email-badge bg-gray-100 text-gray-800"
                    >
                      <span className="email-text">{email}</span>
                      <button
                        onClick={() => removeEmail(email, 'cc')}
                        className="remove-btn text-gray-600 hover:text-gray-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <input
                  type="email"
                  value={ccInput}
                  onChange={(e) => setCcInput(e.target.value)}
                  onKeyDown={(e) => handleEmailKeyDown(e, 'cc')}
                  placeholder="Enter CC emails..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Press Enter, Tab, comma, semicolon, or space after @ to add emails
                </p>
              </div>

              {/* BCC Recipients */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  BCC Recipients
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.bcc.map((email, index) => (
                    <span
                      key={index}
                      className="email-badge bg-gray-100 text-gray-800"
                    >
                      <span className="email-text">{email}</span>
                      <button
                        onClick={() => removeEmail(email, 'bcc')}
                        className="remove-btn text-gray-600 hover:text-gray-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <input
                  type="email"
                  value={bccInput}
                  onChange={(e) => setBccInput(e.target.value)}
                  onKeyDown={(e) => handleEmailKeyDown(e, 'bcc')}
                  placeholder="Enter BCC emails..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Press Enter, Tab, comma, semicolon, or space after @ to add emails
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN - Email Content */}
          <div className="space-y-6">
            {/* Top Action Buttons */}
            <div className="flex justify-end space-x-3">
              <button
                onClick={handlePreview}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <Eye className="w-4 h-4 mr-2" />
                Preview
              </button>
              <button
                onClick={handleManageTokens}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <Settings className="w-4 h-4 mr-2" />
                Manage Tokens
              </button>
              <button
                onClick={handleSave}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Template
              </button>
            </div>

            {/* Email Content */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">Email Content</h2>
              
              {/* Email Editor Container - Groups Subject + Body */}
              <div className="border border-gray-300 rounded-md p-4 bg-gray-50">
                
                {/* Subject Line - Outside Rich Text Editor */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject Line *
                  </label>
                  <input
                    ref={subjectRef}
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                    onFocus={() => setCurrentFocus('subject')}
                    placeholder="Enter your email subject..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base bg-white text-left"
                    style={{
                      textAlign: 'left',
                      direction: 'ltr'
                    }}
                  />
                </div>

                {/* Subject Available Variables */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Available Variables
                    </label>
                    <button
                      onClick={() => setIsManageTokensOpen(true)}
                      className="flex items-center gap-1 px-3 py-1 text-xs bg-blue-50 text-blue-600 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors"
                    >
                      <Settings className="w-3 h-3" />
                      Manage Tokens
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {availableVariables.map((variable) => (
                      <button
                        key={variable.id}
                        onClick={() => insertVariable(variable)}
                        className="variable-badge subject-variable"
                        title={variable.description}
                      >
                        {`{{${variable.value}}}`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Vertical Spacing Divider */}
                <div className="border-t border-gray-200 my-6"></div>

                {/* Email Body - Rich Text Editor */}
                <div className="mb-0">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Body *
                  </label>
                  <div className="body-editor bg-white rounded-md border border-gray-300">
                    <ReactQuill
                      ref={bodyRef}
                      value={formData.body}
                      onChange={(value) => setFormData(prev => ({ ...prev, body: value }))}
                      onFocus={() => setCurrentFocus('body')}
                      placeholder="Compose your email message..."
                      modules={modules}
                      formats={formats}
                      style={{ 
                        height: '400px',
                        maxHeight: '400px'
                      }}
                    />
                  </div>
                  
                  {/* Body Available Variables */}
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Body Variables
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {availableVariables.map((variable) => (
                        <button
                          key={variable.id}
                          onClick={() => insertVariable(variable)}
                          className="variable-badge body-variable"
                          title={variable.description}
                        >
                          {`{{${variable.value}}}`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Manage Tokens Modal */}
      <ManageTokensModal
        isOpen={isManageTokensOpen}
        onClose={() => setIsManageTokensOpen(false)}
        onInsertToSubject={insertTokenToSubject}
        onInsertToBody={insertTokenToBody}
        subjectRef={subjectRef}
        bodyRef={bodyRef}
      />
    </div>
  );
};

export default EmailTemplateEditor;