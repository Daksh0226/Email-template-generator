import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Mail, 
  ArrowLeft,
  Filter,
  Grid,
  List
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { Template } from '../../types';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import TemplateCard from '../../components/templates/TemplateCard';
import toast from 'react-hot-toast';

const TemplatesList: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { 
    templates, 
    projects,
    currentProject,
    setCurrentProject,
    fetchTemplates, 
    deleteTemplate,
    createTemplate,
    isLoading,
    setLoading
  } = useAppStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<Template | null>(null);

  useEffect(() => {
    if (projectId) {
      const project = projects.find(p => p._id === projectId);
      if (project) {
        setCurrentProject(project);
      }
      
      const loadTemplates = async () => {
        try {
          setLoading(true);
          await fetchTemplates(projectId);
        } catch (error: any) {
          toast.error('Failed to load templates');
        } finally {
          setLoading(false);
        }
      };

      loadTemplates();
    }
  }, [projectId, projects, setCurrentProject, fetchTemplates, setLoading]);

  const filteredTemplates = templates.filter(template =>
    template.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    template.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteTemplate = async () => {
    if (!templateToDelete || !projectId) return;

    try {
      await deleteTemplate(projectId, templateToDelete._id);
      toast.success('Template deleted successfully');
      setDeleteModalOpen(false);
      setTemplateToDelete(null);
    } catch (error: any) {
      toast.error('Failed to delete template');
    }
  };



  const handleDuplicateTemplate = async (template: Template) => {
    if (!projectId) return;

    try {
      const duplicatedTemplate = {
        title: `${template.title} (Copy)`,
        subject: `${template.subject} (Copy)`,
        to: template.to,
        cc: template.cc,
        bcc: template.bcc,
        body: template.body,
        attachments: template.attachments
      };

      await createTemplate(projectId, duplicatedTemplate);
      toast.success('Template duplicated successfully');
    } catch (error: any) {
      toast.error('Failed to duplicate template');
    }
  };

  const openDeleteModal = (template: Template) => {
    setTemplateToDelete(template);
    setDeleteModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }



  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/projects')}
            className="p-2 hover:bg-secondary-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} className="text-secondary-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-secondary-900">
              {currentProject?.name || 'Templates'}
            </h1>
            <p className="text-secondary-600 mt-1">
              Manage email templates for this project
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Button 
            variant="outline"
            onClick={() => navigate(`/projects/${projectId}/templates/new`)}
          >
            <Plus size={16} className="mr-2" />
            Builder
          </Button>
          <Button onClick={() => navigate(`/projects/${projectId}/templates/new-editor`)}>
            <Plus size={16} className="mr-2" />
            New Template
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-secondary-400" />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Filter size={16} className="mr-2" />
            Filter
          </Button>
          
          <div className="flex items-center border border-secondary-300 rounded-lg">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 ${viewMode === 'grid' ? 'bg-primary-100 text-primary-700' : 'text-secondary-600'}`}
            >
              <Grid size={16} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 ${viewMode === 'list' ? 'bg-primary-100 text-primary-700' : 'text-secondary-600'}`}
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Templates Grid/List */}
      {filteredTemplates.length > 0 ? (
        <div className={viewMode === 'grid' 
          ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
          : 'space-y-4'
        }>
          {filteredTemplates.map((template) => (
            <TemplateCard
              key={template._id}
              template={template}
              onDelete={openDeleteModal}
              onDuplicate={handleDuplicateTemplate}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Mail className="h-16 w-16 text-secondary-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-secondary-900 mb-2">
            {searchTerm ? 'No templates found' : 'No templates yet'}
          </h3>
          <p className="text-secondary-500 mb-6">
            {searchTerm 
              ? 'Try adjusting your search terms' 
              : 'Create your first email template to get started'
            }
          </p>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Template"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-secondary-600">
            Are you sure you want to delete "{templateToDelete?.title}"? 
            This action cannot be undone.
          </p>
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => setDeleteModalOpen(false)}
              fullWidth
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleDeleteTemplate}
              fullWidth
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>


    </div>
  );
};

export default TemplatesList;