import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Eye } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { EmailComponent } from '../../types';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import SimpleTemplateEditor from '../../components/common/SimpleTemplateEditor';
import TemplateBuilder from '../../components/template-builder/TemplateBuilder';
import toast from 'react-hot-toast';

const CreateTemplate: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { createTemplate, isLoading } = useAppStore();
  
  const [step, setStep] = useState<'details' | 'builder'>('details');
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    to: [''],
    cc: [] as string[],
    bcc: [] as string[],
    body: '',
    attachments: [] as string[]
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleEmailChange = (index: number, value: string, field: 'to' | 'cc' | 'bcc') => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((email, i) => i === index ? value : email)
    }));
  };

  const addEmailField = (field: 'to' | 'cc' | 'bcc') => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeEmailField = (index: number, field: 'to' | 'cc' | 'bcc') => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const validateDetails = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Template title is required';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Email subject is required';
    }

    const validEmails = formData.to.filter(email => email.trim() && /\S+@\S+\.\S+/.test(email));
    if (validEmails.length === 0) {
      newErrors.to = 'At least one valid recipient email is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (validateDetails()) {
      setStep('builder');
    }
  };

  const handleSaveTemplate = async (components: EmailComponent[], htmlContent: string) => {
    if (!projectId) return;

    try {
      const templateData = {
        ...formData,
        to: formData.to.filter(email => email.trim()),
        cc: formData.cc.filter(email => email.trim()),
        bcc: formData.bcc.filter(email => email.trim()),
        body: htmlContent
      };

      await createTemplate(projectId, templateData);
      toast.success('Template created successfully!');
      navigate(`/projects/${projectId}`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to create template');
    }
  };

  if (step === 'builder') {
    return (
      <div className="h-screen flex flex-col">
        <div className="bg-white border-b border-secondary-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setStep('details')}
                className="p-2 hover:bg-secondary-100 rounded-lg transition-colors"
              >
                <ArrowLeft size={20} className="text-secondary-600" />
              </button>
              <div>
                <h1 className="text-lg font-semibold text-secondary-900">
                  {formData.title}
                </h1>
                <p className="text-sm text-secondary-600">{formData.subject}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex-1">
          <TemplateBuilder
            onSave={handleSaveTemplate}
            isLoading={isLoading}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate(`/projects/${projectId}`)}
          className="p-2 hover:bg-secondary-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={20} className="text-secondary-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Create New Template</h1>
          <p className="text-secondary-600 mt-1">
            Set up your email template details
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
        <form className="space-y-6">
          {/* Template Details */}
          <div>
            <Input
              label="Template Title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              error={errors.title}
              placeholder="Enter template title"
              required
            />
          </div>

          <div>
            <Input
              label="Email Subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              error={errors.subject}
              placeholder="Enter email subject"
              required
            />
          </div>

          {/* Recipients */}
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              To Recipients <span className="text-red-500">*</span>
            </label>
            {formData.to.map((email, index) => (
              <div key={index} className="flex items-center space-x-2 mb-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => handleEmailChange(index, e.target.value, 'to')}
                  placeholder="recipient@example.com"
                  className="flex-1 px-3 py-2 border border-secondary-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                {formData.to.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeEmailField(index, 'to')}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => addEmailField('to')}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              + Add recipient
            </button>
            {errors.to && (
              <p className="mt-1 text-sm text-red-600">{errors.to}</p>
            )}
          </div>

          {/* CC Recipients */}
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              CC Recipients
            </label>
            {formData.cc.map((email, index) => (
              <div key={index} className="flex items-center space-x-2 mb-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => handleEmailChange(index, e.target.value, 'cc')}
                  placeholder="cc@example.com"
                  className="flex-1 px-3 py-2 border border-secondary-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => removeEmailField(index, 'cc')}
                  className="p-2 text-red-600 hover:bg-red-50 rounded"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addEmailField('cc')}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              + Add CC recipient
            </button>
          </div>

          {/* BCC Recipients */}
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              BCC Recipients
            </label>
            {formData.bcc.map((email, index) => (
              <div key={index} className="flex items-center space-x-2 mb-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => handleEmailChange(index, e.target.value, 'bcc')}
                  placeholder="bcc@example.com"
                  className="flex-1 px-3 py-2 border border-secondary-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => removeEmailField(index, 'bcc')}
                  className="p-2 text-red-600 hover:bg-red-50 rounded"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addEmailField('bcc')}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              + Add BCC recipient
            </button>
          </div>

          <div className="flex space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(`/projects/${projectId}`)}
              fullWidth
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleNextStep}
              fullWidth
            >
              Next: Design Template
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTemplate;