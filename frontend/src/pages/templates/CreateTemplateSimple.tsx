import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import SimpleTemplateEditor from '../../components/common/SimpleTemplateEditor';
import { Template } from '../../types';
import toast from 'react-hot-toast';

const CreateTemplateSimple: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { createTemplate, isLoading } = useAppStore();
  const [saving, setSaving] = useState(false);

  console.log('CreateTemplateSimple component loaded');
  console.log('Project ID from params:', projectId);

  const newTemplate: Partial<Template> = {
    title: 'New Template',
    subject: 'Sample Subject',
    to: ['recipient@example.com'],
    cc: [],
    bcc: [],
    body: '<p>Start writing your email content here...</p>',
    bodyType: 'html',
    attachments: [],
    images: [],
  };

  const handleSave = async (templateData: Partial<Template>) => {
    if (!projectId) {
      toast.error('Project ID is missing');
      return;
    }

    console.log('CreateTemplateSimple handleSave called');
    console.log('Project ID:', projectId);
    console.log('Template data:', templateData);

    try {
      setSaving(true);
      console.log('Calling createTemplate...');
      
      const template = await createTemplate(projectId, templateData);
      console.log('Template created successfully:', template);
      
      toast.success('Template created successfully!');
      navigate(`/projects/${projectId}`);
    } catch (error) {
      console.error('CreateTemplateSimple error:', error);
      toast.error('Failed to create template');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    console.log('CreateTemplateSimple handleCancel called');
    navigate(`/projects/${projectId}`);
  };

  if (!projectId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-sm">
          <h2 className="text-xl font-bold text-red-600 mb-2">Error</h2>
          <p className="text-gray-600">Project ID is missing from the URL</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gray-50">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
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

export default CreateTemplateSimple;