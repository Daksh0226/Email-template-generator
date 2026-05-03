// src/controllers/TemplateController.ts
import { Response } from 'express';
import { TemplateService } from '../services/TemplateService';
import { AuthenticatedRequest } from '../middleware/auth';

const service = new TemplateService();

export class TemplateController {
  // CREATE a new template inside a project
  static async create(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      console.log('Template creation request received');
      console.log('Project ID:', req.params.projectId);
      console.log('User:', req.user);
      console.log('Request body:', req.body);

      const { projectId } = req.params;
      const user = req.user;

      if (!projectId || !user?.id || !user?.name) {
        console.log('Missing required fields:', { projectId, userId: user?.id, userName: user?.name });
        res.status(400).json({ message: "projectId and user info are required" });
        return;
      }

      const templateData = {
        ...req.body,
        projectId,
        _userInfo: {
          id: user.id,
          name: user.name,
        },
      };

      console.log('Template data to create:', templateData);

      const template = await service.create(templateData);
      console.log('Template created successfully:', template);

      res.status(201).json(template);
    } catch (error) {
      console.error('Error creating template:', error);
      res.status(500).json({ message: 'Failed to create template' });
    }
  }

  // GET all templates under a project for the logged-in user
  static async getAll(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { projectId } = req.params;
      const userId = req.user?.id;

      if (!projectId || !userId) {
        res.status(400).json({ message: "projectId and user are required" });
        return;
      }

      const templates = await service.getAll(projectId, userId);
      res.json(templates);
    } catch (error) {
      console.error('Error fetching templates:', error);
      res.status(500).json({ message: 'Failed to fetch templates' });
    }
  }

  // DELETE a specific template
  static async delete(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id, projectId } = req.params;
      const userId = req.user?.id;

      if (!id || !projectId || !userId) {
        res.status(400).json({ message: "Missing templateId, projectId, or user" });
        return;
      }

      await service.delete(id, projectId, userId);
      res.sendStatus(204);
    } catch (error) {
      console.error('Error deleting template:', error);
      res.status(500).json({ message: 'Failed to delete template' });
    }
  }
}
