import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FolderOpen, 
  Mail, 
  TrendingUp, 
  Plus,
  Calendar,
  Clock,
  Users,
  X
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import toast from 'react-hot-toast';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { 
    user, 
    projects, 
    templates, 
    dashboardStats, 
    fetchProjects, 
    fetchTemplates,
    isLoading,
    setLoading
  } = useAppStore();

  const [showProjectSelector, setShowProjectSelector] = useState(false);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        await fetchProjects();
        // You might want to fetch templates for all projects or just recent ones
        if (projects.length > 0) {
          // Fetch templates for the first project as an example
          await fetchTemplates(projects[0]._id);
        }
      } catch (error: any) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [fetchProjects, fetchTemplates, projects.length, setLoading]);

  const statsCards = [
    {
      id: 'projects',
      title: 'Total Projects',
      value: dashboardStats.totalProjects,
      icon: FolderOpen,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      change: '+12%',
      changeType: 'positive'
    }
  ];

  const recentProjects = projects.slice(0, 5);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 m-0 p-0">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-secondary-600 mt-2 text-lg">
            Here's what's happening with your email campaigns today.
          </p>
        </div>
      </div>

      {/* Top Summary Stats - 1 Card */}
      <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
        {statsCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.id}
              className="bg-white rounded-lg shadow-sm border border-secondary-200 p-4 hover:shadow-md transition-shadow duration-200"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-medium text-secondary-600 mb-1">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-secondary-900">
                    {stat.value}
                  </p>
                </div>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
              <div className="flex items-center">
                <span className="text-sm font-medium text-green-600">
                  {stat.change}
                </span>
                <span className="text-sm text-secondary-500 ml-2">
                  from last month
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Grid - Recent Projects (8 cols) + Quick Actions (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Recent Projects - Left Side (8 columns) */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-lg shadow-sm border border-secondary-200">
            <div className="p-4 border-b border-secondary-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-secondary-900">
                  Recent Projects
                </h2>
                <Button 
                  variant="ghost" 
                  onClick={() => navigate('/projects')}
                >
                  View All
                </Button>
              </div>
            </div>
            <div className="p-4">
              {recentProjects.length > 0 ? (
                <div className="space-y-3">
                  {recentProjects.map((project) => (
                    <div
                      key={project._id}
                      className="flex items-center justify-between p-4 border border-secondary-200 rounded-lg hover:bg-secondary-50 hover:border-primary-300 transition-all duration-200 cursor-pointer"
                      onClick={() => navigate(`/projects/${project._id}`)}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-primary-100 rounded-lg">
                          <FolderOpen className="h-5 w-5 text-primary-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-secondary-900">
                            {project.name}
                          </h3>
                          <p className="text-sm text-secondary-500">
                            Created {new Date(project.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-secondary-400" />
                        <span className="text-sm text-secondary-500">
                          Updated {new Date(project.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <FolderOpen className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-secondary-900 mb-2">
                    No projects yet
                  </h3>
                  <p className="text-secondary-500 mb-4">
                    Get started by creating your first project
                  </p>
                  <Button onClick={() => navigate('/projects/new')}>
                    <Plus size={16} className="mr-2" />
                    Create Project
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions - Right Side (4 columns) */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-4">
            <h2 className="text-xl font-semibold text-secondary-900 mb-4">
              Quick Actions
            </h2>
            <div className="space-y-3">
              <Button
                variant="outline"
                fullWidth
                onClick={() => navigate('/projects/new')}
                className="justify-start"
              >
                <Plus size={16} className="mr-3" />
                New Project
              </Button>
              <Button
                variant="outline"
                fullWidth
                onClick={() => {
                  if (projects.length === 0) {
                    // If no projects exist, prompt user to create a project first
                    toast.error('Please create a project first before creating templates');
                    navigate('/projects/new');
                  } else if (projects.length === 1) {
                    // If only one project, navigate directly
                    navigate(`/projects/${projects[0]._id}/templates/new`);
                  } else {
                    // If multiple projects, show project selector
                    setShowProjectSelector(true);
                  }
                }}
                className="justify-start"
              >
                <Mail size={16} className="mr-3" />
                Create Template
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Project Selector Modal */}
      <Modal
        isOpen={showProjectSelector}
        onClose={() => setShowProjectSelector(false)}
        title="Select Project"
      >
        <div className="space-y-4">
          <p className="text-secondary-600">
            Choose a project to create the template in:
          </p>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {projects.map((project) => (
              <button
                key={project._id}
                onClick={() => {
                  navigate(`/projects/${project._id}/templates/new`);
                  setShowProjectSelector(false);
                }}
                className="w-full text-left p-3 border border-secondary-200 rounded-lg hover:bg-secondary-50 hover:border-primary-300 transition-all duration-200 flex items-center space-x-3"
              >
                <div className="p-2 bg-primary-100 rounded-lg">
                  <FolderOpen className="h-4 w-4 text-primary-600" />
                </div>
                <div>
                  <h4 className="font-medium text-secondary-900">{project.name}</h4>
                  <p className="text-sm text-secondary-500">
                    Created {new Date(project.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </button>
            ))}
          </div>
          <div className="flex justify-end space-x-2 pt-4 border-t border-secondary-200">
            <Button
              variant="outline"
              onClick={() => setShowProjectSelector(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Dashboard;