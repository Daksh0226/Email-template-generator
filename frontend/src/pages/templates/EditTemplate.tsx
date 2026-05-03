import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Trash2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import { Template } from '../../types';
import toast from 'react-hot-toast';

const EditTemplate: React.FC = () => {
  const { templateId, projectId } = useParams<{ templateId: string; projectId?: string }>();
  const navigate = useNavigate();
  const { templates, updateTemplate, deleteTemplate, isLoading, user, isAuthenticated, fetchTemplates } = useAppStore();
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    body: '',
    to: [] as string[],
    cc: [] as string[],
    bcc: [] as string[]
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadTemplate = async () => {
      if (templateId) {
        let foundTemplate = templates.find(t => t._id === templateId);
        
        // If template not found and we have a projectId, try to fetch templates for that project
        if (!foundTemplate && projectId) {
          try {
            await fetchTemplates(projectId);
            foundTemplate = templates.find(t => t._id === templateId);
          } catch (error) {
            console.error('Failed to fetch templates:', error);
          }
        }
        
        if (foundTemplate) {
          setTemplate(foundTemplate);
          setFormData({
            title: foundTemplate.title || '',
            subject: foundTemplate.subject || '',
            body: foundTemplate.body || '',
            to: foundTemplate.to || [],
            cc: foundTemplate.cc || [],
            bcc: foundTemplate.bcc || []
          });
        } else {
          toast.error('Template not found');
          if (projectId) {
            navigate(`/projects/${projectId}/templates`);
          } else {
            navigate('/templates');
          }
        }
      }
    };

    loadTemplate();
  }, [templateId, projectId, templates, navigate, fetchTemplates]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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

  const handleEmailListChange = (field: 'to' | 'cc' | 'bcc', value: string) => {
    const emails = value.split(',').map(email => email.trim()).filter(email => email);
    setFormData(prev => ({
      ...prev,
      [field]: emails
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Template title is required';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Template title must be at least 3 characters long';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Email subject is required';
    }

    if (!formData.body.trim()) {
      newErrors.body = 'Email body is required';
    }

    if (formData.to.length === 0) {
      newErrors.to = 'At least one recipient is required';
    } else {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const invalidEmails = formData.to.filter(email => !emailPattern.test(email));
      if (invalidEmails.length > 0) {
        newErrors.to = `Invalid email addresses: ${invalidEmails.join(', ')}`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    if (!template) return;

    // Check if user is properly authenticated
    if (!isAuthenticated || !user) {
      toast.error('Please log in to update the template');
      navigate('/login');
      return;
    }

    try {
      setLoading(true);
      await updateTemplate(template.projectId, template._id, {
        title: formData.title.trim(),
        subject: formData.subject.trim(),
        body: formData.body.trim(),
        to: formData.to,
        cc: formData.cc,
        bcc: formData.bcc
      });
      toast.success('Template updated successfully!');
      // Navigate back to the appropriate templates list
      if (projectId) {
        navigate(`/projects/${projectId}/templates`);
      } else {
        navigate(`/projects/${template.projectId}/templates`);
      }
    } catch (error: any) {
      console.error('Template update failed:', error);
      toast.error(error.message || 'Failed to update template');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!template) return;

    try {
      setLoading(true);
      await deleteTemplate(template.projectId, template._id);
      toast.success('Template deleted successfully!');
      // Navigate back to the appropriate templates list
      if (projectId) {
        navigate(`/projects/${projectId}/templates`);
      } else {
        navigate(`/projects/${template.projectId}/templates`);
      }
    } catch (error: any) {
      console.error('Template deletion failed:', error);
      toast.error(error.message || 'Failed to delete template');
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
    }
  };

  if (isLoading || !template) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gray-50 py-8">
      <div className="w-full px-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-4 mb-4">
            <button
              onClick={() => {
                if (projectId) {
                  navigate(`/projects/${projectId}/templates`);
                } else {
                  navigate(`/projects/${template.projectId}/templates`);
                }
              }}
              className="flex items-center justify-center w-10 h-10 rounded-lg bg-white shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <ArrowLeft size={20} className="text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Edit Template</h1>
              <p className="text-gray-600 mt-1">
                Update your email template
              </p>
            </div>
          </div>
        </div>

        {/* Main Form */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 max-w-4xl">
          {/* Form Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg">
                <Mail className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Template Details</h2>
                <p className="text-sm text-gray-500">Update the template information below</p>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <form onSubmit={handleUpdate} className="p-6">
            <div className="space-y-6">
              <div>
                <Input
                  label="Template Title"
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  error={errors.title}
                  placeholder="e.g., Welcome Email Template"
                  required
                  className="text-base"
                />
              </div>

              <div>
                <Input
                  label="Email Subject"
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  error={errors.subject}
                  placeholder="e.g., Welcome to our platform!"
                  required
                  className="text-base"
                />
              </div>

              <div>
                <Input
                  label="Recipients (To)"
                  type="text"
                  name="to"
                  value={formData.to.join(', ')}
                  onChange={(e) => handleEmailListChange('to', e.target.value)}
                  error={errors.to}
                  placeholder="email1@example.com, email2@example.com"
                  required
                  className="text-base"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Separate multiple email addresses with commas
                </p>
              </div>

              <div>
                <Input
                  label="CC (Optional)"
                  type="text"
                  name="cc"
                  value={formData.cc.join(', ')}
                  onChange={(e) => handleEmailListChange('cc', e.target.value)}
                  placeholder="cc1@example.com, cc2@example.com"
                  className="text-base"
                />
              </div>

              <div>
                <Input
                  label="BCC (Optional)"
                  type="text"
                  name="bcc"
                  value={formData.bcc.join(', ')}
                  onChange={(e) => handleEmailListChange('bcc', e.target.value)}
                  placeholder="bcc1@example.com, bcc2@example.com"
                  className="text-base"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Body
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <textarea
                  name="body"
                  value={formData.body}
                  onChange={handleChange}
                  placeholder="Enter your email content here..."
                  rows={10}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 text-sm resize-vertical ${
                    errors.body ? 'border-red-300' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.body && (
                  <p className="mt-1 text-sm text-red-600">{errors.body}</p>
                )}
                <p className="mt-1 text-sm text-gray-500">
                  You can use HTML tags and tokens like {'{{name}}'}, {'{{email}}'}, etc.
                </p>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex flex-col sm:flex-row gap-3 mt-8 pt-6 border-t border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (projectId) {
                    navigate(`/projects/${projectId}/templates`);
                  } else {
                    navigate(`/projects/${template.projectId}/templates`);
                  }
                }}
                className="sm:w-auto px-8"
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                onClick={() => setShowDeleteModal(true)}
                className="sm:w-auto px-8"
                disabled={loading}
              >
                <Trash2 size={16} className="mr-2" />
                Delete Template
              </Button>
              <Button
                type="submit"
                loading={loading}
                className="sm:w-auto px-8"
                disabled={!formData.title.trim() || !formData.subject.trim() || !formData.body.trim()}
              >
                {loading ? 'Updating...' : 'Update Template'}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Template"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-secondary-600">
            Are you sure you want to delete "{template.title}"? 
            This action cannot be undone.
          </p>
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => setShowDeleteModal(false)}
              fullWidth
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              fullWidth
              loading={loading}
            >
              {loading ? 'Deleting...' : 'Delete Template'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default EditTemplate;