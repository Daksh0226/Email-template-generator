// src/controllers/ProjectController.ts
import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { ProjectService } from '../services/ProjectService';

const projectService = new ProjectService();

export class ProjectController {
  static async create(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { name } = req.body;

      if (!name) {
        res.status(400).json({ message: "Project name is required." });
        return;
      }

      if (!req.user?.id || !req.user?.name) {
        res.status(401).json({ message: "User not authenticated." });
        return;
      }

      const project = await projectService.create({
        name,
        _userInfo: {
          id: req.user.id,
          name: req.user.name,
        },
      });

      res.status(201).json(project);
    } catch (error) {
      console.error('Error creating project:', error);
      res.status(500).json({ message: 'Failed to create project' });
    }
  }

  static async getAll(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({ message: "User not authenticated." });
        return;
      }

      const projects = await projectService.getAll(userId);
      res.status(200).json(projects);
    } catch (error) {
      console.error('Error fetching projects:', error);
      res.status(500).json({ message: 'Failed to fetch projects' });
    }
  }

  static async update(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      console.log('=== PROJECT UPDATE REQUEST ===');
      console.log('Project ID:', req.params.id);
      console.log('Request body:', req.body);
      console.log('User:', req.user);
      
      const projectId = req.params.id;
      const { name, description } = req.body;
      const userId = req.user?.id;

      if (!projectId || !userId) {
        console.log('Missing projectId or userId');
        res.status(400).json({ message: "Project ID or user not provided" });
        return;
      }

      if (!name) {
        console.log('Missing project name');
        res.status(400).json({ message: "Project name is required." });
        return;
      }

      console.log('Calling projectService.update with:', {
        projectId,
        userId,
        name,
        description
      });

      const updatedProject = await projectService.update(projectId, userId, {
        name,
        description,
        _userInfo: {
          id: req.user!.id,
          name: req.user!.name,
        },
      });

      console.log('Project updated successfully:', updatedProject);
      res.status(200).json(updatedProject);
    } catch (error) {
      console.error('Error updating project:', error);
      res.status(500).json({ message: 'Failed to update project' });
    }
  }

  static async delete(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const projectId = req.params.id;
      const userId = req.user?.id;

      if (!projectId || !userId) {
        res.status(400).json({ message: "Project ID or user not provided" });
        return;
      }

      const deleted = await projectService.delete(projectId, userId);

      res.status(200).json({ message: 'Project deleted successfully' });
    } catch (error) {
      console.error('Error deleting project:', error);
      res.status(500).json({ message: 'Failed to delete project' });
    }
  }
}
