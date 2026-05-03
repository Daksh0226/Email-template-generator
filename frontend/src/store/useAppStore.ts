import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Project, Template, DashboardStats } from '../types';
import { apiService } from '../services/api';

interface Token {
  _id?: string;
  name: string;
  value: string;
  description?: string;
  isDefault?: boolean;
}

interface AppStore {
  // Auth state
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Data state
  projects: Project[];
  templates: Template[];
  currentProject: Project | null;
  currentTemplate: Template | null;
  
  // Dashboard state
  dashboardStats: DashboardStats;
  
  // Token state
  tokens: Token[];
  
  // Auth actions
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  fetchCurrentUser: () => Promise<User>;
  
  // Project actions
  fetchProjects: () => Promise<void>;
  createProject: (name: string) => Promise<Project>;
  updateProject: (projectId: string, name: string, description?: string) => Promise<Project>;
  deleteProject: (projectId: string) => Promise<void>;
  setCurrentProject: (project: Project | null) => void;
  
  // Template actions
  fetchTemplates: (projectId: string) => Promise<void>;
  createTemplate: (projectId: string, templateData: any) => Promise<Template>;
  updateTemplate: (projectId: string, templateId: string, templateData: any) => Promise<Template>;
  deleteTemplate: (projectId: string, templateId: string) => Promise<void>;
  setCurrentTemplate: (template: Template | null) => void;
  
  // Token actions
  fetchTokens: () => Promise<void>;
  saveTokens: (tokens: Token[]) => Promise<void>;
  addToken: (token: Token) => Promise<void>;
  updateToken: (tokenId: string, token: Token) => Promise<void>;
  deleteToken: (tokenId: string) => Promise<void>;
  
  // UI actions
  setLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      isAuthenticated: false,
      isLoading: false,
      projects: [],
      templates: [],
      currentProject: null,
      currentTemplate: null,
      dashboardStats: {
        totalProjects: 0,
        totalTemplates: 0,
        emailsSent: 0,
        planType: 'free',
      },
      tokens: [],

