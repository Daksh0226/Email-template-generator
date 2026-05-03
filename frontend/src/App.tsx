import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAppStore } from './store/useAppStore';
import { apiService } from './services/api';

// Layout
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Main Pages
import Dashboard from './pages/Dashboard';
import ProjectsList from './pages/projects/ProjectsList';
import CreateProject from './pages/projects/CreateProject';
import EditProject from './pages/projects/EditProject';
import ProjectDetail from './pages/projects/ProjectDetail';
import TemplatesList from './pages/templates/TemplatesList';
import CreateTemplate from './pages/templates/CreateTemplate';
import CreateTemplateSimple from './pages/templates/CreateTemplateSimple';
import CreateTemplateNew from './pages/templates/CreateTemplateNew';
import CreateTemplateEnhanced from './pages/templates/CreateTemplateEnhanced';
import EditTemplate from './pages/templates/EditTemplate';
import TemplateDemo from './pages/TemplateDemo';
import EmailTemplatePage from './pages/EmailTemplatePage';
import TokenSettings from './pages/TokenSettings';
import QuillEditorDemo from './pages/QuillEditorDemo';
import EmailEditorExample from './components/examples/EmailEditorExample';
import VariableManagementDemo from './components/examples/VariableManagementDemo';

// Loading Component
import LoadingSpinner from './components/common/LoadingSpinner';
import ErrorBoundary from './components/common/ErrorBoundary';

const App: React.FC = () => {
  const { isAuthenticated, setLoading, fetchCurrentUser, fetchProjects } = useAppStore();

  useEffect(() => {
    const initializeApp = async () => {
      const token = apiService.getAuthToken();
      if (token) {
        try {
          setLoading(true);
          await fetchCurrentUser();
          await fetchProjects();
          // Set authenticated state after successful initialization
          useAppStore.setState({ isAuthenticated: true });
        } catch (error) {
          console.error('Failed to initialize app:', error);
          apiService.removeAuthToken();
          useAppStore.setState({ isAuthenticated: false, user: null });
        } finally {
          setLoading(false);
        }
      } else {
        // No token, ensure user is logged out
        useAppStore.setState({ isAuthenticated: false, user: null });
      }
    };

    initializeApp();
  }, [fetchCurrentUser, fetchProjects, setLoading]);

  return (
    <Router 
      future={{ 
        v7_startTransition: true,
        v7_relativeSplatPath: true 
      }}
    >
      <div className="App w-full">
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              style: {
                background: '#10b981',
              },
            },
            error: {
              style: {
                background: '#ef4444',
              },
            },
          }}
        />
        
        <Routes>
          {/* Public Routes */}
          <Route 
            path="/login" 
            element={
              isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
            } 
          />
          <Route 
            path="/register" 
            element={
              isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />
            } 
          />
          
          {/* Protected Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            } 
          />
          
          {/* Projects Routes */}
          <Route 
            path="/projects" 
            element={
              <ProtectedRoute>
                <Layout>
                  <ProjectsList />
                </Layout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/projects/new" 
            element={
              <ProtectedRoute>
                <Layout>
                  <CreateProject />
                </Layout>
              </ProtectedRoute>
            } 
          />
          
          {/* Templates Routes */}
          <Route 
            path="/projects/:projectId" 
            element={
              <ProtectedRoute>
                <Layout>
                  <ProjectDetail />
                </Layout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/projects/:projectId/edit" 
            element={
              <ProtectedRoute>
                <Layout>
                  <EditProject />
                </Layout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/projects/:projectId/templates" 
            element={
              <ProtectedRoute>
                <Layout>
                  <TemplatesList />
                </Layout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/projects/:projectId/templates/new" 
            element={
              <ProtectedRoute>
                <ErrorBoundary>
                  <CreateTemplateEnhanced />
                </ErrorBoundary>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/projects/:projectId/templates/new-editor" 
            element={
              <ProtectedRoute>
                <ErrorBoundary>
                  <CreateTemplateNew />
                </ErrorBoundary>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/projects/:projectId/templates/enhanced" 
            element={
              <ProtectedRoute>
                <ErrorBoundary>
                  <CreateTemplateEnhanced />
                </ErrorBoundary>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/templates/:templateId/edit" 
            element={
              <ProtectedRoute>
                <EditTemplate />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/projects/:projectId/templates/:templateId/edit" 
            element={
              <ProtectedRoute>
                <EditTemplate />
              </ProtectedRoute>
            } 
          />
          

          
          {/* Settings Route */}
          <Route 
            path="/settings" 
            element={
              <ProtectedRoute>
                <Layout>
                  <TokenSettings />
                </Layout>
              </ProtectedRoute>
            } 
          />

          {/* Demo Route */}
          <Route 
            path="/demo" 
            element={
              <ProtectedRoute>
                <ErrorBoundary>
                  <TemplateDemo />
                </ErrorBoundary>
              </ProtectedRoute>
            } 
          />
          
          {/* Clean Template Demo Route */}
          <Route 
            path="/demo/clean" 
            element={
              <ProtectedRoute>
                <ErrorBoundary>
                  <TemplateDemo />
                </ErrorBoundary>
              </ProtectedRoute>
            } 
          />
          
          {/* Email Template Editor Route */}
          <Route 
            path="/email-template-editor" 
            element={
              <ProtectedRoute>
                <ErrorBoundary>
                  <EmailTemplatePage />
                </ErrorBoundary>
              </ProtectedRoute>
            } 
          />

          {/* Quill Editor Demo Route */}
          <Route 
            path="/quill-demo" 
            element={
              <ProtectedRoute>
                <ErrorBoundary>
                  <QuillEditorDemo />
                </ErrorBoundary>
              </ProtectedRoute>
            } 
          />

          {/* Email Editor Example Route */}
          <Route 
            path="/email-editor-example" 
            element={
              <ProtectedRoute>
                <ErrorBoundary>
                  <EmailEditorExample />
                </ErrorBoundary>
              </ProtectedRoute>
            } 
          />

          {/* Variable Management Demo Route */}
          <Route 
            path="/variable-management-demo" 
            element={
              <ProtectedRoute>
                <ErrorBoundary>
                  <VariableManagementDemo />
                </ErrorBoundary>
              </ProtectedRoute>
            } 
          />

          
          {/* Catch-all redirect */}
          <Route 
            path="/" 
            element={
              isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
            } 
          />
          <Route 
            path="*" 
            element={
              <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />
            } 
          />
        </Routes>
      </div>
    </Router>
  );
};

export default App;