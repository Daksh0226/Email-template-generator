import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Plus, 
  Edit3, 
  Trash2, 
  Calendar,
  User,
  Mail
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import TemplateCard from '../../components/templates/TemplateCard';
import toast from 'react-hot-toast';

const ProjectDetail: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { 
    projects, 
    templates,
    currentProject,
    setCurrentProject,
    fetchTemplates,
    deleteTemplate,
    isLoading,
    setLoading
  } = useAppStore();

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

  const handleDeleteTemplate = async (templateId: string) => {
    if (!projectId) return;
    
    try {
      await deleteTemplate(projectId, templateId);
      toast.success('Template deleted successfully');
    } catch (error: any) {
      toast.error('Failed to delete template');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!currentProject) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-secondary-900 mb-2">
          Project not found
        </h2>
        <p className="text-secondary-600 mb-6">
          The project you're looking for doesn't exist or has been deleted.
        </p>
        <Button onClick={() => navigate('/projects')}>
          Back to Projects
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 m-0 p-0">
      {/* Header */}
      <div className="w-full flex items-center justify-between m-0">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/projects')}
            className="p-2 hover:bg-secondary-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} className="text-secondary-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-secondary-900">
              {currentProject.name}
            </h1>
            <p className="text-secondary-600 mt-1">
              Manage templates for this project
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end">
          <Button
            variant="outline"
            onClick={() => navigate(`/projects/${projectId}/edit`)}
          >
            <Edit3 size={16} className="mr-2" />
            Edit Project
          </Button>
        </div>
      </div>

      {/* Project Info */}
      <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center space-x-3">
            <Calendar className="h-5 w-5 text-secondary-500" />
            <div>
              <p className="text-sm text-secondary-500">Created</p>
              <p className="font-medium text-secondary-900">
                {new Date(currentProject.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <User className="h-5 w-5 text-secondary-500" />
            <div>
              <p className="text-sm text-secondary-500">Owner</p>
              <p className="font-medium text-secondary-900">
                {currentProject.createdBy || 'You'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Mail className="h-5 w-5 text-secondary-500" />
            <div>
              <p className="text-sm text-secondary-500">Templates</p>
              <p className="font-medium text-secondary-900">
                {templates.length} templates
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Templates */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-secondary-900">
            Templates ({templates.length})
          </h2>
          <Button
            size="sm"
            onClick={() => navigate(`/projects/${projectId}/templates/new`)}
          >
            <Plus size={16} className="mr-2" />
            Create Template
          </Button>
        </div>

        {templates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <TemplateCard
                key={template._id}
                template={template}
                onDelete={(template) => handleDeleteTemplate(template._id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-secondary-200">
            <Mail className="h-16 w-16 text-secondary-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-secondary-900 mb-2">
              No templates yet
            </h3>
            <p className="text-secondary-500">
              Create your first email template to get started
            </p>
            {/* Removed Create Template button from center */}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectDetail;