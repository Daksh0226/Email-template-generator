import { apiService } from './api';

interface UploadedFile {
  filename: string;
  path: string;
  size: number;
  type: string;
  url: string;
}

interface UploadResponse {
  message: string;
  files: UploadedFile[];
}

class FileUploadService {
  async uploadFiles(files: FileList | File[]): Promise<UploadedFile[]> {
    const formData = new FormData();
    
    Array.from(files).forEach(file => {
      formData.append('files', file);
    });

    const response = await fetch(`${apiService.baseURL}/uploads/files`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiService.getAuthToken()}`
      },
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Upload failed');
    }

    const result: UploadResponse = await response.json();
    return result.files;
  }

  async deleteFile(filename: string, type: 'attachment' | 'image'): Promise<void> {
    const response = await fetch(`${apiService.baseURL}/uploads/files/${filename}?type=${type}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${apiService.getAuthToken()}`
      }
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Delete failed');
    }
  }

  getFileUrl(path: string): string {
    return `${apiService.baseURL}/uploads/${path}`;
  }

  validateFile(file: File): { isValid: boolean; error?: string } {
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return { isValid: false, error: 'File size must be less than 10MB' };
    }

    // Check file type
    const allowedTypes = [
      // Images
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      // Documents
      'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      // Text files
      'text/plain', 'text/csv',
      // Archives
      'application/zip', 'application/x-rar-compressed'
    ];

    if (!allowedTypes.includes(file.type)) {
      return { isValid: false, error: 'File type not supported' };
    }

    return { isValid: true };
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}

export default new FileUploadService();