import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import SimpleTemplateEditor from '../../components/common/SimpleTemplateEditor';
import { Template } from '../../types';
import toast from 'react-hot-toast';

const CreateTemplateNew: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { createTemplate, isLoading } = useAppStore();
  const [saving, setSaving] = useState(false);

  console.log('CreateTemplateNew component loaded');
  console.log('Project ID from params:', projectId);

  // Create a new template object with default values
  const newTemplate: Template = {
    _id: '',
    title: 'New Template',
    subject: 'Test Subject',
    to: ['test@example.com'],
    cc: [],
    bcc: [],
    body: '<p>This is a test email template.</p>',
    bodyType: 'html',
    attachments: [],
    images: [],
    projectId: projectId || '',
    userId: '',
    createdBy: '',
    updatedBy: '',
    createdAt: '',
    updatedAt: ''
  };

  const handleSave = async (templateData: Partial<Template>) => {
    console.log('CreateTemplateNew handleSave called');
    console.log('Project ID:', projectId);
    console.log('Template data:', templateData);
    
    if (!projectId) {
      toast.error('Project ID is required');
      return;
    }

    try {
      setSaving(true);
      console.log('Calling createTemplate...');
      const result = await createTemplate(projectId, templateData);
      console.log('Template created successfully:', result);
      toast.success('Template created successfully!');
      navigate(`/projects/${projectId}`);
    } catch (error: any) {
      console.error('Template creation error:', error);
      toast.error(error.message || 'Failed to create template');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate(`/projects/${projectId}`);
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 py-8">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <button
            onClick={() => navigate(`/projects/${projectId}`)}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Back to Project</span>
          </button>
        </div>

        <SimpleTemplateEditor
          template={newTemplate}
          onSave={handleSave}
          onCancel={handleCancel}
          isLoading={saving}
          mode="create"
        />
      </div>
    </div>
  );
};

export default CreateTemplateNew;