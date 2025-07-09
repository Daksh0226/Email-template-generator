import { Request, Response } from 'express';
import { TemplateService } from '../services/TemplateService';

const service = new TemplateService();

export class TemplateController {
  static async create(req: Request, res: Response): Promise<void> {
    const { projectId } = req.params;
    if (!projectId) {
      res.status(400).json({ message: "projectId is required" });
      return;
    }

    const template = await service.create({ ...req.body, projectId });
    res.status(201).json(template);
  }

  static async getAll(req: Request, res: Response): Promise<void> {
    const { projectId } = req.params;
    if (!projectId) {
      res.status(400).json({ message: "projectId is required" });
      return;
    }

    const templates = await service.getAll(projectId);
    res.json(templates);
  }

  static async delete(req: Request, res: Response): Promise<void> {
    const { id, projectId } = req.params;
    if (!id || !projectId) {
      res.status(400).json({ message: "Missing templateId or projectId" });
      return;
    }

    await service.delete(id, projectId);
    res.sendStatus(204);
  }
}