      // Auth actions
      login: async (email: string, password: string) => {
        console.log('Starting login process...');
        set({ isLoading: true });
        try {
          console.log('Calling login API...');
          const response = await apiService.login({ email, password });
          console.log('Login API response:', response);
          
          apiService.setAuthToken(response.token);
          console.log('Token set, fetching user info...');
          
          // Fetch user info after successful login
          await get().fetchCurrentUser();
          console.log('User fetched, fetching projects...');
          await get().fetchProjects();
          console.log('Projects fetched, setting authenticated to true...');
          console.log('Login process completed successfully');
          console.log('Current user state:', get().user);
          console.log('Is authenticated:', get().isAuthenticated);
        } catch (error) {
          console.error('Login failed:', error);
          set({ isAuthenticated: false, user: null });
          apiService.removeAuthToken();
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      register: async (name: string, email: string, password: string) => {
        set({ isLoading: true });
        try {
          await apiService.register({ name, email, password });
          // After successful registration, login the user
          await get().login(email, password);
        } catch (error) {
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      logout: () => {
        apiService.removeAuthToken();
        set({
          user: null,
          isAuthenticated: false,
          projects: [],
          templates: [],
          currentProject: null,
          currentTemplate: null,
          dashboardStats: {
            totalProjects: 0,
            totalTemplates: 0,
            emailsSent: 0,
            planType: 'free',
          },
        });
      },

      fetchCurrentUser: async () => {
        try {
          console.log('Fetching current user...');
          const user = await apiService.getCurrentUser();
          console.log('Current user fetched:', user);
          set({ user, isAuthenticated: true });
          return user;
        } catch (error) {
          console.error('Failed to fetch current user:', error);
          console.log('Clearing authentication state due to fetch error');
          get().logout();
          throw error;
        }
      },

      // Project actions
      fetchProjects: async () => {
        try {
          const projects = await apiService.getProjects();
          set({ 
            projects,
            dashboardStats: {
              ...get().dashboardStats,
              totalProjects: projects.length,
            }
          });
        } catch (error) {
          console.error('Failed to fetch projects:', error);
          throw error;
        }
      },

      createProject: async (name: string) => {
        try {
          console.log('Creating project:', name);
          console.log('Current user:', get().user);
          console.log('Is authenticated:', get().isAuthenticated);
          
          const project = await apiService.createProject({ name });
          console.log('Project created successfully:', project);
          
          set(state => ({
            projects: [...state.projects, project],
            dashboardStats: {
              ...state.dashboardStats,
              totalProjects: state.projects.length + 1,
            }
          }));
          return project;
        } catch (error) {
          console.error('Failed to create project:', error);
          throw error;
        }
      },

      updateProject: async (projectId: string, name: string, description?: string) => {
        try {
          console.log('=== STORE UPDATE PROJECT ===');
          console.log('Project ID:', projectId);
          console.log('Name:', name);
          console.log('Description:', description);
          console.log('Current projects:', get().projects.map(p => ({ id: p._id, name: p.name })));
          
          const updatedProject = await apiService.updateProject(projectId, { name, description });
          console.log('Project updated successfully:', updatedProject);
          
          set(state => ({
            projects: state.projects.map(p => p._id === projectId ? updatedProject : p),
            currentProject: state.currentProject?._id === projectId ? updatedProject : state.currentProject
          }));
          
          return updatedProject;
        } catch (error) {
          console.error('Failed to update project in store:', error);
          throw error;
        }
      },

      deleteProject: async (projectId: string) => {
        try {
          await apiService.deleteProject(projectId);
          set(state => {
            const updatedProjects = state.projects.filter(p => p._id !== projectId);
            return {
              projects: updatedProjects,
              currentProject: state.currentProject?._id === projectId ? null : state.currentProject,
              dashboardStats: {
                ...state.dashboardStats,
                totalProjects: updatedProjects.length,
              }
            };
          });
        } catch (error) {
          console.error('Failed to delete project:', error);
          throw error;
        }
      },

      setCurrentProject: (project: Project | null) => {
        set({ currentProject: project });
      },

      // Template actions
      fetchTemplates: async (projectId: string) => {
        try {
          const templates = await apiService.getTemplates(projectId);
          set({ 
            templates,
            dashboardStats: {
              ...get().dashboardStats,
              totalTemplates: templates.length,
            }
          });
        } catch (error) {
          console.error('Failed to fetch templates:', error);
          throw error;
        }
      },

      createTemplate: async (projectId: string, templateData: any) => {
        try {
          console.log('Store createTemplate called with:', { projectId, templateData });
          const state = get();
          console.log('Current user:', state.user);
          console.log('Is authenticated:', state.isAuthenticated);
          
          const template = await apiService.createTemplate(projectId, templateData);
          console.log('Template created in store:', template);
          
          set(state => ({
            templates: [...state.templates, template],
            dashboardStats: {
              ...state.dashboardStats,
              totalTemplates: state.templates.length + 1,
            }
          }));
          return template;
        } catch (error) {
          console.error('Store createTemplate failed:', error);
          throw error;
        }
      },

      updateTemplate: async (projectId: string, templateId: string, templateData: any) => {
        try {
          const template = await apiService.updateTemplate(projectId, templateId, templateData);
          set(state => ({
            templates: state.templates.map(t => t._id === templateId ? template : t),
            currentTemplate: state.currentTemplate?._id === templateId ? template : state.currentTemplate,
          }));
          return template;
        } catch (error) {
          console.error('Failed to update template:', error);
          throw error;
        }
      },

      deleteTemplate: async (projectId: string, templateId: string) => {
        try {
          await apiService.deleteTemplate(projectId, templateId);
          set(state => ({
            templates: state.templates.filter(t => t._id !== templateId),
            currentTemplate: state.currentTemplate?._id === templateId ? null : state.currentTemplate,
            dashboardStats: {
              ...state.dashboardStats,
              totalTemplates: state.templates.length - 1,
            }
          }));
        } catch (error) {
          console.error('Failed to delete template:', error);
          throw error;
        }
      },

      setCurrentTemplate: (template: Template | null) => {
        set({ currentTemplate: template });
      },

      // Token actions
      fetchTokens: async () => {
        try {
          // Try to fetch from API, fallback to localStorage
          let tokens: Token[] = [];
          
          try {
            // Try to get tokens from database
            const apiTokens = await apiService.getTokens();
            tokens = apiTokens;
          } catch (apiError) {
            // Fallback to default tokens + localStorage
            const defaultTokens: Token[] = [
              { name: 'Name', value: 'name', description: 'Recipient\'s full name', isDefault: true },
              { name: 'Email', value: 'email', description: 'Recipient\'s email address', isDefault: true },
              { name: 'Designation', value: 'designation', description: 'Job title or position', isDefault: true },
              { name: 'Company', value: 'company', description: 'Company name', isDefault: true },
              { name: 'Phone', value: 'phone', description: 'Phone number', isDefault: true },
              { name: 'Address', value: 'address', description: 'Full address', isDefault: true },
              { name: 'Date', value: 'date', description: 'Current date', isDefault: true },
              { name: 'Time', value: 'time', description: 'Current time', isDefault: true },
            ];
            
            const customTokens = JSON.parse(localStorage.getItem('customTokens') || '[]');
            tokens = [...defaultTokens, ...customTokens];
          }
          
          set({ tokens });
        } catch (error) {
          console.error('Failed to fetch tokens:', error);
          throw error;
        }
      },

      saveTokens: async (tokens: Token[]) => {
        try {
          const customTokens = tokens.filter(token => !token.isDefault);
          
          // Try to save to database first
          try {
            // Save custom tokens to database
            for (const token of customTokens) {
              if (token._id) {
                await apiService.updateToken(token._id, token);
              } else {
                await apiService.createToken(token);
              }
            }
          } catch (apiError) {
            // Fallback to localStorage
            localStorage.setItem('customTokens', JSON.stringify(customTokens));
          }
          
          set({ tokens });
        } catch (error) {
          console.error('Failed to save tokens:', error);
          throw error;
        }
      },

      addToken: async (token: Token) => {
        try {
          let newToken: Token;
          
          try {
            // Try to create token in database
            newToken = await apiService.createToken(token);
          } catch (apiError) {
            // Fallback to local storage
            newToken = { ...token, _id: Date.now().toString() };
          }
          
          const updatedTokens = [...get().tokens, newToken];
          set({ tokens: updatedTokens });
        } catch (error) {
          console.error('Failed to add token:', error);
          throw error;
        }
      },

      updateToken: async (tokenId: string, token: Token) => {
        try {
          try {
            // Try to update in database
            await apiService.updateToken(tokenId, token);
          } catch (apiError) {
            // Fallback to localStorage
            const customTokens = get().tokens.filter(t => !t.isDefault);
            const updatedCustomTokens = customTokens.map(t => t._id === tokenId ? token : t);
            localStorage.setItem('customTokens', JSON.stringify(updatedCustomTokens));
          }
          
          const updatedTokens = get().tokens.map(t => t._id === tokenId ? token : t);
          set({ tokens: updatedTokens });
        } catch (error) {
          console.error('Failed to update token:', error);
          throw error;
        }
      },

      deleteToken: async (tokenId: string) => {
        try {
          try {
            // Try to delete from database
            await apiService.deleteToken(tokenId);
          } catch (apiError) {
            // Fallback to localStorage
            const customTokens = get().tokens.filter(t => !t.isDefault && t._id !== tokenId);
            localStorage.setItem('customTokens', JSON.stringify(customTokens));
          }
          
          const updatedTokens = get().tokens.filter(t => t._id !== tokenId);
          set({ tokens: updatedTokens });
        } catch (error) {
          console.error('Failed to delete token:', error);
          throw error;
        }
      },

      // UI actions
      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },
    }),
    {
      name: 'app-store',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);