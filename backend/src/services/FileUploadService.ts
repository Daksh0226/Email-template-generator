import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

class FileUploadService {
  private uploadPath: string;

  constructor() {
    this.uploadPath = path.join(__dirname, '../../uploads');
    this.ensureUploadDirectory();
  }

  private ensureUploadDirectory() {
    if (!fs.existsSync(this.uploadPath)) {
      fs.mkdirSync(this.uploadPath, { recursive: true });
    }
    
    // Create subdirectories for different file types
    const subdirs = ['attachments', 'images'];
    subdirs.forEach(dir => {
      const dirPath = path.join(this.uploadPath, dir);
      if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
      }
    });
  }

  getMulterConfig() {
    const storage = multer.diskStorage({
      destination: (req, file, cb) => {
        const isImage = file.mimetype.startsWith('image/');
        const subdir = isImage ? 'images' : 'attachments';
        const uploadPath = path.join(this.uploadPath, subdir);
        cb(null, uploadPath);
      },
      filename: (req, file, cb) => {
        const uniqueSuffix = `${uuidv4()}-${Date.now()}`;
        const fileExtension = path.extname(file.originalname);
        const filename = `${uniqueSuffix}${fileExtension}`;
        cb(null, filename);
      }
    });

    const fileFilter = (req: any, file: any, cb: any) => {
      // Allow common file types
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

      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error(`File type ${file.mimetype} not allowed`), false);
      }
    };

    return multer({
      storage,
      fileFilter,
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
        files: 10 // Maximum 10 files per upload
      }
    });
  }

  async deleteFile(filePath: string): Promise<void> {
    try {
      const fullPath = path.join(this.uploadPath, filePath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  }

  getFileUrl(filePath: string): string {
    return `/uploads/${filePath}`;
  }

  getFilePath(filename: string, type: 'attachment' | 'image'): string {
    return `${type}s/${filename}`;
  }
}

export default new FileUploadService();