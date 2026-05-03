import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  User, 
  Project, 
  Template, 
  LoginRequest, 
  RegisterRequest, 
  AuthResponse, 
  ProjectForm, 
  TemplateForm,
  ApiError 
} from '../types';

class ApiService {
  private api: AxiosInstance;
  public baseURL: string;

  constructor() {
    this.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
    this.api = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor to handle errors
    this.api.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await this.api.post<AuthResponse>('/auth/login', credentials);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  }

  async register(userData: RegisterRequest): Promise<User> {
    try {
      const response = await this.api.post<User>('/auth/register', userData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Registration failed');
    }
  }

  async getCurrentUser(): Promise<User> {
    try {
      const response = await this.api.get<User>('/auth/me');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get user info');
    }
  }

  // Project endpoints
  async getProjects(): Promise<Project[]> {
    try {
      const response = await this.api.get<Project[]>('/projects');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch projects');
    }
  }

  async createProject(projectData: ProjectForm): Promise<Project> {
    try {
      const response = await this.api.post<Project>('/projects', projectData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to create project');
    }
  }

  async updateProject(projectId: string, projectData: ProjectForm): Promise<Project> {
    try {
      console.log('=== API UPDATE PROJECT ===');
      console.log('Project ID:', projectId);
      console.log('Project ID type:', typeof projectId);
      console.log('Project ID length:', projectId?.length);
      console.log('Project Data:', projectData);
      console.log('Request URL:', `/projects/${projectId}`);
      console.log('Full URL:', `${this.baseURL}/projects/${projectId}`);
      
      const response = await this.api.put<Project>(`/projects/${projectId}`, projectData);
      console.log('Update response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('API update project error:', error);
      console.error('Error status:', error.response?.status);
      console.error('Error response:', error.response?.data);
      console.error('Error message:', error.message);
      console.error('Full error object:', error);
      
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      } else if (error.response?.status === 404) {
        throw new Error('Project not found or update endpoint not available');
      } else if (error.response?.status === 401) {
        throw new Error('Authentication failed - please login again');
      } else if (error.response?.status === 403) {
        throw new Error('You do not have permission to update this project');
      } else {
        throw new Error(`Failed to update project: ${error.message || 'Unknown error'}`);
      }
    }
  }

  async deleteProject(projectId: string): Promise<void> {
    try {
      await this.api.delete(`/projects/${projectId}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete project');
    }
  }

  // Template endpoints
  async getTemplates(projectId: string): Promise<Template[]> {
    try {
      const response = await this.api.get<Template[]>(`/templates/${projectId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch templates');
    }
  }

  async createTemplate(projectId: string, templateData: TemplateForm): Promise<Template> {
    try {
      console.log('API createTemplate called with:', { projectId, templateData });
      const token = localStorage.getItem('token');
      console.log('Auth token available:', !!token);
      
      const response = await this.api.post<Template>(`/templates/${projectId}`, templateData);
      console.log('API response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('API createTemplate error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      throw new Error(error.response?.data?.message || 'Failed to create template');
    }
  }

  async updateTemplate(projectId: string, templateId: string, templateData: Partial<TemplateForm>): Promise<Template> {
    try {
      const response = await this.api.put<Template>(`/projects/${projectId}/templates/${templateId}`, templateData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update template');
    }
  }

  async deleteTemplate(projectId: string, templateId: string): Promise<void> {
    try {
      await this.api.delete(`/templates/${projectId}/${templateId}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to delete template');
    }
  }

  // Utility methods
  setAuthToken(token: string): void {
    localStorage.setItem('token', token);
  }

  removeAuthToken(): void {
    localStorage.removeItem('token');
  }

  getAuthToken(): string | null {
    return localStorage.getItem('token');
  }

  isAuthenticated(): boolean {
    return !!this.getAuthToken();
  }

  // Token management
  async getTokens() {
    const response = await this.api.get('/tokens');
    return response.data;
  }

  async createToken(tokenData: any) {
    const response = await this.api.post('/tokens', tokenData);
    return response.data;
  }

  async updateToken(tokenId: string, tokenData: any) {
    const response = await this.api.put(`/tokens/${tokenId}`, tokenData);
    return response.data;
  }

  async deleteToken(tokenId: string) {
    const response = await this.api.delete(`/tokens/${tokenId}`);
    return response.data;
  }

  async getDefaultTokens() {
    const response = await this.api.get('/tokens/defaults');
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;