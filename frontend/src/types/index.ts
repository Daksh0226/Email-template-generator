// User Types
export interface User {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

// Project Types
export interface Project {
  _id: string;
  name: string;
  description?: string;
  userId: string;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  templateCount?: number;
}

// Template Types
export interface Template {
  _id: string;
  title: string;
  subject: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  body: string;
  bodyType?: 'html' | 'text';
  attachments?: {
    filename: string;
    path: string;
    size: number;
    type: string;
  }[];
  images?: {
    filename: string;
    path: string;
    alt?: string;
    size: number;
  }[];
  projectId: string;
  userId: string;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  message: string;
  status?: number;
}

// Form Types
export interface ProjectForm {
  name: string;
  description?: string;
}

export interface TemplateForm {
  title: string;
  subject: string;
  to: string[];
  cc: string[];
  bcc: string[];
  body: string;
  attachments?: string[];
}

// Email Template Builder Types
export interface EmailComponent {
  id: string;
  type: 'header' | 'text' | 'button' | 'image' | 'divider';
  content: string;
  styles: ComponentStyles;
}

export interface ComponentStyles {
  fontSize?: string;
  fontWeight?: string;
  color?: string;
  backgroundColor?: string;
  padding?: string;
  margin?: string;
  textAlign?: 'left' | 'center' | 'right';
  borderRadius?: string;
  border?: string;
  href?: string;
}

// App State Types
export interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  projects: Project[];
  templates: Template[];
  currentProject: Project | null;
  currentTemplate: Template | null;
}

// Dashboard Stats
export interface DashboardStats {
  totalProjects: number;
  totalTemplates: number;
  emailsSent: number;
  planType: 'free' | 'premium' | 'enterprise';
}