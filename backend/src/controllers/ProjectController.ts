import { Request, Response } from 'express';
import { ProjectService } from '../services/ProjectService';

const service = new ProjectService();

export class ProjectController {
  static async create(req: Request, res: Response) {
    const { name, userId } = req.body;

    if (!name || !userId) {
      res.status(400).json({ message: 'Project name and userId are required' });
      return;
    }

    const project = await service.create({ name, userId });
    res.status(201).json(project);
  }

  static async getAll(req: Request, res: Response) {
    const { userId } = req.body;

    if (!userId) {
      res.status(400).json({ message: 'userId is required' });
      return;
    }

    const projects = await service.getAll(userId);
    res.json(projects);
  }

  static async delete(req: Request, res: Response) {
    const { id } = req.params;
    const { userId } = req.body;

    if (!id || !userId) {
      res.status(400).json({ message: 'Project ID and userId are required' });
      return;
    }

    await service.delete(id, userId);
    res.sendStatus(204);
  }
}
