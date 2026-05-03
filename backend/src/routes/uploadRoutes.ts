import express from 'express';
import { Request, Response } from 'express';
import { auth, AuthenticatedRequest } from '../middleware/auth';
import FileUploadService from '../services/FileUploadService';

const router = express.Router();
const upload = FileUploadService.getMulterConfig();

// Upload multiple files
router.post('/files', auth, upload.array('files', 10), (req: AuthenticatedRequest, res: Response): void => {
  try {
    const files = req.files as Express.Multer.File[];
    
    if (!files || files.length === 0) {
      res.status(400).json({ message: 'No files uploaded' });
      return;
    }

    const uploadedFiles = files.map(file => {
      const isImage = file.mimetype.startsWith('image/');
      const type = isImage ? 'image' : 'attachment';
      
      return {
        filename: file.originalname,
        path: FileUploadService.getFilePath(file.filename, type),
        size: file.size,
        type: file.mimetype,
        url: FileUploadService.getFileUrl(FileUploadService.getFilePath(file.filename, type))
      };
    });

    res.json({
      message: 'Files uploaded successfully',
      files: uploadedFiles
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Upload failed' });
  }
});

// Delete a file
router.delete('/files/:filename', auth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { filename } = req.params;
    const { type } = req.query;

    if (!type || (type !== 'attachment' && type !== 'image')) {
      res.status(400).json({ message: 'Invalid file type' });
      return;
    }

    const filePath = FileUploadService.getFilePath(filename, type as 'attachment' | 'image');
    await FileUploadService.deleteFile(filePath);

    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ message: 'Delete failed' });
  }
});

export default router;